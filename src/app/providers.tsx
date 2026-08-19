import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { useAppStore } from '../stores/app.store';
import { useUiStore } from '../stores/ui.store';
import { getDb } from '../services/db/db';
import { seedSubjectsIfEmpty } from '../services/db/repositories/subjects.repo';
import { useProfilesStore } from '../stores/profiles.store';
import { ThemeProvider } from '../components/providers/ThemeProvider';

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  const setReady = useAppStore((s) => s.setReady);
  const setInitState = useAppStore((s) => s.setInitState);
  const loadActiveProfile = useProfilesStore((s) => s.loadActiveProfile);
  const loadProfiles = useProfilesStore((s) => s.loadProfiles);
  const { fontSize, animationsEnabled } = useUiStore();

  useEffect(() => {
    async function initApp() {
      setInitState('loading');
      try {
        // Initialiser la base de données
        await getDb();
        // Pré-remplir les matières si empty
        await seedSubjectsIfEmpty();
        // Créer le compte admin par défaut si nécessaire
        const { seedDefaultAdmin } = await import('../services/db/repositories/admins.repo');
        await seedDefaultAdmin();
        // Charger le profil actif
        await loadActiveProfile();
        await loadProfiles();
        
        setInitState('success');
        setReady(true);
      } catch (err) {
        console.error('App initialization failed:', err);
        setInitState('error');
        setReady(true); // Even on error, allow app usage
      }
    }

    // Listen for online/offline events
    const handleOnline = () => useAppStore.getState().setOffline(false);
    const handleOffline = () => useAppStore.getState().setOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    initApp();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Appliquer les préférences (hors theme — géré par useTheme/ThemeProvider)
  useEffect(() => {
    document.documentElement.setAttribute('data-font', fontSize);
  }, [fontSize]);

  useEffect(() => {
    document.documentElement.setAttribute('data-animations', animationsEnabled ? 'enabled' : 'disabled');
  }, [animationsEnabled]);

  return (
    <ThemeProvider>
      {children}
    </ThemeProvider>
  );
}
