import type {
  AuthResponse,
  BackendMode,
  ExecutionMetricPoint,
  ProjectSummary,
  RecentRunSummary,
  SavedRequestSummary,
  UserProfile,
  WorkflowSummary,
} from '@/src/types';

export interface SandboxUserRecord {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  role: 'Developer' | 'Admin';
  createdAt: string;
}

export interface DevMeshSettings {
  mode: BackendMode;
  apiBaseUrl: string;
}

const KEYS = {
  settings: 'devmesh_settings_v1',
  session: 'devmesh_session_v1',
  users: 'devmesh_sandbox_users_v1',
  projects: 'devmesh_sandbox_projects_v1',
};

const envApiUrl = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() ?? '';

export function getStoredSettings(): DevMeshSettings {
  try {
    const raw = localStorage.getItem(KEYS.settings);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DevMeshSettings>;
      return {
        mode: parsed.mode === 'live' ? 'live' : 'sandbox',
        apiBaseUrl: typeof parsed.apiBaseUrl === 'string' ? parsed.apiBaseUrl : envApiUrl,
      };
    }
  } catch {
    // Fallback to defaults if localStorage is unavailable or corrupted
  }
  return {
    mode: envApiUrl ? 'live' : 'sandbox',
    apiBaseUrl: envApiUrl,
  };
}

export function saveSettings(settings: DevMeshSettings): void {
  localStorage.setItem(KEYS.settings, JSON.stringify(settings));
}

export function getStoredSession(): AuthResponse | null {
  try {
    const raw = localStorage.getItem(KEYS.session);
    if (!raw) return null;
    return JSON.parse(raw) as AuthResponse;
  } catch {
    return null;
  }
}

export function saveSession(session: AuthResponse | null): void {
  if (!session) {
    localStorage.removeItem(KEYS.session);
    return;
  }
  localStorage.setItem(KEYS.session, JSON.stringify(session));
}

export function getSandboxUsers(): SandboxUserRecord[] {
  try {
    const raw = localStorage.getItem(KEYS.users);
    if (!raw) return [];
    return JSON.parse(raw) as SandboxUserRecord[];
  } catch {
    return [];
  }
}

export function saveSandboxUsers(users: SandboxUserRecord[]): void {
  localStorage.setItem(KEYS.users, JSON.stringify(users));
}

