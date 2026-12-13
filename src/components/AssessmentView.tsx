import {
  AlertTriangle, ArrowRight, BookOpen, Bookmark, CheckCircle2, ChevronLeft, ChevronRight,
  Flag, HelpCircle, RotateCcw, X, XCircle,
} from 'lucide-react';
import { OMRSheet } from './OMRSheet';
import { ResultAnalytics } from './ResultAnalytics';
import { NcertReferenceView } from './NcertReferenceView';
import { MistakesNotebook } from './MistakesNotebook';
import type { QuizApi } from '../hooks/useQuiz';
import type { Tab } from '../types/app';
import { COMPLETE_NCERT_SYLLABUS, SUBJECTS } from '../config/syllabus';
import type { QuizQuestion } from '../utils/scoring';

type Option = 'A' | 'B' | 'C' | 'D';
const OPTIONS: Option[] = ['A', 'B', 'C', 'D'];

export function AssessmentView({ quiz, goTo }: { quiz: QuizApi; goTo: (t: Tab) => void }) {
  const {
    appMode, currentSubject, currentTopic, selectedClass, currentQuizSet, currentIndex, answers,
    showExamInstructions, isExamLive, isExamSubmitted, isReviewing,
  } = quiz;

  const questions = currentQuizSet.questions;
  const question = (questions[currentIndex] ?? questions[0]) as QuizQuestion;
  const current = answers[currentIndex];
  const isExam = appMode === 'exam';

  const showSelector = !(isExam && (showExamInstructions || isExamLive));
  const showResults = isExam && isExamSubmitted && !isReviewing;
  const showQuestionView =
    appMode === 'practice' || (isExam && !showExamInstructions && (!isExamSubmitted || isReviewing));

  // Colour the options once the answer may be revealed (practice after picking, or exam after submit).
  const reveal = (appMode === 'practice' && !!current?.selectedOption) || isExamSubmitted;
  const showExplanation = reveal && !!question?.explanation;
  const lastIndex = questions.length - 1;

  return (
    <div className="min-w-0">
      {showSelector && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl sm:rounded-3xl p-3 sm:p-5 mb-4 sm:mb-6 shadow-sm">
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2 flex-wrap min-w-0">
              <button onClick={() => goTo('dashboard')} className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer">← Back to Home Hub</button>
              <span className="min-w-0 break-words text-xs font-bold text-slate-500 dark:text-slate-400">Subject: <strong className="text-slate-900 dark:text-white">{currentSubject}</strong> • Topic: <strong className="text-slate-900 dark:text-white">{currentTopic}</strong></span>
            </div>
            <div className="grid grid-cols-2 sm:flex shrink-0 items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800">
              {SUBJECTS.map((sub) => (
                <button key={sub} onClick={() => quiz.changeSubject(sub)} className={`px-3 py-2 sm:py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${currentSubject === sub ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/25' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}>{sub}</button>
              ))}
            </div>
          </div>
          <div className="pt-4 flex items-center gap-2 mb-3">
            {(['class12', 'class11'] as const).map((c) => (
              <button key={c} onClick={() => quiz.changeClass(c)} className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${selectedClass === c ? 'bg-teal-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>{c === 'class12' ? 'Class 12' : 'Class 11'}</button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto">
            {COMPLETE_NCERT_SYLLABUS[currentSubject][selectedClass].map((top) => (
              <button key={top} onClick={() => quiz.selectTopic(top)} className={`max-w-full text-left px-3 py-1.5 rounded-xl text-xs font-medium border transition cursor-pointer ${currentTopic === top ? 'bg-emerald-500/10 border-emerald-500 text-emerald-700 dark:text-emerald-400 font-bold shadow-sm' : 'bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'}`}>{top}</button>
            ))}
          </div>
        </div>
      )}

      {isExam && showExamInstructions && (
        <div className="max-w-4xl mx-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl sm:rounded-3xl p-4 sm:p-9 shadow-xl mb-8">
          <div className="flex items-start justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-5 mb-6">
            <div className="min-w-0">
              <span className="text-[11px] font-mono font-bold tracking-wider uppercase text-emerald-700 dark:text-emerald-400">NTA Standard Assessment Protocol</span>
              <h2 className="text-lg sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-1">Official 15-Minute Mock Examination Guidelines</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 break-words">Subject: <strong className="text-slate-900 dark:text-slate-200">{currentSubject}</strong> • Topic: <strong className="text-slate-900 dark:text-slate-200">{currentTopic}</strong></p>
            </div>
            <button onClick={quiz.cancelExamInstructions} aria-label="Cancel" className="shrink-0 p-2 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"><X className="w-5 h-5" /></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 mb-7">
            <div className="p-4 rounded-2xl border border-emerald-300 dark:border-emerald-800/80 bg-emerald-50 dark:bg-emerald-950/40">
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-extrabold text-xs uppercase"><CheckCircle2 className="w-4 h-4 shrink-0" /><span>CORRECT RESPONSE: +4 MARKS</span></div>
              <p className="text-xs text-emerald-900 dark:text-emerald-300 font-medium mt-1.5 leading-relaxed">Four marks (+4) are credited for each question answered correctly.</p>
            </div>
            <div className="p-4 rounded-2xl border border-rose-300 dark:border-rose-800/80 bg-rose-50 dark:bg-rose-950/40">
              <div className="flex items-center gap-2 text-rose-700 dark:text-rose-400 font-extrabold text-xs uppercase"><AlertTriangle className="w-4 h-4 shrink-0" /><span>INCORRECT RESPONSE: -1 MARK</span></div>
              <p className="text-xs text-rose-900 dark:text-rose-300 font-medium mt-1.5 leading-relaxed">One mark (-1) is deducted for each incorrect answer.</p>
            </div>
            <div className="p-4 rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/80">
              <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200 font-extrabold text-xs uppercase"><HelpCircle className="w-4 h-4 shrink-0 text-slate-500" /><span>UNATTEMPTED: 0 MARKS</span></div>
              <p className="text-xs text-slate-700 dark:text-slate-300 font-medium mt-1.5 leading-relaxed">No marks awarded for blank answers.</p>
            </div>
          </div>
          <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-3 pt-5 border-t border-slate-200 dark:border-slate-800">
            <button onClick={quiz.cancelExamInstructions} className="w-full sm:w-auto px-5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer">← Return to Home Hub</button>
            <button onClick={quiz.startExam} className="w-full sm:w-auto px-4 sm:px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/30 transition flex items-center justify-center gap-2 cursor-pointer"><span>Acknowledge &amp; Start 15-Min Timer</span><ArrowRight className="w-4 h-4 shrink-0" /></button>
          </div>
        </div>
      )}

      {appMode === 'ncert_map' && (
        <NcertReferenceView questions={questions} subject={currentQuizSet.subject} topic={currentQuizSet.topic} onSelectQuestion={quiz.showNcertQuestion} />
      )}

      {appMode === 'mistakes' && (
        <MistakesNotebook questions={questions} answers={answers} onSelectQuestion={quiz.showNcertQuestion} onRemoveBookmark={quiz.removeBookmark} />
      )}

      {showResults && (
        <div className="space-y-6 min-w-0">
          <ResultAnalytics
            questions={questions} answers={answers} subject={currentQuizSet.subject} topic={currentQuizSet.topic}
            onRetake={quiz.retakeExam} onReviewQuestion={quiz.reviewQuestion}
            onOpenJson={() => quiz.setIsJsonModalOpen(true)} onOpenScorecard={() => quiz.setIsScorecardOpen(true)}
          />
        </div>
      )}

      {showQuestionView && (
        <div className="flex flex-col lg:grid lg:grid-cols-12 gap-4 sm:gap-6 items-start w-full">
          <div className="w-full min-w-0 lg:col-span-8 order-1">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl sm:rounded-3xl p-3 sm:p-7 shadow-sm transition-colors">
              {isReviewing && (
                <button onClick={quiz.backToResults} className="mb-4 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer">← Back to Results</button>
              )}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2 min-w-0">
                  {!isExam && <button onClick={() => goTo('dashboard')} className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer mr-1">← Back</button>}
                  <span className="shrink-0 w-8 h-8 rounded-xl bg-slate-900 dark:bg-slate-800 text-white font-mono font-bold text-xs flex items-center justify-center shadow-sm">Q{currentIndex + 1}</span>
                  {question?.ncert_class && <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">{question.ncert_class}</span>}
                  {question?.ncert_chapter && <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300 hidden sm:inline truncate max-w-xs">• {question.ncert_chapter}</span>}
                </div>
                <div className="flex items-center gap-1.5 ml-auto">
                  <button type="button" onClick={quiz.toggleBookmark} title="Bookmark to Mistakes Notebook" aria-label="Bookmark" className={`p-2.5 sm:p-2 rounded-xl border text-xs transition cursor-pointer flex items-center gap-1.5 ${current?.isBookmarked ? 'bg-amber-500/10 border-amber-500/40 text-amber-600 dark:text-amber-500 font-bold' : 'border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}><Bookmark className="w-4 h-4" /><span className="hidden sm:inline">{current?.isBookmarked ? 'Saved' : 'Bookmark'}</span></button>
                  <button type="button" onClick={quiz.toggleMarkReview} disabled={quiz.isLocked} title="Mark for Review" aria-label="Mark for review" className={`p-2.5 sm:p-2 rounded-xl border text-xs transition cursor-pointer flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed ${current?.isMarkedForReview ? 'bg-indigo-500/10 border-indigo-500/40 text-indigo-600 dark:text-indigo-400 font-bold' : 'border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}><Flag className="w-4 h-4" /><span className="hidden sm:inline">{current?.isMarkedForReview ? 'Marked' : 'Review'}</span></button>
                </div>
              </div>

              <div className="py-4 sm:py-5"><h3 className="text-[15px] sm:text-lg font-bold text-slate-900 dark:text-slate-100 leading-relaxed break-words">{question?.question}</h3></div>

              <div className="space-y-2.5 sm:space-y-3" role="radiogroup" aria-label="Answer options">
                {OPTIONS.map((key) => {
                  const text = question?.options?.[key];
                  if (!text) return null;
                  const isSelected = current?.selectedOption === key;
                  const isCorrect = question.correct_answer === key;
                  let cardStyle = 'bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-600';
                  let badgeStyle = 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300';
                  if (reveal && isCorrect) { cardStyle = 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-950 dark:text-emerald-100 font-semibold'; badgeStyle = 'bg-emerald-600 text-white'; }
                  else if (reveal && isSelected) { cardStyle = 'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-950 dark:text-rose-100 font-semibold'; badgeStyle = 'bg-rose-600 text-white'; }
                  else if (isSelected) { cardStyle = 'bg-emerald-500/10 border-emerald-500 text-emerald-700 dark:text-emerald-300 font-bold'; badgeStyle = 'bg-emerald-600 text-white'; }
                  return (
                    <button key={key} type="button" role="radio" aria-checked={isSelected} disabled={quiz.isLocked} onClick={() => quiz.selectOption(key)} className={`w-full text-left p-3 sm:p-4 rounded-2xl border transition flex items-center justify-between gap-3 ${quiz.isLocked ? 'cursor-default' : 'cursor-pointer'} ${cardStyle}`}>
                      <div className="flex items-center gap-3 min-w-0"><span className={`w-7 h-7 rounded-lg font-bold text-xs flex items-center justify-center shrink-0 ${badgeStyle}`}>{key}</span><span className="min-w-0 break-words text-[13px] sm:text-sm">{text}</span></div>
                      {reveal && (<div className="shrink-0">{isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-500" />}{isSelected && !isCorrect && <XCircle className="w-5 h-5 text-rose-500" />}</div>)}
                    </button>
                  );
                })}
              </div>

              {showExplanation && (
                <div className="mt-5 sm:mt-6 p-3 sm:p-5 rounded-2xl bg-emerald-50 dark:bg-[#091120] border border-emerald-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 shadow-sm dark:shadow-md">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-2"><BookOpen className="w-4 h-4 shrink-0 text-emerald-700 dark:text-emerald-400" /><span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">Line-by-Line NCERT Explanation:</span></div>
                    {question.ncert_page && <span className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-500/20 border border-emerald-500/40 px-2.5 py-0.5 rounded-md font-mono">Exact Printed Page {question.ncert_page}</span>}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-800 dark:text-white font-medium leading-relaxed mb-3 break-words">{question.explanation}</p>
                  {question.ncert_quote && <div className="p-3 sm:p-3.5 rounded-xl bg-white dark:bg-slate-950 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs font-mono leading-relaxed break-words"><strong className="text-emerald-700 dark:text-emerald-400 mr-1.5 font-sans">NCERT QUOTE:</strong>“{question.ncert_quote}”</div>}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-5 sm:pt-6 mt-5 sm:mt-6 border-t border-slate-200 dark:border-slate-800">
                <div>{current?.selectedOption && !quiz.isLocked && <button type="button" onClick={quiz.clearResponse} className="text-xs font-semibold text-rose-600 dark:text-rose-400 transition flex items-center gap-1.5 cursor-pointer py-1.5 px-2.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30"><RotateCcw className="w-3.5 h-3.5" /><span>Clear Response</span></button>}</div>
                <div className="grid grid-cols-2 w-full sm:flex sm:w-auto items-center gap-2">
                  <button type="button" onClick={quiz.prevQuestion} disabled={currentIndex === 0} className={`justify-center px-4 py-3 sm:py-2.5 rounded-xl border text-xs font-bold transition flex items-center gap-1.5 ${currentIndex === 0 ? 'opacity-40 cursor-not-allowed border-slate-200 dark:border-slate-800 text-slate-400' : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer'}`}><ChevronLeft className="w-4 h-4" /><span>Previous</span></button>
                  <button type="button" onClick={quiz.nextQuestion} disabled={currentIndex === lastIndex} className={`justify-center px-5 py-3 sm:py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${currentIndex === lastIndex ? 'opacity-40 cursor-not-allowed bg-slate-300 dark:bg-slate-800 text-slate-500' : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/25 cursor-pointer active:scale-[0.99]'}`}><span>Next</span><ChevronRight className="w-4 h-4" /></button>
                </div>
              </div>
            </div>
          </div>

          <div className="w-full min-w-0 lg:col-span-4 order-2 lg:sticky lg:top-24">
            <OMRSheet
              questions={questions} currentIndex={currentIndex} answers={answers}
              onSelectQuestion={quiz.goToQuestion} onSelectOption={quiz.selectOptionForQuestion}
              onSubmitExam={quiz.submitExam} isExamMode={isExam}
            />
          </div>
        </div>
      )}
    </div>
  );
}
