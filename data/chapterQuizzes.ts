import { UNIT_1_TO_3_QUIZZES } from '@/data/quizzes/unit1to3';
import { UNIT_4_TO_5_QUIZZES } from '@/data/quizzes/unit4to5';

export type QuizOptionId = 'A' | 'B' | 'C' | 'D';

export interface QuizOption {
  id: QuizOptionId;
  text: string;
  feedback: string;
}

export interface QuizQuestion {
  id: string;
  tag: string;
  question: string;
  snippet?: string;
  options: QuizOption[];
  correctOptionId: QuizOptionId;
  hint: string;
  explanation: string;
}

export const CHAPTER_QUIZZES: Record<number, QuizQuestion[]> = {
  ...UNIT_1_TO_3_QUIZZES,
  ...UNIT_4_TO_5_QUIZZES,
};
