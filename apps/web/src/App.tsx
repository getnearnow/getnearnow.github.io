import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/auth';
import LandingPage from '@/pages/LandingPage';
import AuthPage from '@/pages/AuthPage';
import HomePage from '@/pages/HomePage';
import RoomPage from '@/pages/RoomPage';
import AuthCallback from '@/pages/AuthCallback';
import ErrorBoundary from '@/components/ui/ErrorBoundary';
import CookieConsent from '@/components/ui/CookieConsent';
import RestrictedRoute from '@/components/RestrictedRoute';
import { Loader2 } from 'lucide-react';

const ProfilePage = lazy(() => import('@/pages/ProfilePage'));
const SettingsPage = lazy(() => import('@/pages/SettingsPage'));
const OnboardingPage = lazy(() => import('@/pages/OnboardingPage'));
const BlockedUsersPage = lazy(() => import('@/pages/BlockedUsersPage'));
const RecurringRoomsPage = lazy(() => import('@/pages/RecurringRoomsPage'));
const SavedPeoplePage = lazy(() => import('@/pages/SavedPeoplePage'));
const AdminPage = lazy(() => import('@/pages/AdminPage'));
const PublicRoomPage = lazy(() => import('@/pages/PublicRoomPage'));
const PitchPage = lazy(() => import('@/pages/PitchPage'));
const DemoPage = lazy(() => import('@/pages/DemoPage'));
const PrivacyPage = lazy(() => import('@/pages/legal/PrivacyPage'));
const TermsPage = lazy(() => import('@/pages/legal/TermsPage'));

function RequireAuth({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  if (!isAuthenticated) return <Navigate to="/auth" replace />;
  if (user && !user.onboarded) return <Navigate to="/onboarding" replace />;
  return <>{children}</>;
}

function RedirectIfAuth({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return isAuthenticated ? <Navigate to="/home" replace /> : <>{children}</>;
}

function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="w-5 h-5 animate-spin text-zinc-500" />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/auth" element={<RedirectIfAuth><AuthPage /></RedirectIfAuth>} />
          <Route path="/auth/callback" element={<AuthCallback />} />
          <Route path="/onboarding" element={<OnboardingPage />} />
          <Route path="/home" element={<RequireAuth><HomePage /></RequireAuth>} />
          <Route path="/room/:id" element={<RequireAuth><RoomPage /></RequireAuth>} />
          <Route path="/r/:id" element={<PublicRoomPage />} />
          <Route path="/pitch" element={<RestrictedRoute><PitchPage /></RestrictedRoute>} />
          <Route path="/demo" element={<RestrictedRoute><DemoPage /></RestrictedRoute>} />
          <Route path="/profile" element={<RequireAuth><ProfilePage /></RequireAuth>} />
          <Route path="/settings" element={<RequireAuth><SettingsPage /></RequireAuth>} />
          <Route path="/blocked" element={<RequireAuth><BlockedUsersPage /></RequireAuth>} />
          <Route path="/recurring" element={<RequireAuth><RecurringRoomsPage /></RequireAuth>} />
          <Route path="/saved" element={<RequireAuth><SavedPeoplePage /></RequireAuth>} />
          <Route path="/admin" element={<RequireAuth><AdminPage /></RequireAuth>} />
          <Route path="/legal/privacy" element={<PrivacyPage />} />
          <Route path="/legal/terms" element={<TermsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      <CookieConsent />
    </ErrorBoundary>
  );
}
