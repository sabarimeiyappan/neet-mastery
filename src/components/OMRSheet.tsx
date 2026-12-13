import React, { useState } from 'react';
import { CheckCircle2, RefreshCw, ChevronDown, ChevronUp } from 'lucide-react';
import { NEETQuestion, UserAnswerRecord } from '../types/neet';
import { soundEffects } from '../utils/soundEffects';

interface OMRSheetProps {
  questions: NEETQuestion[];
  currentIndex: number;
  answers: Record<number, UserAnswerRecord>;
  visitedQuestions?: Record<number, boolean>;
  onSelectQuestion: (index: number) => void;
  onSelectOption?: (questionIndex: number, option: 'A' | 'B' | 'C' | 'D') => void;
  onClearOption?: (questionIndex: number) => void;
  onSubmitExam: () => void;
  isExamMode: boolean;
  isBackgroundLoading?: boolean;
}

export type NTAQuestionState =
  | 'answered'                  // Green
  | 'not_answered'              // Red (visited but no option selected)
  | 'marked_review'             // Purple (marked for review, no option selected)
  | 'answered_marked_review'    // Purple with small green dot
  | 'not_visited';              // Grey

const STATE_COLORS: Record<NTAQuestionState, string> = {
  answered: 'bg-emerald-600 text-white border-emerald-700',
  not_answered: 'bg-rose-600 text-white border-rose-700',
  marked_review: 'bg-purple-600 text-white border-purple-700',
  answered_marked_review: 'bg-purple-700 text-white border-purple-800',
  not_visited: 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600',
};

const optionsList: ('A' | 'B' | 'C' | 'D')[] = ['A', 'B', 'C', 'D'];

