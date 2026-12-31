import { useCallback, useState } from 'react';
import { AlertTriangle, Megaphone } from 'lucide-react';
import { JsonExportModal } from './components/JsonExportModal';
import { AdminBar, AdminPanel } from './components/AdminPanel';
import { AssessmentView } from './components/AssessmentView';
import { ChapterModal } from './components/ChapterModal';
import { ConfigMissing } from './components/ConfigMissing';
import { Dashboard } from './components/Dashboard';
import { FeedbackView } from './components/FeedbackView';
import { ExamTimerBar, Header } from './components/Header';
import { LoginScreen } from './components/LoginScreen';
import { MockRsvpPopup } from './components/MockRsvpPopup';
import { useTestWindow } from './test/useTestWindow';
import { TestLobby } from './test/TestLobby';
import { ExamRoom } from './test/ExamRoom';
import { TestStatusBanner } from './test/TestStatusBanner';
import { MotivationModal, Toast } from './components/Overlays';
import { ScorecardModal } from './components/ScorecardModal';
import { useAuth, type AuthApi } from './hooks/useAuth';
import { useDarkMode } from './hooks/useDarkMode';
import { useIdleTimeout } from './hooks/useIdleTimeout';
import { usePresence } from './hooks/usePresence';
import { EXAM_DURATION_SECONDS, useQuiz, type ExamResult } from './hooks/useQuiz';
import { useToast } from './hooks/useToast';
import { useAppConfig, useAttempts, useMyFeedback } from './hooks/useUserData';
import { isFirebaseConfigured } from './services/firebase';
import { saveAttempt, submitFeedback } from './services/db';
import type { AppUser, Tab } from './types/app';
import { printScorecard } from './utils/printScorecard';

const IDLE_LOGOUT_MINUTES = 60;

export default function App() {
  if (!isFirebaseConfigured) return <ConfigMissing />;
  return <AuthGate />;
}

function AuthGate() {
  const auth = useAuth();

  if (auth.status === 'loading') {
    return (
      <div className="min-h-screen bg-[#070b14] flex items-center justify-center text-slate-400 text-sm font-mono">
        Loading…
      </div>
    );
  }
  if (auth.status === 'signedOut' || !auth.user) return <LoginScreen auth={auth} />;
  return <Portal user={auth.user} isAdmin={auth.isAdmin} auth={auth} />;
}

