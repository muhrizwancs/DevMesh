import React from 'react';
import { AppProvider, useApp } from '@/src/context/AppContext';
import { LandingPage } from '@/src/components/landing/LandingPage';
import {
  ForgotPasswordPage,
  LoginPage,
  RegisterPage,
  ResetPasswordPage,
} from '@/src/components/auth/AuthPages';
import { AppShell } from '@/src/components/layout/AppShell';
import { DashboardPage } from '@/src/components/dashboard/DashboardPage';
import { ProjectsPage } from '@/src/components/projects/ProjectsPage';
import { SettingsPage } from '@/src/components/settings/SettingsPage';
import { PhaseRoadmapPanel } from '@/src/components/shared/PhaseRoadmapPanel';
import { ToastViewport } from '@/src/components/shared/Toast';

function AppRouter() {
  const { route } = useApp();

  if (route === 'landing') return <LandingPage />;
  if (route === 'login') return <LoginPage />;
  if (route === 'register') return <RegisterPage />;
  if (route === 'forgot-password') return <ForgotPasswordPage />;
  if (route === 'reset-password') return <ResetPasswordPage />;

  return (
    <AppShell>
      {route === 'dashboard' && <DashboardPage />}
      {route === 'projects' && <ProjectsPage />}
      {route === 'settings' && <SettingsPage />}
      {(route === 'api-playground' ||
        route === 'workflows' ||
        route === 'executions' ||
        route === 'environments' ||
        route === 'mock-apis' ||
        route === 'openapi') && <PhaseRoadmapPanel route={route} />}
    </AppShell>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
      <ToastViewport />
    </AppProvider>
  );
}
