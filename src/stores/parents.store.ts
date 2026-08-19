import { create } from 'zustand';
import type { ParentUser } from '../types/auth';
import { parentRepo, generateParentCode, getParentByCode } from '../services/db/repositories/parents.repo';
import { generateId } from '../utils/ids';
import { nowISO } from '../utils/dates';
import { syncParentToCloud, getCloudParents } from '../services/supabase/sync';

interface ParentsState {
  parents: ParentUser[];
  isLoading: boolean;
  loadParents: () => Promise<void>;
  createParent: (name: string) => Promise<ParentUser>;
  toggleParentActive: (id: string) => Promise<void>;
  updateParentName: (id: string, name: string) => Promise<void>;
  deleteParent: (id: string) => Promise<void>;
  getParentById: (id: string) => ParentUser | undefined;
}

export const useParentsStore = create<ParentsState>((set, get) => ({
  parents: [],
  isLoading: false,

  loadParents: async () => {
    set({ isLoading: true });
    try {
      // Cloud-first
      const cloudParents = await getCloudParents();
      if (cloudParents.length > 0) {
        for (const cp of cloudParents) {
          try {
            await parentRepo.update({
              id: cp.id,
              name: cp.name,
              code: cp.code,
              isActive: cp.isActive,
              createdAt: cp.createdAt,
              updatedAt: cp.updatedAt,
            } as ParentUser);
          } catch { /* ignore */ }
        }
      }
      const parents = await parentRepo.getAll();
      set({ parents: parents.sort((a, b) => b.createdAt.localeCompare(a.createdAt)), isLoading: false });
    } catch (err) {
      console.error('Failed to load parents:', err);
      set({ isLoading: false });
    }
  },

  createParent: async (name: string) => {
    const code = await generateParentCode();
    const now = nowISO();
    const parent: ParentUser = {
      id: generateId(),
      name: name.trim(),
      code,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };
    await parentRepo.create(parent);
    // Sync to cloud
    syncParentToCloud(parent);
    await get().loadParents();
    return parent;
  },

  toggleParentActive: async (id: string) => {
    const parent = get().parents.find(p => p.id === id);
    if (!parent) return;
    await parentRepo.update({ ...parent, isActive: !parent.isActive, updatedAt: nowISO() });
    await get().loadParents();
  },

  updateParentName: async (id: string, name: string) => {
    const parent = get().parents.find(p => p.id === id);
    if (!parent) return;
    await parentRepo.update({ ...parent, name: name.trim(), updatedAt: nowISO() });
    await get().loadParents();
  },

  deleteParent: async (id: string) => {
    await parentRepo.remove(id);
    await get().loadParents();
  },

  getParentById: (id: string) => {
    return get().parents.find(p => p.id === id);
  },
}));