function Portal({ user, isAdmin, auth }: { user: AppUser; isAdmin: boolean; auth: AuthApi }) {
  const { toast, notify } = useToast();
  const { isDark, toggle: toggleDark } = useDarkMode();
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  const attempts = useAttempts(user.uid);
  const myFeedback = useMyFeedback(user.uid);
  const config = useAppConfig(true);
  usePresence(user.uid);
  const tw = useTestWindow();
  const [examHold, setExamHold] = useState(false); // keeps the exam room open while an answer sheet is still being sent

  const onExamSubmitted = useCallback(
    (r: ExamResult) => {
      const { stats } = r;
      saveAttempt(user.uid, {
        subject: r.subject,
        chapter: r.chapter,
        score: stats.score,
        totalScore: 60,
        accuracy: stats.accuracy,
        correct: stats.correct,
        wrong: stats.wrong,
        skipped: stats.skipped,
        timeSpentSeconds: Math.max(0, Math.min(r.timeSpentSeconds, EXAM_DURATION_SECONDS)),
        weakAreas: stats.weakAreas.length ? stats.weakAreas.slice(0, 3) : ['Review general chapter tables & diagrams'],
        actionTips: [
          'Re-read official NCERT textbook pages where negative marks were lost.',
          'Maintain 60-second time cadence on calculation-heavy questions.',
        ],
      }).catch((e) => {
        console.error(e);
        notify('Could not save this result to your account. Check your connection.', 'error');
      });
    },
    [user.uid, notify],
  );

  const quiz = useQuiz({ notify, goTo: setActiveTab, onExamSubmitted });

  // Sign out after an hour of inactivity (never while a timed exam is running).
  useIdleTimeout(!quiz.isExamLive && tw.phase !== 'lobby' && tw.phase !== 'live', IDLE_LOGOUT_MINUTES, () => {
    notify('Signed out due to inactivity.', 'info');
    void auth.signOut();
  });

  const handleSignOut = async () => {
    await auth.signOut();
    notify('Securely signed out.', 'info');
  };

  const handleFeedback = async (message: string) => {
    try {
      await submitFeedback(user.uid, user.name, user.email, message);
      notify('Suggestion sent successfully to Owner Sabari!', 'success');
    } catch (e) {
      console.error(e);
      notify('Could not send your suggestion. Please try again.', 'error');
      throw e;
    }
  };

  const handlePrint = () => {
    const ok = printScorecard({
      name: user.name,
      email: user.email,
      subject: quiz.currentSubject,
      topic: quiz.currentTopic,
      stats: quiz.stats,
      timeSpentSeconds: EXAM_DURATION_SECONDS - quiz.examTimeRemaining,
    });
    if (!ok) notify('Please allow popups in your browser to download the PDF scorecard.', 'error');
  };

  // Test day: the whole app is locked to the waiting room / exam.
  if (tw.phase === 'lobby') {
    return <TestLobby user={user} tw={tw} onSignOut={() => void handleSignOut()} />;
  }
  if (tw.phase === 'live' || examHold) {
    return <ExamRoom user={user} tw={tw} onActive={setExamHold} onSignOut={() => void handleSignOut()} />;
  }

  return (
    <div className={`min-h-screen w-full font-sans flex flex-col justify-between transition-colors ${isDark ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      {config.maintenance && !isAdmin && (
        <div className="bg-amber-600 text-slate-950 px-3 py-2 text-center text-[11px] sm:text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 z-50">
          <AlertTriangle className="w-4 h-4 shrink-0" /><span>Platform under scheduled maintenance. Some features may be unavailable.</span>
        </div>
      )}
      {config.announcement && !isAdmin && (
        <div className="bg-indigo-600 text-white px-3 py-2.5 text-center text-[11px] sm:text-xs font-bold break-words flex items-center justify-center gap-2 z-50 shadow-md">
          <Megaphone className="w-4 h-4 shrink-0" /><span className="min-w-0"><strong>Owner Announcement:</strong> {config.announcement}</span>
        </div>
      )}
      {isAdmin && <AdminBar name={user.name} onOpen={() => setIsAdminOpen(true)} />}
      {isAdmin && isAdminOpen && <AdminPanel config={config} notify={notify} onClose={() => setIsAdminOpen(false)} />}

      {quiz.chapterModal.open && (
        <ChapterModal
          subject={quiz.chapterModal.subject}
          mode={quiz.chapterModal.mode}
          onSelectSubject={quiz.setModalSubject}
          onClose={quiz.closeChapterModal}
          onLaunch={quiz.launchChapter}
        />
      )}
      {quiz.motivation.open && (
        <MotivationModal quoteIndex={quiz.motivation.quoteIndex} onConfirm={quiz.confirmMotivation} onCancel={quiz.cancelMotivation} />
      )}
      <Toast toast={toast} />
      <MockRsvpPopup user={user} isAdmin={isAdmin} canShow={activeTab === 'dashboard' && !quiz.chapterModal.open && !quiz.motivation.open} />

      <Header
        activeTab={activeTab}
        appMode={quiz.appMode}
        isDark={isDark}
        onNavigate={setActiveTab}
        onOpenChapterModal={quiz.openChapterModal}
        onToggleDark={toggleDark}
        onSignOut={() => void handleSignOut()}
      />

      {quiz.isExamLive && (
        <ExamTimerBar remaining={quiz.examTimeRemaining} subject={quiz.currentSubject} topic={quiz.currentTopic} onSubmit={quiz.submitExam} />
      )}

      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 flex-1 w-full min-w-0">
        {activeTab === 'dashboard' && <TestStatusBanner user={user} tw={tw} isAdmin={isAdmin} />}
        {activeTab === 'dashboard' && (
          <Dashboard user={user} attempts={attempts} feedback={myFeedback} onOpenChapterModal={quiz.openChapterModal} />
        )}
        {activeTab === 'feedback' && (
          <FeedbackView feedback={myFeedback} onSubmit={handleFeedback} onBack={() => setActiveTab('dashboard')} />
        )}
        {activeTab === 'assessment' && <AssessmentView quiz={quiz} goTo={setActiveTab} />}
      </main>

      {quiz.isScorecardOpen && (
        <ScorecardModal
          user={user}
          subject={quiz.currentSubject}
          topic={quiz.currentTopic}
          stats={quiz.stats}
          timeSpentSeconds={EXAM_DURATION_SECONDS - quiz.examTimeRemaining}
          onPrint={handlePrint}
          onRetake={quiz.retakeExam}
          onReview={() => quiz.setIsScorecardOpen(false)}
          onClose={() => quiz.setIsScorecardOpen(false)}
        />
      )}

      <JsonExportModal quizSet={quiz.currentQuizSet} isOpen={quiz.isJsonModalOpen} onClose={() => quiz.setIsJsonModalOpen(false)} />

      <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 mt-8 sm:mt-12 py-5 sm:py-6 text-center text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 font-mono">
        <div className="max-w-7xl mx-auto px-4 flex flex-col lg:flex-row items-center justify-between gap-3">
          <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 font-semibold text-slate-700 dark:text-slate-300">
            <span className="w-2 h-2 shrink-0 rounded-full bg-emerald-500" />
            <span>
              © 2026 NEET Mastery Platform — Built by{' '}
              <a
                href="https://sabari-meiyappan-m.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-indigo-600 dark:hover:text-indigo-400"
              >
                Sabari Meiyappan M
              </a>{' '}
              (VIT Vellore).
            </span>
            <span className="text-slate-400">|</span>
            <a
              href="https://github.com/sabarimeiyappan"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-indigo-600 dark:hover:text-indigo-400 underline"
            >
              GitHub
            </a>
            <span className="text-slate-400">•</span>
            <a
              href="https://www.linkedin.com/in/sabari-meiyappan-m/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-indigo-600 dark:hover:text-indigo-400 underline"
            >
              LinkedIn
            </a>
          </div>
          <div className="text-slate-500 dark:text-slate-400">
            Complete NCERT Class 11 & Class 12 Official Syllabus • Physics, Chemistry, Botany, Zoology
          </div>
        </div>
      </footer>
    </div>
  );
}