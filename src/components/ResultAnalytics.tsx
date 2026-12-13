import React, { useState } from 'react';
import {
  Award, CheckCircle2, XCircle, MinusCircle, RotateCcw, BookOpen, ArrowRight,
  FileCode, AlertTriangle, Lightbulb, Sparkles, Compass,
} from 'lucide-react';
import { NEETQuestion, UserAnswerRecord } from '../types/neet';
import { normalizeNCERTPage } from '../utils/ncertUtils';

interface ResultAnalyticsProps {
  questions: NEETQuestion[];
  answers: Record<number, UserAnswerRecord>;
  subject: string;
  topic: string;
  onRetake: () => void;
  onReviewQuestion: (index: number) => void;
  onOpenJson: () => void;
  onOpenScorecard?: () => void;
}

// Translucent tints work on both light and dark backgrounds.
const green = 'bg-emerald-500/10 border-emerald-500/30';
const red = 'bg-rose-500/10 border-rose-500/30';
const indigo = 'bg-indigo-500/10 border-indigo-500/30';
const greenText = 'text-emerald-700 dark:text-emerald-300';
const redText = 'text-rose-700 dark:text-rose-300';
const indigoText = 'text-indigo-700 dark:text-indigo-300';
const title = 'text-slate-900 dark:text-white';
const body = 'text-slate-700 dark:text-slate-300';
const statBox = 'border rounded-2xl p-3 sm:p-5 text-center min-w-0';
const statLabel = 'text-[10px] sm:text-xs uppercase tracking-wider font-bold block mb-1';
const actionBtn = 'w-full sm:w-auto justify-center px-5 py-3 sm:py-2.5 rounded-xl text-white text-xs sm:text-sm font-extrabold flex items-center gap-2 transition-colors cursor-pointer';

const TIPS = [
  ['Zero-Guessing Discipline:', 'Each wrong response costs 5 total marks (+4 lost + 1 deducted). If you cannot eliminate at least two options, leave it unattempted.'],
  ['Target Underlined Figures:', 'NCERT diagram labels and summary footnotes frequently appear verbatim in NEET statement-type questions.'],
  ['Retake After Revision:', 'After reviewing the exact page numbers above, retake this chapter test to verify your negative mark count drops to zero.'],
];

const getFeedback = (ratio: number) => {
  if (ratio >= 0.85) return {
    tier: 'Target 650+ / AIIMS & Top GMC Contender', tone: `${green} ${greenText}`,
    headline: 'Phenomenal NCERT Retention & Master-Level Speed!',
    message: 'Your conceptual clarity is in the top 1% percentile! You successfully dodged tricky distractor traps. Maintain this disciplined zero-negative pace to guarantee a 650+ score on the actual NTA paper.',
    action: 'Solidify your standing by running another 15-minute mock on adjacent high-weightage chapters.',
  };
  if (ratio >= 0.6) return {
    tier: 'Consistent Performer (State GMC & 600+ Bracket)', tone: `${indigo} ${indigoText}`,
    headline: 'Solid Foundational Grasp — Fine-Tune Tricky Distractors!',
    message: 'You have a strong understanding of core NCERT lines. A few negative marks in nuanced statement & assertion-reason questions trimmed your score. Eliminating just 2 or 3 wrong attempts will catapult you straight into the 650+ league.',
    action: 'Carefully review the specific textbook lines flagged in your Weakness Breakdown below.',
  };
  return {
    tier: 'Strategic Recovery & Foundation Building', tone: 'bg-amber-500/10 border-amber-500/30 text-amber-800 dark:text-amber-300',
    headline: 'High Growth Opportunity — Curtail Negative Mark Drag!',
    message: 'Blind guessing on ambiguous questions penalized your score with -1 deductions. In NEET-UG, skipping an unsure question (+0) is vastly superior to a negative mark (-1). Re-read highlighted NCERT paragraphs to build unwavering confidence.',
    action: 'Switch to Practice Mode for this chapter to view instant explanations before your next exam retake.',
  };
};

