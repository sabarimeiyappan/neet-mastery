import type { NEETQuizSet, UserAnswerRecord } from '../types/neet';

export const MARKS_CORRECT = 4;
export const MARKS_WRONG = -1;

export type QuizQuestion = NEETQuizSet['questions'][number] & {
  ncert_page?: string | number;
  ncert_class?: string;
  ncert_chapter?: string;
  ncert_quote?: string;
};

export interface ExamStats {
  score: number;
  correct: number;
  wrong: number;
  skipped: number;
  attempted: number;
  total: number;
  accuracy: number;
  weakAreas: string[];
}

export function computeStats(
  questions: NEETQuizSet['questions'] | undefined,
  answers: Record<number, UserAnswerRecord>,
): ExamStats {
  const list = (Array.isArray(questions) ? questions : []) as QuizQuestion[];
  let score = 0, correct = 0, wrong = 0, skipped = 0;
  const weakAreas: string[] = [];

  list.forEach((q, idx) => {
    const picked = answers[idx]?.selectedOption;
    if (!picked) { skipped++; return; }
    if (picked === q.correct_answer) { score += MARKS_CORRECT; correct++; return; }
    score += MARKS_WRONG;
    wrong++;
    if (q.ncert_page) weakAreas.push(`${q.question.slice(0, 45)}... (NCERT Page ${q.ncert_page})`);
  });

  return {
    score, correct, wrong, skipped,
    attempted: correct + wrong,
    total: list.length,
    accuracy: list.length ? Math.round((correct / list.length) * 100) : 0,
    weakAreas,
  };
}