export async function hashPasswordForSandbox(password: string): Promise<string> {
  const salt = 'devmesh-local-preview-salt-v1';
  const data = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function getSandboxProjects(userId: string): ProjectSummary[] {
  try {
    const raw = localStorage.getItem(KEYS.projects);
    if (!raw) return [];
    const all = JSON.parse(raw) as ProjectSummary[];
    return all.filter((p) => p.userId === userId);
  } catch {
    return [];
  }
}

export function getAllSandboxProjects(): ProjectSummary[] {
  try {
    const raw = localStorage.getItem(KEYS.projects);
    if (!raw) return [];
    return JSON.parse(raw) as ProjectSummary[];
  } catch {
    return [];
  }
}

export function saveAllSandboxProjects(projects: ProjectSummary[]): void {
  localStorage.setItem(KEYS.projects, JSON.stringify(projects));
}

export function seedSandboxProjectsForUser(user: UserProfile): ProjectSummary[] {
  const existing = getSandboxProjects(user.id);
  if (existing.length > 0) return existing;

  const now = Date.now();
  const sampleProjects: ProjectSummary[] = [
    {
      id: `proj-billing-${user.id.slice(0, 6)}`,
      userId: user.id,
      ownerName: user.fullName,
      name: 'Stripe Webhook Router',
      description: 'Preview sample: Verify payment webhook signatures, enrich invoice payloads, and notify internal billing services.',
      workflowCount: 3,
      apiRequestCount: 8,
      environmentCount: 3,
      createdAt: new Date(now - 1000 * 60 * 60 * 24 * 12).toISOString(),
      updatedAt: new Date(now - 1000 * 60 * 60 * 4).toISOString(),
    },
    {
      id: `proj-onboarding-${user.id.slice(0, 6)}`,
      userId: user.id,
      ownerName: user.fullName,
      name: 'Customer Onboarding API',
      description: 'Preview sample: Orchestrate CRM account creation, email provisioning, and workspace setup across REST services.',
      workflowCount: 2,
      apiRequestCount: 5,
      environmentCount: 3,
      createdAt: new Date(now - 1000 * 60 * 60 * 24 * 5).toISOString(),
      updatedAt: new Date(now - 1000 * 60 * 60 * 22).toISOString(),
    },
  ];

  const all = getAllSandboxProjects();
  saveAllSandboxProjects([...sampleProjects, ...all]);
  return sampleProjects;
}

export function getPreviewWorkflows(projectId: string): WorkflowSummary[] {
  if (projectId.startsWith('proj-billing-')) {
    return [
      { id: 'wf-1', projectId, name: 'Invoice Settled Sync', status: 'Active', nodeCount: 6, updatedAt: new Date(Date.now() - 1000 * 60 * 180).toISOString() },
      { id: 'wf-2', projectId, name: 'Failed Charge Retry', status: 'Draft', nodeCount: 4, updatedAt: new Date(Date.now() - 1000 * 60 * 600).toISOString() },
      { id: 'wf-3', projectId, name: 'Refund Ledger Audit', status: 'Active', nodeCount: 5, updatedAt: new Date(Date.now() - 1000 * 60 * 1440).toISOString() },
    ];
  }
  if (projectId.startsWith('proj-onboarding-')) {
    return [
      { id: 'wf-4', projectId, name: 'CRM Account Provisioning', status: 'Active', nodeCount: 5, updatedAt: new Date(Date.now() - 1000 * 60 * 320).toISOString() },
      { id: 'wf-5', projectId, name: 'Welcome Email Dispatch', status: 'Draft', nodeCount: 3, updatedAt: new Date(Date.now() - 1000 * 60 * 2200).toISOString() },
    ];
  }
  return [];
}

export function getPreviewSavedRequests(projectId: string): SavedRequestSummary[] {
  if (projectId.startsWith('proj-billing-')) {
    return [
      { id: 'req-1', projectId, name: 'List Recent Charges', method: 'GET', url: '{{API_BASE_URL}}/v1/charges?limit=25', createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString() },
      { id: 'req-2', projectId, name: 'Create Invoice Item', method: 'POST', url: '{{API_BASE_URL}}/v1/invoiceitems', createdAt: new Date(Date.now() - 1000 * 60 * 60 * 30).toISOString() },
      { id: 'req-3', projectId, name: 'Update Webhook Endpoint', method: 'PATCH', url: '{{API_BASE_URL}}/v1/webhooks/wh_primary', createdAt: new Date(Date.now() - 1000 * 60 * 60 * 14).toISOString() },
    ];
  }
  if (projectId.startsWith('proj-onboarding-')) {
    return [
      { id: 'req-4', projectId, name: 'Create CRM Contact', method: 'POST', url: '{{CRM_API_URL}}/contacts', createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString() },
      { id: 'req-5', projectId, name: 'Fetch Workspace Plan', method: 'GET', url: '{{INTERNAL_API_URL}}/plans/enterprise', createdAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString() },
    ];
  }
  return [];
}

export function getPreviewRuns(projects: ProjectSummary[]): RecentRunSummary[] {
  if (projects.length === 0) return [];
  const hasBilling = projects.some((p) => p.id.startsWith('proj-billing-'));
  const hasOnboarding = projects.some((p) => p.id.startsWith('proj-onboarding-'));
  const items: RecentRunSummary[] = [];
  if (hasBilling) {
    items.push(
      { id: 'run-9401', workflowId: 'wf-1', workflowName: 'Invoice Settled Sync', projectName: 'Stripe Webhook Router', status: 'Completed', durationMs: 412, startedAt: new Date(Date.now() - 1000 * 60 * 14).toISOString(), completedAt: new Date(Date.now() - 1000 * 60 * 14 + 412).toISOString() },
      { id: 'run-9398', workflowId: 'wf-3', workflowName: 'Refund Ledger Audit', projectName: 'Stripe Webhook Router', status: 'Failed', durationMs: 1284, startedAt: new Date(Date.now() - 1000 * 60 * 52).toISOString(), completedAt: new Date(Date.now() - 1000 * 60 * 52 + 1284).toISOString(), errorMessage: 'Upstream HTTP 503 Service Unavailable from ledger endpoint.' },
      { id: 'run-9392', workflowId: 'wf-1', workflowName: 'Invoice Settled Sync', projectName: 'Stripe Webhook Router', status: 'Completed', durationMs: 368, startedAt: new Date(Date.now() - 1000 * 60 * 115).toISOString(), completedAt: new Date(Date.now() - 1000 * 60 * 115 + 368).toISOString() }
    );
  }
  if (hasOnboarding) {
    items.push(
      { id: 'run-9389', workflowId: 'wf-4', workflowName: 'CRM Account Provisioning', projectName: 'Customer Onboarding API', status: 'Completed', durationMs: 625, startedAt: new Date(Date.now() - 1000 * 60 * 190).toISOString(), completedAt: new Date(Date.now() - 1000 * 60 * 190 + 625).toISOString() }
    );
  }
  return items;
}

export function getPreviewMetrics(projects: ProjectSummary[]): ExecutionMetricPoint[] {
  if (projects.length === 0) {
    return [
      { date: 'Mon', completed: 0, failed: 0, requests: 0 },
      { date: 'Tue', completed: 0, failed: 0, requests: 0 },
      { date: 'Wed', completed: 0, failed: 0, requests: 0 },
      { date: 'Thu', completed: 0, failed: 0, requests: 0 },
      { date: 'Fri', completed: 0, failed: 0, requests: 0 },
      { date: 'Sat', completed: 0, failed: 0, requests: 0 },
      { date: 'Sun', completed: 0, failed: 0, requests: 0 },
    ];
  }
  return [
    { date: 'Mon', completed: 24, failed: 2, requests: 118 },
    { date: 'Tue', completed: 31, failed: 1, requests: 154 },
    { date: 'Wed', completed: 28, failed: 4, requests: 142 },
    { date: 'Thu', completed: 42, failed: 2, requests: 205 },
    { date: 'Fri', completed: 39, failed: 3, requests: 189 },
    { date: 'Sat', completed: 18, failed: 0, requests: 91 },
    { date: 'Sun', completed: 22, failed: 1, requests: 112 },
  ];
}
