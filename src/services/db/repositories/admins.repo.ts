import type { AdminUser } from '../../../types/auth';
import { getDb } from '../db';
import { createRepository } from '../createRepository';

export const adminRepo = createRepository<AdminUser>('admins');

/** Simple hash pour stocker les mots de passe (côté client) */
export function hashPassword(password: string): string {
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0; // Convert to 32bit integer
  }
  return 'h_' + Math.abs(hash).toString(16);
}

export async function getAdminByUsername(username: string): Promise<AdminUser | undefined> {
  const db = await getDb();
  const index = db.transaction('admins').store.index('by_username');
  return index.get(username);
}

export async function seedDefaultAdmin(): Promise<boolean> {
  const db = await getDb();
  const count = await db.count('admins');
  if (count > 0) return false;

  const admin: AdminUser = {
    id: crypto.randomUUID?.() || 'admin-' + Date.now(),
    username: 'admin',
    passwordHash: hashPassword('admin123'),
    createdAt: new Date().toISOString(),
  };
  await db.add('admins', admin);
  return true;
}

export async function verifyAdminLogin(username: string, password: string): Promise<AdminUser | null> {
  const admin = await getAdminByUsername(username);
  if (!admin) return null;
  if (admin.passwordHash !== hashPassword(password)) return null;
  return admin;
}