export const ResultAnalytics: React.FC<ResultAnalyticsProps> = ({
  questions, answers, subject, topic, onRetake, onReviewQuestion, onOpenJson, onOpenScorecard,
}) => {
  const [filter, setFilter] = useState<'all' | 'correct' | 'incorrect' | 'unattempted'>('all');

  const statusOf = (q: NEETQuestion, idx: number) => {
    const picked = answers[idx]?.selectedOption;
    return !picked ? 'unattempted' : picked === q.correct_answer ? 'correct' : 'incorrect';
  };

  const counts = { all: questions.length, correct: 0, incorrect: 0, unattempted: 0 };
  questions.forEach((q, idx) => { counts[statusOf(q, idx)]++; });

  const totalScore = counts.correct * 4 - counts.incorrect;
  const maxScore = questions.length * 4;
  const attempted = counts.correct + counts.incorrect;
  const accuracy = attempted > 0 ? Math.round((counts.correct / attempted) * 100) : 0;
  const percentage = Math.max(0, Math.round((totalScore / maxScore) * 100));
  const motivation = getFeedback(totalScore / maxScore);

  // Group missed questions by NCERT section
  const weak: Record<string, {
    section: string; page: string; chapter: string; marksLost: number;
    missed: { qNum: number; selected?: string; correct: string }[];
  }> = {};

  questions.forEach((q, idx) => {
    if (statusOf(q, idx) === 'correct') return;
    const picked = answers[idx]?.selectedOption;
    const key = q.ncert_reference.official_section || `General ${q.ncert_reference.chapter}`;
    weak[key] ??= {
      section: key, page: normalizeNCERTPage(q.ncert_reference.page_number),
      chapter: q.ncert_reference.chapter, marksLost: 0, missed: [],
    };
    weak[key].missed.push({ qNum: q.question_number, selected: picked || undefined, correct: q.correct_answer });
    weak[key].marksLost += picked ? 5 : 4;
  });

  const weakList = Object.values(weak).sort((a, b) => b.marksLost - a.marksLost);
  const filtered = questions.filter((q, idx) => filter === 'all' || statusOf(q, idx) === filter);

  return (
    <div className="min-w-0 bg-white rounded-2xl sm:rounded-3xl shadow-xl border border-slate-200 p-3 sm:p-8 mb-8">
      <div className="text-center max-w-xl mx-auto mb-6 sm:mb-8">
        <div className="inline-flex p-3 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-600 text-white mb-3">
          <Award className="w-8 h-8" />
        </div>
        <h2 className={`text-xl sm:text-3xl font-black tracking-tight ${title}`}>NTA NEET-UG Exam Performance Scorecard</h2>
        <p className={`text-xs sm:text-sm mt-1 break-words ${body}`}>
          {subject} • <span className="font-bold">{topic}</span> ({questions.length} MCQs • Strict 15:00 Timer)
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4 mb-6 sm:mb-8">
        <div className={`${statBox} border-slate-800 bg-slate-950 text-white`}>
          <span className={`${statLabel} text-slate-400`}>Total NEET Score</span>
          <div className="text-2xl sm:text-4xl font-black text-emerald-400 font-mono">
            {totalScore}<span className="text-sm font-normal text-slate-400 ml-1">/ {maxScore}</span>
          </div>
          <span className="text-[11px] text-slate-300 mt-1 block">(+4 Correct, -1 Incorrect)</span>
        </div>
        <div className={`${statBox} ${green} ${greenText}`}>
          <span className={statLabel}>Accuracy Rate</span>
          <div className="text-2xl sm:text-4xl font-black font-mono">{accuracy}%</div>
          <span className="text-[11px] mt-1 block">{counts.correct} correct of {attempted} attempted</span>
        </div>
        <div className={`${statBox} border-slate-200`}>
          <span className={`${statLabel} ${body}`}>Question Attempts</span>
          <div className="flex items-center justify-center gap-2 sm:gap-3 text-sm font-black mt-2">
            <span className={`flex items-center gap-1 ${greenText}`} title="Correct"><CheckCircle2 className="w-4 h-4" />{counts.correct}</span>
            <span className={`flex items-center gap-1 ${redText}`} title="Incorrect (-1)"><XCircle className="w-4 h-4" />{counts.incorrect}</span>
            <span className="flex items-center gap-1 text-slate-500" title="Unattempted (0)"><MinusCircle className="w-4 h-4" />{counts.unattempted}</span>
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">{attempted} / {questions.length} Attempted</span>
        </div>
        <div className={`${statBox} ${indigo} ${indigoText}`}>
          <span className={statLabel}>Standard Normalized %</span>
          <div className="text-2xl sm:text-4xl font-black font-mono">{percentage}%</div>
          <span className="text-[11px] font-bold mt-1 block">
            {totalScore >= 52 ? 'AIIMS Tier' : totalScore >= 36 ? 'State GMC Tier' : 'Foundation Tier'}
          </span>
        </div>
      </div>

      <div className="p-4 sm:p-6 rounded-2xl border border-slate-200 mb-6 sm:mb-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-2 pb-2 border-b border-slate-200">
          <div className="flex items-start gap-2 min-w-0">
            <Sparkles className="w-5 h-5 shrink-0 text-emerald-500" />
            <h3 className={`text-sm sm:text-base font-extrabold ${title}`}>{motivation.headline}</h3>
          </div>
          <span className={`self-start px-3 py-1 rounded-xl text-[11px] font-black uppercase tracking-wider border ${motivation.tone}`}>{motivation.tier}</span>
        </div>
        <p className={`text-xs sm:text-sm leading-relaxed mb-3 ${body}`}>{motivation.message}</p>
        <div className={`flex items-start gap-2 text-xs font-bold p-2.5 rounded-xl border border-slate-200 ${title}`}>
          <Compass className="w-4 h-4 text-indigo-500 shrink-0" />
          <span>Strategic Recommendation: {motivation.action}</span>
        </div>
      </div>

      <div className="mb-6 sm:mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <h3 className={`text-sm sm:text-base font-extrabold flex items-start gap-2 ${title}`}>
            <AlertTriangle className="w-5 h-5 shrink-0 text-rose-500" />
            <span>Targeted Weakness Breakdown &amp; Negative-Mark Auditing</span>
          </h3>
          <span className="text-xs text-slate-500 font-semibold">
            {weakList.length === 0 ? 'Zero Weaknesses Found!' : `${weakList.length} Subtopics Need Revision`}
          </span>
        </div>

        {weakList.length === 0 ? (
          <div className={`p-5 rounded-2xl border text-center ${green} ${greenText}`}>
            <CheckCircle2 className="w-8 h-8 mx-auto mb-2" />
            <h4 className="text-sm font-bold">Flawless 100% Accuracy!</h4>
            <p className="text-xs mt-1">You scored maximum marks across all subtopics in this chapter. Zero negative marks incurred.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {weakList.map((sec) => (
              <div key={sec.section} className={`min-w-0 p-3 sm:p-4 rounded-2xl border flex flex-col justify-between ${red}`}>
                <div>
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <span className={`min-w-0 break-words text-xs font-extrabold ${title}`}>{sec.section}</span>
                    <span className={`text-[11px] font-black px-2 py-0.5 rounded border shrink-0 ${red} ${redText}`}>-{sec.marksLost} Marks Drag</span>
                  </div>
                  <div className={`text-[11px] mb-2 flex flex-wrap items-center gap-2 ${body}`}>
                    <span className="font-semibold">{sec.chapter}</span>
                    <span className={`font-bold px-2 py-0.5 rounded border ${green} ${greenText}`}>{sec.page}</span>
                  </div>
                  <div className="space-y-1 mb-2">
                    {sec.missed.map((m) => (
                      <div key={m.qNum} className={`text-xs flex flex-wrap items-center justify-between gap-1 px-2.5 py-1.5 rounded-lg border ${red}`}>
                        <span className={`font-bold ${title}`}>Q#{m.qNum}:</span>
                        <span className={m.selected ? `font-semibold ${redText}` : 'text-slate-500'}>
                          {m.selected ? `Selected (${m.selected}) vs Correct (${m.correct})` : `Unattempted (Correct: ${m.correct})`}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className={`pt-2 border-t border-rose-500/30 text-[11px] font-semibold flex items-start gap-1 ${redText}`}>
                  <Lightbulb className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span>Action: Reread {sec.page} text paragraphs for &quot;{sec.section}&quot;.</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className={`p-4 sm:p-6 rounded-2xl border mb-6 sm:mb-8 ${green}`}>
        <h3 className={`text-sm font-extrabold uppercase tracking-wide flex items-start gap-2 mb-3 ${greenText}`}>
          <BookOpen className="w-4 h-4 shrink-0" />
          <span>Actionable NCERT Revision Protocol (High-Yield Fixes):</span>
        </h3>
        <ul className={`space-y-2.5 text-xs sm:text-sm leading-relaxed ${body}`}>
          {TIPS.map(([head, text], i) => (
            <li key={head} className="flex items-start gap-2">
              <span className="w-4 h-4 rounded-full bg-teal-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
              <span><strong>{head}</strong> {text}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-col sm:flex-row sm:flex-wrap items-center justify-center gap-3 mb-6 pb-6 border-b border-slate-200">
        {onOpenScorecard && (
          <button onClick={onOpenScorecard} className={`${actionBtn} bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-600`}>
            <Award className="w-4 h-4" /><span>View Scorecard &amp; Email Report</span>
          </button>
        )}
        <button onClick={onRetake} className={`${actionBtn} bg-slate-900 hover:bg-slate-800 border border-slate-700`}>
          <RotateCcw className="w-4 h-4" /><span>Retake {questions.length}-MCQ Test</span>
        </button>
        <button onClick={onOpenJson} className={`${actionBtn} bg-emerald-600 hover:bg-emerald-700`}>
          <FileCode className="w-4 h-4" /><span>Export {questions.length}-MCQ NCERT JSON</span>
        </button>
      </div>

      <div>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-4">
          <h3 className={`text-sm sm:text-base font-extrabold flex items-center gap-2 ${title}`}>
            <BookOpen className="w-5 h-5 shrink-0 text-indigo-500" />Detailed NCERT Question-by-Question Review
          </h3>
          <div className="grid grid-cols-2 sm:flex items-center gap-1.5 border border-slate-200 p-1 rounded-xl">
            {(['all', 'incorrect', 'correct', 'unattempted'] as const).map((mode) => (
              <button key={mode} onClick={() => setFilter(mode)} className={`px-2.5 py-2 sm:py-1 text-xs font-bold rounded-lg capitalize cursor-pointer ${filter === mode ? 'bg-emerald-600 text-white' : body}`}>
                {mode} ({counts[mode]})
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {filtered.map((q) => {
            const index = q.question_number - 1;
            const rec = answers[index];
            const status = statusOf(q, index);
            const page = normalizeNCERTPage(q.ncert_reference.page_number);
            const tone = status === 'correct' ? green : status === 'incorrect' ? red : 'border-slate-200';

            return (
              <div key={q.question_number} className={`p-3 sm:p-5 rounded-2xl border ${tone}`}>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span className="w-7 h-7 rounded-lg bg-slate-900 text-white text-xs font-bold flex items-center justify-center">Q{q.question_number}</span>
                  <div className="flex items-center gap-3">
                    <span className={`text-xs font-bold ${status === 'correct' ? greenText : status === 'incorrect' ? redText : 'text-slate-500'}`}>
                      {status === 'unattempted' ? 'Unattempted (0)' : status === 'correct' ? '+4 Marks' : '-1 Mark'}
                    </span>
                    <button onClick={() => onReviewQuestion(index)} className={`py-1 text-xs font-bold hover:underline flex items-center gap-1 cursor-pointer ${indigoText}`}>
                      <span>Jump</span><ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className={`text-[11px] font-bold mb-2 break-words ${greenText}`}>
                  {q.ncert_reference.class} • {q.ncert_reference.chapter} • {q.ncert_reference.official_section ? `${q.ncert_reference.official_section} • ` : ''}{page}
                </div>

                <p className={`text-sm font-medium mb-3 whitespace-pre-line break-words ${title}`}>{q.question}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs mb-3">
                  {(['A', 'B', 'C', 'D'] as const).map((opt) => (
                    <div key={opt} className={`min-w-0 p-2 rounded-lg border flex items-start gap-2 ${
                      q.correct_answer === opt ? `${green} ${greenText} font-bold`
                        : rec?.selectedOption === opt ? `${red} ${redText} font-bold line-through`
                        : `border-slate-200 ${body}`
                    }`}>
                      <span className="font-bold w-4 shrink-0">{opt}.</span>
                      <span className="min-w-0 break-words">{q.options[opt]}</span>
                    </div>
                  ))}
                </div>

                <div className={`text-xs p-3 sm:p-3.5 rounded-xl border border-slate-200 leading-relaxed break-words ${body}`}>
                  <div className="flex flex-wrap items-center justify-between gap-1 mb-1 pb-1 border-b border-slate-200">
                    <strong className={title}>Line-by-Line NCERT Explanation:</strong>
                    <span className={`text-[11px] font-bold ${greenText}`}>Exact Printed {page}</span>
                  </div>
                  <p>{q.explanation}</p>
                  {q.ncert_reference.exact_quote && (
                    <div className={`mt-2.5 p-2.5 rounded-lg border ${green}`}>
                      <span className={`font-bold uppercase tracking-wider text-[10px] mr-1.5 ${greenText}`}>NCERT Quote:</span>
                      <span className="italic">&ldquo;{q.ncert_reference.exact_quote}&rdquo;</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
