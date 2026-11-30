import { useEffect, useMemo, useState } from 'react';
import type { AppMode, NEETQuizSet, NEETSubject, UserAnswerRecord } from '../types/neet';
import type { NcertClass, Notify, Tab } from '../types/app';
import { getInstantQuizSet } from '../data/instantQuizEngine';
import { COMPLETE_NCERT_SYLLABUS } from '../config/syllabus';
import { MOTIVATIONAL_QUOTES } from '../config/quotes';
import { classLabel } from '../utils/format';
import { computeStats, type ExamStats } from '../utils/scoring';
import { useExamTimer } from './useExamTimer';

export const EXAM_DURATION_SECONDS = 15 * 60;

export interface ExamResult {
  subject: NEETSubject;
  chapter: string;
  stats: ExamStats;
  timeSpentSeconds: number;
}

interface Options {
  notify: Notify;
  goTo: (tab: Tab) => void;
  onExamSubmitted: (result: ExamResult) => void;
}

type Mode = 'practice' | 'exam';
type Option = 'A' | 'B' | 'C' | 'D';

const blankAnswer = (): UserAnswerRecord => ({
  selectedOption: null, isMarkedForReview: false, isBookmarked: false, timeSpentSeconds: 0,
});

export function useQuiz({ notify, goTo, onExamSubmitted }: Options) {
  const [currentSubject, setCurrentSubject] = useState<NEETSubject>('Botany');
  const [selectedClass, setSelectedClass] = useState<NcertClass>('class12');
  const [currentTopic, setCurrentTopic] = useState('Principles of Inheritance and Variation');
  const [currentQuizSet, setCurrentQuizSet] = useState<NEETQuizSet>(() =>
    getInstantQuizSet('Botany', 'Principles of Inheritance and Variation', 'practice', 'Class 12'),
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, UserAnswerRecord>>({});
  const [appMode, setAppMode] = useState<AppMode>('practice');

  const [showExamInstructions, setShowExamInstructions] = useState(false);
  const [isExamTimerRunning, setIsExamTimerRunning] = useState(false);
  const [isExamSubmitted, setIsExamSubmitted] = useState(false);
  const [isReviewing, setIsReviewing] = useState(false);
  const [isScorecardOpen, setIsScorecardOpen] = useState(false);
  const [isJsonModalOpen, setIsJsonModalOpen] = useState(false);

  const [chapterModal, setChapterModal] = useState<{ open: boolean; subject: NEETSubject; mode: Mode }>({
    open: false, subject: 'Botany', mode: 'practice',
  });
  const [motivation, setMotivation] = useState<{ open: boolean; quoteIndex: number; action: (() => void) | null }>({
    open: false, quoteIndex: 0, action: null,
  });

  const examTimeRemaining = useExamTimer(isExamTimerRunning, EXAM_DURATION_SECONDS);
  const stats = useMemo(() => computeStats(currentQuizSet.questions, answers), [currentQuizSet, answers]);

  const baseMode: Mode = appMode === 'exam' ? 'exam' : 'practice';
  const isLocked = appMode === 'exam' && isExamSubmitted;
  const isExamLive = appMode === 'exam' && isExamTimerRunning && !isExamSubmitted;

  /* ── loading a chapter ── */
  const loadChapter = (subject: NEETSubject, topic: string, cls: NcertClass, mode: Mode) => {
    setCurrentSubject(subject);
    setSelectedClass(cls);
    setCurrentTopic(topic);
    setCurrentQuizSet(getInstantQuizSet(subject, topic, mode, classLabel(cls)));
    setAnswers({});
    setCurrentIndex(0);
    setIsExamSubmitted(false);
    setIsReviewing(false);
    setIsExamTimerRunning(false);
    setAppMode(mode);
    setShowExamInstructions(mode === 'exam'); // exam ALWAYS starts at the instructions screen
  };

  const changeSubject = (subject: NEETSubject) => {
    const first = COMPLETE_NCERT_SYLLABUS[subject][selectedClass][0];
    loadChapter(subject, first, selectedClass, baseMode);
  };

  const changeClass = (cls: NcertClass) => {
    const first = COMPLETE_NCERT_SYLLABUS[currentSubject][cls][0];
    loadChapter(currentSubject, first, cls, baseMode);
  };

  const selectTopic = (topic: string) => {
    loadChapter(currentSubject, topic, selectedClass, baseMode);
    notify(`Loaded "${topic}"`, 'success');
  };

  /* ── chapter picker + motivation gate ── */
  const openChapterModal = (subject: NEETSubject, mode: Mode) => setChapterModal({ open: true, subject, mode });
  const closeChapterModal = () => setChapterModal((m) => ({ ...m, open: false }));
  const setModalSubject = (subject: NEETSubject) => setChapterModal((m) => ({ ...m, subject }));

  const launchChapter = (topic: string, cls: NcertClass) => {
    const { subject, mode } = chapterModal;
    closeChapterModal();
    const start = () => {
      loadChapter(subject, topic, cls, mode);
      goTo('assessment');
      notify(`Loaded Chapter: ${topic}`, 'success');
    };
    if (mode === 'exam') {
      setMotivation({ open: true, quoteIndex: Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length), action: start });
    } else {
      start();
    }
  };

  const confirmMotivation = () => {
    const action = motivation.action;
    setMotivation((m) => ({ ...m, open: false, action: null }));
    action?.();
  };
  const cancelMotivation = () => setMotivation((m) => ({ ...m, open: false, action: null }));

  /* ── exam lifecycle ── */
  const startExam = () => {
    setShowExamInstructions(false);
    setIsExamTimerRunning(true);
    notify('Official 15-Minute NTA NEET-UG Exam Timer Started!', 'info');
  };

  const cancelExamInstructions = () => {
    setShowExamInstructions(false);
    setIsExamTimerRunning(false);
    goTo('dashboard');
  };

  const submitExam = () => {
    if (appMode !== 'exam' || isExamSubmitted) return; // guards double submit (button + timer expiry)
    setIsExamSubmitted(true);
    setIsExamTimerRunning(false);
    setIsReviewing(false);
    setIsScorecardOpen(true);
    onExamSubmitted({
      subject: currentSubject,
      chapter: currentTopic,
      stats,
      timeSpentSeconds: EXAM_DURATION_SECONDS - examTimeRemaining,
    });
  };

  const retakeExam = () => {
    setAnswers({});
    setCurrentIndex(0);
    setIsExamSubmitted(false);
    setIsReviewing(false);
    setIsScorecardOpen(false);
    setIsExamTimerRunning(false);
    setShowExamInstructions(true);
  };

  // Auto-submit when the clock hits zero. Runs in an effect (NOT inside a state updater)
  // so it always sees the latest answers.
  useEffect(() => {
    if (isExamLive && examTimeRemaining === 0) submitExam();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examTimeRemaining, isExamLive]);

  // Time warnings, relative to the exam length.
  useEffect(() => {
    if (!isExamLive) return;
    if (examTimeRemaining === Math.floor(EXAM_DURATION_SECONDS / 2)) notify('⏰ Halfway Alert: half the time is left. Keep your cadence!', 'info');
    else if (examTimeRemaining === 120) notify('⚠️ 2 Minutes remaining! Review flagged questions.', 'error');
    else if (examTimeRemaining === 30) notify('🚨 Last 30 seconds! Finalize your answers.', 'error');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examTimeRemaining]);

  /* ── answers ── */
  const patchAnswer = (idx: number, fn: (a: UserAnswerRecord) => UserAnswerRecord) =>
    setAnswers((prev) => ({ ...prev, [idx]: fn(prev[idx] ?? blankAnswer()) }));

  const selectOption = (opt: Option) => { if (!isLocked) patchAnswer(currentIndex, (a) => ({ ...a, selectedOption: opt })); };
  const selectOptionForQuestion = (idx: number, opt: Option) => {
    if (isLocked) return;
    patchAnswer(idx, (a) => ({ ...a, selectedOption: opt }));
    setCurrentIndex(idx);
  };
  const clearResponse = () => {
    if (isLocked) return;
    setAnswers((prev) => (prev[currentIndex] ? { ...prev, [currentIndex]: { ...prev[currentIndex], selectedOption: null } } : prev));
  };
  const toggleMarkReview = () => { if (!isLocked) patchAnswer(currentIndex, (a) => ({ ...a, isMarkedForReview: !a.isMarkedForReview })); };
  const toggleBookmark = () => patchAnswer(currentIndex, (a) => ({ ...a, isBookmarked: !a.isBookmarked }));
  const removeBookmark = (idx: number) => {
    setAnswers((prev) => (prev[idx] ? { ...prev, [idx]: { ...prev[idx], isBookmarked: false } } : prev));
    notify('Question removed from Mistakes Notebook', 'info');
  };

  const reviewQuestion = (idx: number) => { setCurrentIndex(idx); setIsReviewing(true); };
  const backToResults = () => setIsReviewing(false);
  const goToQuestion = (idx: number) => setCurrentIndex(idx);
  const showNcertQuestion = (idx: number) => { setCurrentIndex(idx); setAppMode('practice'); };

  const total = currentQuizSet.questions.length;

  return {
    // state
    currentSubject, selectedClass, currentTopic, currentQuizSet, currentIndex, answers, appMode,
    showExamInstructions, isExamTimerRunning, isExamSubmitted, isReviewing, isScorecardOpen,
    isJsonModalOpen, chapterModal, motivation, examTimeRemaining, stats, isExamLive, isLocked,
    totalQuestions: total,
    // actions
    changeSubject, changeClass, selectTopic,
    openChapterModal, closeChapterModal, setModalSubject, launchChapter,
    confirmMotivation, cancelMotivation,
    startExam, cancelExamInstructions, submitExam, retakeExam,
    selectOption, selectOptionForQuestion, clearResponse, toggleMarkReview, toggleBookmark, removeBookmark,
    reviewQuestion, backToResults, goToQuestion, showNcertQuestion,
    prevQuestion: () => setCurrentIndex((i) => Math.max(i - 1, 0)),
    nextQuestion: () => setCurrentIndex((i) => Math.min(i + 1, total - 1)),
    setIsScorecardOpen, setIsJsonModalOpen,
  };
}

export type QuizApi = ReturnType<typeof useQuiz>;
