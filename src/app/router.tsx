import { Routes, Route, Navigate } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
import { useAuthStore } from '../stores/auth.store';
import { LandingPage } from '../pages/LandingPage';
import { HomePage } from '../pages/HomePage';
import { ProfilesPage } from '../pages/ProfilesPage';
import { ExamsPage } from '../pages/ExamsPage';
import { QuizPage } from '../pages/QuizPage';
import { ResultPage } from '../pages/ResultPage';
import { ReviewPage } from '../pages/ReviewPage';
import { StatsPage } from '../pages/StatsPage';
import { MedalsPage } from '../pages/MedalsPage';
import { QuizManagePage } from '../pages/QuizManagePage';
import { ImportPage } from '../pages/ImportPage';
import { ExportPage } from '../pages/ExportPage';
import { SettingsPage } from '../pages/SettingsPage';
import { DashboardPage } from '../pages/DashboardPage';
import { AdminLoginPage } from '../pages/AdminLoginPage';
import { AdminDashboardPage } from '../pages/AdminDashboardPage';
import { ParentLoginPage } from '../pages/ParentLoginPage';
import { ParentDashboardPage } from '../pages/ParentDashboardPage';
import { ChildDashboardPage } from '../pages/ChildDashboardPage';
import { ChildQuizTakingPage } from '../pages/ChildQuizTakingPage';
import { WeeklyReportPage } from '../pages/WeeklyReportPage';
import { NotFoundPage } from '../pages/NotFoundPage';

export function AppRouter() {
  const adminSession = useAuthStore((s) => s.adminSession);
  const parentSession = useAuthStore((s) => s.parentSession);

  const isAdmin = adminSession !== null;
  const isParent = parentSession !== null;
  const canAccess = isAdmin || isParent;

  return (
    <Routes>
      {/* Pages publiques */}
      <Route path={ROUTES.HOME} element={<LandingPage />} />
      <Route path={ROUTES.LANDING} element={<LandingPage />} />

      {/* Authentification */}
      <Route path={ROUTES.ADMIN_LOGIN} element={<AdminLoginPage />} />
      <Route path={ROUTES.PARENT_LOGIN} element={<ParentLoginPage />} />

      {/* Admin uniquement */}
      <Route
        path={ROUTES.ADMIN_DASHBOARD}
        element={isAdmin ? <AdminDashboardPage /> : <Navigate to={ROUTES.ADMIN_LOGIN} replace />}
      />

      {/* Parent uniquement */}
      <Route
        path={ROUTES.PARENT_DASHBOARD}
        element={isParent ? <ParentDashboardPage /> : <Navigate to={ROUTES.PARENT_LOGIN} replace />}
      />

      {/* Pages protégées (parent ou admin) */}
      <Route path={ROUTES.PROFILES} element={canAccess ? <ProfilesPage /> : <Navigate to={ROUTES.PARENT_LOGIN} replace />} />
      <Route path={ROUTES.PROFILE_NEW} element={canAccess ? <ProfilesPage /> : <Navigate to={ROUTES.PARENT_LOGIN} replace />} />
      <Route path="/profiles/:id/edit" element={canAccess ? <ProfilesPage /> : <Navigate to={ROUTES.PARENT_LOGIN} replace />} />
      <Route path={ROUTES.EXAMS} element={canAccess ? <ExamsPage /> : <Navigate to={ROUTES.PARENT_LOGIN} replace />} />
      <Route path="/exams/:level" element={canAccess ? <ExamsPage /> : <Navigate to={ROUTES.PARENT_LOGIN} replace />} />
      <Route path="/exams/:level/:subject" element={canAccess ? <ExamsPage /> : <Navigate to={ROUTES.PARENT_LOGIN} replace />} />
      <Route path={ROUTES.QUIZ(':quizId')} element={canAccess ? <QuizPage /> : <Navigate to={ROUTES.PARENT_LOGIN} replace />} />
      <Route path={ROUTES.RESULT(':sessionId')} element={canAccess ? <ResultPage /> : <Navigate to={ROUTES.PARENT_LOGIN} replace />} />
      <Route path={ROUTES.REVIEW(':sessionId')} element={canAccess ? <ReviewPage /> : <Navigate to={ROUTES.PARENT_LOGIN} replace />} />
      <Route path={ROUTES.STATS} element={canAccess ? <StatsPage /> : <Navigate to={ROUTES.PARENT_LOGIN} replace />} />
      <Route path="/quiz-manage" element={canAccess ? <QuizManagePage /> : <Navigate to={ROUTES.PARENT_LOGIN} replace />} />
      <Route path={ROUTES.MEDALS} element={canAccess ? <MedalsPage /> : <Navigate to={ROUTES.PARENT_LOGIN} replace />} />
      <Route path={ROUTES.IMPORT} element={canAccess ? <ImportPage /> : <Navigate to={ROUTES.PARENT_LOGIN} replace />} />
      <Route path={ROUTES.EXPORT} element={canAccess ? <ExportPage /> : <Navigate to={ROUTES.PARENT_LOGIN} replace />} />
      <Route path={ROUTES.SETTINGS} element={canAccess ? <SettingsPage /> : <Navigate to={ROUTES.PARENT_LOGIN} replace />} />
      <Route path={ROUTES.DASHBOARD} element={canAccess ? <DashboardPage /> : <Navigate to={ROUTES.PARENT_LOGIN} replace />} />

      {/* Enfant : dashboard + quiz quotidien */}
      <Route path={ROUTES.CHILD_DASHBOARD} element={canAccess ? <ChildDashboardPage /> : <Navigate to={ROUTES.PARENT_LOGIN} replace />} />
      <Route path={ROUTES.WEEKLY_REPORT} element={canAccess ? <WeeklyReportPage /> : <Navigate to={ROUTES.PARENT_LOGIN} replace />} />
      <Route path="/child-quiz/:quizId" element={canAccess ? <ChildQuizTakingPage /> : <Navigate to={ROUTES.PARENT_LOGIN} replace />} />

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