export const OMRSheet: React.FC<OMRSheetProps> = ({
  questions,
  currentIndex,
  answers,
  visitedQuestions = {},
  onSelectQuestion,
  onSelectOption,
  onSubmitExam,
  isExamMode,
  isBackgroundLoading = false,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<'nta_matrix' | 'omr_bubbles'>('omr_bubbles');
  const totalQ = questions.length || 15;
  const maxMarks = totalQ * 4;

  const counts: Record<NTAQuestionState, number> = {
    answered: 0, not_answered: 0, marked_review: 0, answered_marked_review: 0, not_visited: 0,
  };
  const questionStates: NTAQuestionState[] = [];

  for (let idx = 0; idx < totalQ; idx++) {
    const rec = answers[idx];
    const isVisited = !!visitedQuestions[idx] || idx === currentIndex;
    const hasOption = !!rec?.selectedOption;
    const isMarked = !!rec?.isMarkedForReview;

    let state: NTAQuestionState;
    if (hasOption && isMarked) state = 'answered_marked_review';
    else if (hasOption) state = 'answered';
    else if (isMarked) state = 'marked_review';
    else if (isVisited) state = 'not_answered';
    else state = 'not_visited';

    questionStates[idx] = state;
    counts[state]++;
  }

  const attempted = counts.answered + counts.answered_marked_review;

  const legend: { state: NTAQuestionState; label: string }[] = [
    { state: 'answered', label: 'Answered' },
    { state: 'not_answered', label: 'Not Answered' },
    { state: 'marked_review', label: 'Review' },
    { state: 'answered_marked_review', label: 'Ans & Review' },
    { state: 'not_visited', label: 'Not Visited' },
  ];

  const openQuestion = (idx: number) => {
    soundEffects.playBubbleClick();
    onSelectQuestion(idx);
  };

  const handleBubbleClick = (qIdx: number, opt: 'A' | 'B' | 'C' | 'D') => {
    soundEffects.playBubbleClick();
    onSelectOption?.(qIdx, opt);
    onSelectQuestion(qIdx);
  };

  const tabClass = (active: boolean) =>
    `flex-1 py-2 sm:py-1 px-2 rounded-lg font-bold transition-all text-center cursor-pointer ${
      active ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 dark:text-slate-300'
    }`;

  return (
    <div className="w-full min-w-0 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden transition-all">
      {/* Panel Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-3 sm:p-4 border-b border-slate-800">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 text-slate-950 font-black flex items-center justify-center text-xs shrink-0">NTA</div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <h3 className="font-extrabold text-sm text-white tracking-tight">
                  {isExamMode ? 'Official NTA Palette & OMR' : 'Question Palette'}
                </h3>
                <span className="text-[10px] font-bold px-1.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
                  {isExamMode ? 'CBT Standard' : 'Practice'}
                </span>
              </div>
              <p className="text-[11px] text-slate-300 font-mono">
                {isExamMode ? `${totalQ} Questions • ${maxMarks} Marks (+4 / -1)` : `${totalQ} MCQs Navigator`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isBackgroundLoading && (
              <div className="flex items-center gap-1 text-[10px] text-teal-300 bg-teal-950/70 px-2 py-0.5 rounded-full border border-teal-800 animate-pulse">
                <RefreshCw className="w-3 h-3 animate-spin" />
                <span>Sync</span>
              </div>
            )}
            <button
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors cursor-pointer"
              title={isCollapsed ? 'Expand Panel' : 'Collapse Panel'}
            >
              {isCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {isCollapsed ? (
        <div className="p-3 bg-slate-50 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700">
          <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold">
            {attempted}/{totalQ} Attempted
          </span>
          <button onClick={() => setIsCollapsed(false)} className="text-xs font-bold text-indigo-600 dark:text-indigo-300 hover:underline cursor-pointer">
            Expand OMR Sheet
          </button>
        </div>
      ) : (
        <div className="p-3 sm:p-4">
          {/* Legend and counters */}
          <div className="mb-4 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-2 flex items-center justify-between">
              <span>Question Status</span>
              <span>Total: {totalQ}</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              {legend.map(({ state, label }) => (
                <div key={state} className="flex items-center gap-1.5 p-1 rounded-md bg-white border border-slate-200 min-w-0 last:col-span-2">
                  <span className={`w-5 h-5 rounded-md font-black text-[10px] flex items-center justify-center shrink-0 relative ${STATE_COLORS[state]}`}>
                    {counts[state]}
                    {state === 'answered_marked_review' && (
                      <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 bg-emerald-400 border border-purple-900 rounded-full" />
                    )}
                  </span>
                  <span className="text-slate-700 font-semibold truncate">{label}</span>
                </div>
              ))}
            </div>
          </div>

          {isExamMode && (
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl mb-3 text-xs">
              <button type="button" onClick={() => setActiveTab('omr_bubbles')} className={tabClass(activeTab === 'omr_bubbles')}>OMR Bubbles</button>
              <button type="button" onClick={() => setActiveTab('nta_matrix')} className={tabClass(activeTab === 'nta_matrix')}>Color Matrix</button>
            </div>
          )}

          {/* Colour matrix */}
          {(!isExamMode || activeTab === 'nta_matrix') && (
            <div className="grid grid-cols-5 gap-2 mb-4">
              {questionStates.map((state, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => openQuestion(idx)}
                  className={`h-10 sm:h-9 rounded-lg text-xs font-black border flex items-center justify-center transition-all relative cursor-pointer ${STATE_COLORS[state]} ${
                    currentIndex === idx ? 'ring-2 ring-offset-1 ring-slate-950 dark:ring-white dark:ring-offset-slate-900 z-10' : 'hover:opacity-90'
                  }`}
                  title={`Question ${idx + 1}: ${state.replace(/_/g, ' ')}`}
                >
                  <span>{idx + 1}</span>
                  {state === 'answered_marked_review' && (
                    <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-400 border border-purple-900 rounded-full" />
                  )}
                </button>
              ))}
            </div>
          )}

          {/* OMR bubble rows */}
          {(!isExamMode || activeTab === 'omr_bubbles') && (
            <div className="space-y-1.5 lg:max-h-[460px] lg:overflow-y-auto lg:pr-1">
              {questionStates.map((state, idx) => {
                const qNum = idx + 1;
                const rec = answers[idx];
                return (
                  <div
                    key={idx}
                    className={`flex items-center justify-between gap-2 p-2 rounded-xl transition-all border ${
                      currentIndex === idx
                        ? 'bg-indigo-500/10 border-indigo-400 ring-2 ring-indigo-500/25'
                        : 'border-slate-200'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => openQuestion(idx)}
                      className={`w-8 h-7 shrink-0 rounded-md text-xs font-black flex items-center justify-center relative cursor-pointer ${STATE_COLORS[state]}`}
                      title={`Q${qNum} (${state.replace(/_/g, ' ')})`}
                    >
                      {qNum < 10 ? `0${qNum}` : qNum}
                      {state === 'answered_marked_review' && (
                        <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 bg-emerald-400 border border-purple-900 rounded-full" />
                      )}
                    </button>

                    <div className="flex items-center gap-2 sm:gap-2.5">
                      {optionsList.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => handleBubbleClick(idx, opt)}
                          className={`w-8 h-8 rounded-full border-2 text-xs font-bold font-mono transition-all flex items-center justify-center cursor-pointer select-none ${
                            rec?.selectedOption === opt
                              ? 'bg-slate-900 text-white border-slate-900 dark:bg-emerald-500 dark:text-slate-950 dark:border-emerald-400 font-black scale-105'
                              : 'border-slate-400 dark:border-slate-500 text-slate-800 dark:text-slate-200 hover:border-emerald-500'
                          }`}
                          title={`Darken bubble (${opt}) for Q${qNum}`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {isExamMode && (
            <div className="pt-3.5 mt-3 border-t border-slate-200">
              <button
                onClick={() => {
                  soundEffects.playSuccessChime();
                  onSubmitExam();
                }}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-slate-900 hover:from-indigo-700 hover:to-slate-950 text-white font-extrabold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                <span>Submit OMR ({attempted}/{totalQ} Attempted)</span>
              </button>
              <p className="text-[10px] text-center text-slate-500 mt-1 font-medium">
                NTA marking: +4 Correct, -1 Incorrect, 0 Unattempted.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
