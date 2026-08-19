import type { ParentUser } from '../../../types/auth';
import { getDb } from '../db';
import { createRepository } from '../createRepository';

export const parentRepo = createRepository<ParentUser>('parents');

export async function getParentByCode(code: string): Promise<ParentUser | undefined> {
  const db = await getDb();
  const index = db.transaction('parents').store.index('by_code');
  return index.get(code);
}

/**
 * Génère un code parent unique à 6 caractères (chiffres + lettres maj)
 */
export async function generateParentCode(): Promise<string> {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Sans I,O,0,1 pour éviter la confusion
  let code: string;
  let attempts = 0;

  do {
    code = '';
    for (let i = 0; i < 6; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    attempts++;
    const existing = await getParentByCode(code);
    if (!existing) return code;
  } while (attempts < 20);

  // Fallback: code avec timestamp
  return 'P' + Date.now().toString(36).toUpperCase().slice(-5);
}
