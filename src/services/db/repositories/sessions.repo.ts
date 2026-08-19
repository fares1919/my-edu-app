import type { QuizSession } from '../../../types/session';
import { getDb } from '../db';
import { createRepository } from '../createRepository';
import { getCloudSessionsByProfileId } from '../../supabase/sync';

export const sessionRepo = createRepository<QuizSession>('sessions');

/** Charge les sessions d'un profil : cloud d'abord (merge local) */
export async function getMergedSessionsByProfileId(profileId: string): Promise<QuizSession[]> {
  const [local, cloud] = await Promise.all([
    getDb().then(db => db.getAllFromIndex('sessions', 'by_profileId', profileId)),
    getCloudSessionsByProfileId(profileId),
  ]);

  // Merge : cloud first, puis ajouter les sessions locales qui manquent
  const seen = new Set(cloud.map(s => s.id));
  const merged = [...cloud];
  for (const s of local) {
    if (!seen.has(s.id)) {
      merged.push(s);
      seen.add(s.id);
    }
  }
  return merged;
}

export async function getSessionsByProfileId(profileId: string): Promise<QuizSession[]> {
  return getMergedSessionsByProfileId(profileId);
}

export async function getSessionsByProfileIdChronological(profileId: string): Promise<QuizSession[]> {
  const db = await getDb();
  return db.getAllFromIndex('sessions', 'by_profileId_startedAt', [profileId, '']);
}

export async function getSessionsByProfileIdSubject(profileId: string, subject: string): Promise<QuizSession[]> {
  const db = await getDb();
  return db.getAllFromIndex('sessions', 'by_profileId_subject', [profileId, subject]);
}
