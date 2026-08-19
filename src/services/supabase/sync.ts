import { createClient } from '@supabase/supabase-js';
import type { QuizSession } from '../../types/session';
import type { Quiz } from '../../types/quiz';
import type { Question } from '../../types/question';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

const isConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false },
    })
  : null;

export function isSupabaseConfigured(): boolean {
  return isConfigured;
}

// ─── Types pour les réponses Supabase ──────────
interface SessionRow {
  id: string;
  profile_id: string;
  quiz_id: string;
  level: string;
  subject: string;
  started_at: string;
  finished_at: string | null;
  total_questions: number;
  correct_count: number;
  wrong_count: number;
  score: number;
  total_duration: number;
  avg_time_per_question: number;
}

interface ProfileRow {
  id: string;
  name: string;
  avatar: string | null;
  level: string;
  created_at: string;
  updated_at: string;
}

/**
 * Push a session and its answers to Supabase.
 */
export async function syncSessionToCloud(
  session: QuizSession,
  answers: QCMAnswer[]
): Promise<boolean> {
  if (!supabase) return false;

  try {
    const sessionPayload: SessionRow = {
      id: session.id,
      profile_id: session.profileId,
      quiz_id: session.quizId,
      level: session.level,
      subject: session.subject,
      started_at: session.startedAt,
      finished_at: session.finishedAt ?? null,
      total_questions: session.totalQuestions,
      correct_count: session.correctCount,
      wrong_count: session.wrongCount,
      score: session.score,
      total_duration: session.totalDuration,
      avg_time_per_question: session.averageTimePerQuestion,
    };

    const { error: sessionError } = await supabase
      .from('sessions')
      .upsert(sessionPayload);

    if (sessionError) {
      console.error('❌ Erreur sync session:', sessionError);
      return false;
    }

    // Insert answers (batch)
    const answersPayload = answers.map(a => ({
      id: a.id,
      session_id: a.sessionId,
      question_id: a.questionId,
      selected_answer: a.selectedAnswer,
      is_correct: a.isCorrect,
      answered_at: a.answeredAt,
      time_spent: a.timeSpent,
    }));

    const { error: answersError } = await supabase
      .from('answers')
      .upsert(answersPayload);

    if (answersError) {
      console.error('❌ Erreur sync answers:', answersError);
      return false;
    }

    return true;
  } catch (err) {
    console.error('❌ Erreur sync cloud:', err);
    return false;
  }
}

interface QCMAnswer {
  id: string;
  sessionId: string;
  questionId: string;
  selectedAnswer?: string | null;
  isCorrect: boolean;
  answeredAt: string;
  timeSpent: number;
}

/**
 * Sync a profile to cloud.
 */
export async function syncProfileToCloud(profile: {
  id: string;
  name: string;
  avatar?: string;
  level: string;
  createdAt: string;
  updatedAt: string;
}): Promise<boolean> {
  if (!supabase) return false;

  try {
    const payload: ProfileRow = {
      id: profile.id,
      name: profile.name,
      avatar: profile.avatar ?? null,
      level: profile.level,
      created_at: profile.createdAt,
      updated_at: profile.updatedAt,
    };

    const { error } = await supabase
      .from('profiles')
      .upsert(payload);

    if (error) {
      console.error('❌ Erreur sync profile:', error);
      return false;
    }
    return true;
  } catch (err) {
    console.error('❌ Erreur sync profile:', err);
    return false;
  }
}

// ─── Cloud queries ────────────────────────────

