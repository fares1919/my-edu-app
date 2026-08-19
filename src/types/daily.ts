import type { Level, Subject } from './subject';

/** Résultat d'un quiz enfant, enrichi pour l'analyse */
export interface DailyQuizResult {
  sessionId: string;
  profileId: string;
  quizId: string;
  quizTitle: string;
  level: Level;
  subject: Subject;
  score: number;
  correctCount: number;
  totalQuestions: number;
  startedAt: string;
  finishedAt?: string;
}

/** Analyse hebdomadaire d'un enfant */
export interface WeeklyAnalysis {
  profileId: string;
  profileName: string;
  profileLevel: Level;
  weekStart: string; // ISO date
  weekEnd: string;   // ISO date
  daysActive: number;        // combien de jours avec quiz
  totalQuizzesTaken: number;
  averageScore: number;
  bestScore: number;
  worstScore: number;
  bySubject: SubjectBreakdown[];
  trend: 'up' | 'down' | 'stable';
  recommendations: string[];
}

export interface SubjectBreakdown {
  subject: Subject;
  label: string;
  quizzesTaken: number;
  averageScore: number;
  totalCorrect: number;
  totalQuestions: number;
  level: 'good' | 'average' | 'weak';
}

/** Plan d'action généré */
export interface ActionPlan {
  profileId: string;
  profileName: string;
  summary: string;
  weakSubjects: SubjectBreakdown[];
  recommendedActions: string[];
  encouragement: string;
}
