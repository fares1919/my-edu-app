import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AdminSession, ParentSession } from '../types/auth';
import { verifyAdminLogin } from '../services/db/repositories/admins.repo';

interface AuthState {
  adminSession: AdminSession | null;
  parentSession: ParentSession | null;
  isLoading: boolean;

  // Admin
  loginAdmin: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logoutAdmin: () => void;

  // Parent
  loginParent: (name: string, code: string) => Promise<{ success: boolean; error?: string }>;
  logoutParent: () => void;

  // Global
  logout: () => void;
  isAdmin: () => boolean;
  isParent: () => boolean;
  isAuthenticated: () => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      adminSession: null,
      parentSession: null,
      isLoading: false,

      loginAdmin: async (username: string, password: string) => {
        set({ isLoading: true });
        try {
          const admin = await verifyAdminLogin(username, password);
          if (!admin) {
            return { success: false, error: 'Identifiants incorrects' };
          }
          const session: AdminSession = {
            adminId: admin.id,
            username: admin.username,
            loggedInAt: new Date().toISOString(),
          };
          set({ adminSession: session, parentSession: null, isLoading: false });
          return { success: true };
        } catch (err) {
          set({ isLoading: false });
          return { success: false, error: 'Erreur de connexion' };
        }
      },

      logoutAdmin: () => {
        set({ adminSession: null });
      },

      loginParent: async (name: string, code: string) => {
        set({ isLoading: true });
        try {
          const { getParentByCode } = await import('../services/db/repositories/parents.repo');
          const parent = await getParentByCode(code.toUpperCase().trim());
          if (!parent) {
            return { success: false, error: 'Code invalide. Vérifiez votre code.' };
          }
          if (!parent.isActive) {
            return { success: false, error: 'Ce compte parent est désactivé. Contactez l\'administrateur.' };
          }
          const session: ParentSession = {
            parentId: parent.id,
            name: parent.name,
            code: parent.code,
            loggedInAt: new Date().toISOString(),
          };
          set({ parentSession: session, adminSession: null, isLoading: false });
          return { success: true };
        } catch (err) {
          set({ isLoading: false });
          return { success: false, error: 'Erreur de connexion' };
        }
      },

      logoutParent: () => {
        set({ parentSession: null });
      },

      logout: () => {
        set({ adminSession: null, parentSession: null });
      },

      isAdmin: () => get().adminSession !== null,
      isParent: () => get().parentSession !== null,
      isAuthenticated: () => get().adminSession !== null || get().parentSession !== null,
    }),
    {
      name: 'auth-session',
      partialize: (state) => ({
        adminSession: state.adminSession,
        parentSession: state.parentSession,
      }),
    }
  )
);