export async function getCloudQuizzesByLevelSubject(level: string, subject: string): Promise<Quiz[]> {
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('quizzes')
    .select('*')
    .eq('level', level)
    .eq('subject', subject)
    .eq('status', 'active')
    .order('created_at', { ascending: true });

  if (error) {
    console.error('❌ Erreur chargement cloud quizzes:', error);
    return [];
  }

  return (data || []).map((row: any) => ({
    id: row.id,
    title: row.title,
    level: row.level,
    subject: row.subject,
    questionCount: row.question_count,
    defaultDuration: row.default_duration ?? 30,
    sourceFileName: row.source_file_name ?? undefined,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));
}

export async function getCloudSubjectsByLevel(level: string): Promise<string[]> {
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('quizzes')
    .select('subject')
    .eq('level', level)
    .eq('status', 'active');

  if (error) {
    console.error('❌ Erreur chargement cloud subjects:', error);
    return [];
  }

  // Déduplication
  return [...new Set((data || []).map((r: any) => r.subject))].sort();
}

export async function getCloudQuestionsByQuizId(quizId: string): Promise<Question[]> {
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('questions')
    .select('*')
    .eq('quiz_id', quizId)
    .order('order_num', { ascending: true });

  if (error) {
    console.error('❌ Erreur chargement cloud questions:', error);
    return [];
  }

  return (data || []).map((row: any) => ({
    id: row.id,
    quizId: row.quiz_id,
    level: row.level,
    subject: row.subject,
    text: row.text,
    choices: row.choices as [string, string, string, string],
    correctAnswer: row.correct_answer,
    explanation: row.explanation ?? undefined,
    image: row.image ?? undefined,
    duration: row.duration,
    order: row.order_num,
  }));
}

export async function getCloudQuizzes(): Promise<Quiz[]> {
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('quizzes')
    .select('*')
    .eq('status', 'active')
    .order('created_at', { ascending: true });

  if (error) {
    console.error('❌ Erreur cloud quizzes:', error);
    return [];
  }

  return (data || []).map((row: any) => ({
    id: row.id,
    title: row.title,
    level: row.level,
    subject: row.subject,
    questionCount: row.question_count,
    defaultDuration: row.default_duration ?? 30,
    sourceFileName: row.source_file_name ?? undefined,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));
}

export async function getCloudSessionsByProfileId(profileId: string): Promise<QuizSession[]> {
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('sessions')
    .select('*')
    .eq('profile_id', profileId)
    .order('started_at', { ascending: false });

  if (error) {
    console.error('❌ Erreur chargement cloud sessions:', error);
    return [];
  }

  return (data || []).map((row: any) => ({
    id: row.id,
    profileId: row.profile_id,
    quizId: row.quiz_id,
    level: row.level,
    subject: row.subject,
    startedAt: row.started_at,
    finishedAt: row.finished_at,
    totalQuestions: row.total_questions,
    correctCount: row.correct_count,
    wrongCount: row.wrong_count,
    score: row.score,
    totalDuration: row.total_duration,
    averageTimePerQuestion: row.avg_time_per_question,
  }));
}

export async function getCloudProfiles(): Promise<Array<{
  id: string;
  name: string;
  avatar: string | null;
  level: string;
  createdAt: string;
  updatedAt: string;
}>> {
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: true });

  if (error) {
    console.error('❌ Erreur chargement cloud profiles:', error);
    return [];
  }

  return (data || []).map((row: any) => ({
    id: row.id,
    name: row.name,
    avatar: row.avatar,
    level: row.level,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));
}

// ─── Parent sync ──────────────────────────────

interface ParentRow {
  id: string;
  name: string;
  code: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export async function syncParentToCloud(parent: {
  id: string;
  name: string;
  code: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}): Promise<boolean> {
  if (!supabase) return false;

  try {
    const payload: ParentRow = {
      id: parent.id,
      name: parent.name,
      code: parent.code,
      is_active: parent.isActive,
      created_at: parent.createdAt,
      updated_at: parent.updatedAt,
    };

    const { error } = await supabase
      .from('parents')
      .upsert(payload);

    if (error) {
      console.error('❌ Erreur sync parent:', error);
      return false;
    }
    return true;
  } catch (err) {
    console.error('❌ Erreur sync parent:', err);
    return false;
  }
}

export async function getCloudParents(): Promise<Array<{
  id: string;
  name: string;
  code: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}>> {
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('parents')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('❌ Erreur chargement cloud parents:', error);
    return [];
  }

  return (data || []).map((row: any) => ({
    id: row.id,
    name: row.name,
    code: row.code,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));
}
