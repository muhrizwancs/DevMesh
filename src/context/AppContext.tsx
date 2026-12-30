import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  AppRoute,
  AuthResponse,
  BackendMode,
  CreateProjectInput,
  ProjectSummary,
  ToastItem,
  UpdateProjectInput,
  UserProfile,
} from '@/src/types';
import {
  getStoredSession,
  getStoredSettings,
  saveSettings,
  seedSandboxProjectsForUser,
} from '@/src/lib/storage';
import { authService } from '@/src/services/auth-service';
import { projectService } from '@/src/services/project-service';
import { generateId } from '@/src/lib/utils';

interface AppContextValue {
  route: AppRoute;
  navigate: (route: AppRoute) => void;
  session: AuthResponse | null;
  user: UserProfile | null;
  mode: BackendMode;
  apiBaseUrl: string;
  updateBackendSettings: (mode: BackendMode, apiBaseUrl: string) => void;
  projects: ProjectSummary[];
  projectsLoading: boolean;
  projectsError: string | null;
  activeProjectId: string | null;
  setActiveProjectId: (id: string | null) => void;
  refreshProjects: (search?: string) => Promise<void>;
  createProject: (input: CreateProjectInput) => Promise<ProjectSummary>;
  updateProject: (id: string, input: UpdateProjectInput) => Promise<ProjectSummary>;
  deleteProject: (id: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  toasts: ToastItem[];
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const PROTECTED_ROUTES: ReadonlySet<AppRoute> = new Set([
  'dashboard',
  'projects',
  'api-playground',
  'workflows',
  'executions',
  'environments',
  'mock-apis',
  'openapi',
  'settings',
]);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const initialSettings = getStoredSettings();
  const initialSession = getStoredSession();

  const [mode, setMode] = useState<BackendMode>(initialSettings.mode);
  const [apiBaseUrl, setApiBaseUrl] = useState<string>(initialSettings.apiBaseUrl);
  const [session, setSession] = useState<AuthResponse | null>(initialSession);
  const [route, setRoute] = useState<AppRoute>(initialSession ? 'dashboard' : 'landing');
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [projectsLoading, setProjectsLoading] = useState<boolean>(false);
  const [projectsError, setProjectsError] = useState<string | null>(null);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const user = session?.user ?? null;

  const pushToast = useCallback((toast: Omit<ToastItem, 'id'>) => {
    const id = generateId();
    setToasts((prev) => [...prev, { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const navigate = useCallback(
    (next: AppRoute) => {
      if (PROTECTED_ROUTES.has(next) && !session) {
        setRoute('login');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      setRoute(next);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [session]
  );

  const refreshProjects = useCallback(
    async (search = '') => {
      if (!user) {
        setProjects([]);
        return;
      }
      setProjectsLoading(true);
      setProjectsError(null);
      try {
        const list = await projectService.list(mode, user, search);
        setProjects(list);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unable to load projects.';
        setProjectsError(message);
      } finally {
        setProjectsLoading(false);
      }
    },
    [mode, user]
  );

  useEffect(() => {
    if (user) {
      if (mode === 'sandbox') {
        seedSandboxProjectsForUser(user);
      }
      void refreshProjects();
    } else {
      setProjects([]);
      setActiveProjectId(null);
    }
  }, [user, mode, refreshProjects]);

  const updateBackendSettings = useCallback(
    (nextMode: BackendMode, nextUrl: string) => {
      const cleanedUrl = nextUrl.trim();
      setMode(nextMode);
      setApiBaseUrl(cleanedUrl);
      saveSettings({ mode: nextMode, apiBaseUrl: cleanedUrl });
      pushToast({
        variant: 'info',
        title: nextMode === 'live' ? 'Switched to Live ASP.NET Core API' : 'Switched to Local Preview Sandbox',
        description:
          nextMode === 'live'
            ? cleanedUrl || 'Configure your DevMesh.API base URL below.'
            : 'Changes stay in browser localStorage and are clearly marked as preview data.',
      });
    },
    [pushToast]
  );

  const login = useCallback(
    async (email: string, password: string) => {
      const nextSession = await authService.login({ email, password }, mode);
      setSession(nextSession);
      setRoute('dashboard');
      pushToast({
        variant: 'success',
        title: 'Signed in to DevMesh',
        description: `Welcome back, ${nextSession.user.fullName}.`,
      });
    },
    [mode, pushToast]
  );

  const register = useCallback(
    async (fullName: string, email: string, password: string) => {
      const nextSession = await authService.register({ fullName, email, password }, mode);
      setSession(nextSession);
      setRoute('dashboard');
      pushToast({
        variant: 'success',
        title: 'Workspace ready',
        description:
          mode === 'live'
            ? 'Account created via ASP.NET Core backend.'
            : 'Account created in Local Preview Sandbox.',
      });
    },
    [mode, pushToast]
  );

  const logout = useCallback(async () => {
    await authService.logout(mode, session?.refreshToken);
    setSession(null);
    setProjects([]);
    setActiveProjectId(null);
    setRoute('landing');
    pushToast({ variant: 'info', title: 'Signed out' });
  }, [mode, session?.refreshToken, pushToast]);

  const createProject = useCallback(
    async (input: CreateProjectInput) => {
      if (!user) throw new Error('You must be signed in.');
      const created = await projectService.create(mode, user, input);
      setProjects((prev) => [created, ...prev]);
      pushToast({ variant: 'success', title: 'Project created', description: created.name });
      return created;
    },
    [mode, user, pushToast]
  );

  const updateProject = useCallback(
    async (id: string, input: UpdateProjectInput) => {
      if (!user) throw new Error('You must be signed in.');
      const updated = await projectService.update(mode, user, id, input);
      setProjects((prev) => prev.map((p) => (p.id === id ? updated : p)));
      pushToast({ variant: 'success', title: 'Project updated', description: updated.name });
      return updated;
    },
    [mode, user, pushToast]
  );

  const deleteProject = useCallback(
    async (id: string) => {
      if (!user) throw new Error('You must be signed in.');
      const existing = projects.find((p) => p.id === id);
      await projectService.remove(mode, user, id);
      setProjects((prev) => prev.filter((p) => p.id !== id));
      if (activeProjectId === id) setActiveProjectId(null);
      pushToast({
        variant: 'info',
        title: 'Project deleted',
        description: existing?.name,
      });
    },
    [mode, user, projects, activeProjectId, pushToast]
  );

  return (
    <AppContext.Provider
      value={{
        route,
        navigate,
        session,
        user,
        mode,
        apiBaseUrl,
        updateBackendSettings,
        projects,
        projectsLoading,
        projectsError,
        activeProjectId,
        setActiveProjectId,
        refreshProjects,
        createProject,
        updateProject,
        deleteProject,
        login,
        register,
        logout,
        toasts,
        pushToast,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider.');
  return ctx;
}
