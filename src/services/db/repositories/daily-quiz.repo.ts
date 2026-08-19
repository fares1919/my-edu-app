import type { QuizSession } from '../../../types/session';
import { getDb } from '../db';
import { getMergedSessionsByProfileId } from './sessions.repo';

/**
 * Récupère les sessions d'un profil dans une plage de dates.
 * Les dates sont en format ISO string (ex: '2026-07-11' ou '2026-07-11T...').
 */
export async function getSessionsByProfileIdDateRange(
  profileId: string,
  startDate: string,
  endDate: string
): Promise<QuizSession[]> {
  const merged = await getMergedSessionsByProfileId(profileId);
  return merged.filter(s => {
    const d = s.startedAt.slice(0, 10);
    return d >= startDate.slice(0, 10) && d <= endDate.slice(0, 10);
  });
}

/**
 * Récupère les sessions d'aujourd'hui pour un profil.
 */
export async function getTodaysSessionsByProfileId(profileId: string): Promise<QuizSession[]> {
  const today = new Date().toISOString().slice(0, 10);
  return getSessionsByProfileIdDateRange(profileId, today, today);
}

/**
 * Un enfant peut-il prendre un quiz aujourd'hui ?
 * Vrai si aucun quiz terminé aujourd'hui.
 */
export async function canTakeQuizToday(profileId: string): Promise<boolean> {
  const todaysSessions = await getTodaysSessionsByProfileId(profileId);
  const finishedToday = todaysSessions.filter(s => !!s.finishedAt);
  return finishedToday.length === 0;
}

/**
 * Récupère les sessions des 7 derniers jours pour un profil.
 */
export async function getLastWeekSessions(profileId: string): Promise<QuizSession[]> {
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  return getSessionsByProfileIdDateRange(
    profileId,
    weekAgo.toISOString().slice(0, 10),
    now.toISOString().slice(0, 10)
  );
}

/**
 * Calcule la moyenne des scores pour un ensemble de sessions.
 */
export function averageScore(sessions: QuizSession[]): number {
  if (sessions.length === 0) return 0;
  const total = sessions.reduce((sum, s) => sum + s.score, 0);
  return Math.round(total / sessions.length);
}

/**
 * Détermine la tendance sur les sessions classées par date.
 */
export function calculateTrend(sessions: QuizSession[]): 'up' | 'down' | 'stable' {
  if (sessions.length < 3) return 'stable';
  const sorted = [...sessions].sort((a, b) => a.startedAt.localeCompare(b.startedAt));
  const half = Math.floor(sorted.length / 2);
  const firstHalf = sorted.slice(0, half);
  const secondHalf = sorted.slice(half);
  const firstAvg = averageScore(firstHalf);
  const secondAvg = averageScore(secondHalf);
  const diff = secondAvg - firstAvg;
  if (diff > 10) return 'up';
  if (diff < -10) return 'down';
  return 'stable';
}

/**
 * Détermine le niveau pour un score moyen.
 */
export function scoreLevel(averageScore: number): 'good' | 'average' | 'weak' {
  if (averageScore >= 75) return 'good';
  if (averageScore >= 50) return 'average';
  return 'weak';
}
