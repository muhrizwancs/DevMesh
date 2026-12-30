export type BackendMode = 'sandbox' | 'live';

export type AppRoute =
  | 'landing'
  | 'login'
  | 'register'
  | 'forgot-password'
  | 'reset-password'
  | 'dashboard'
  | 'projects'
  | 'api-playground'
  | 'workflows'
  | 'executions'
  | 'environments'
  | 'mock-apis'
  | 'openapi'
  | 'settings';

export type ExecutionStatus =
  | 'Pending'
  | 'Running'
  | 'Completed'
  | 'Failed'
  | 'Cancelled';

export type WorkflowStatus = 'Draft' | 'Active' | 'Archived';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  message?: string;
  errors?: string[];
}

export interface PagedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  role: 'Developer' | 'Admin';
  createdAt: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
  user: UserProfile;
}

export interface ProjectSummary {
  id: string;
  userId: string;
  ownerName: string;
  name: string;
  description: string;
  workflowCount: number;
  apiRequestCount: number;
  environmentCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProjectInput {
  name: string;
  description: string;
}

export interface UpdateProjectInput {
  name: string;
  description: string;
}

export interface WorkflowSummary {
  id: string;
  projectId: string;
  name: string;
  status: WorkflowStatus;
  nodeCount: number;
  updatedAt: string;
}

export interface SavedRequestSummary {
  id: string;
  projectId: string;
  name: string;
  method: HttpMethod;
  url: string;
  createdAt: string;
}

export interface RecentRunSummary {
  id: string;
  workflowId: string;
  workflowName: string;
  projectName: string;
  status: ExecutionStatus;
  durationMs: number | null;
  startedAt: string;
  completedAt: string | null;
  errorMessage?: string;
}

export interface ExecutionMetricPoint {
  date: string;
  completed: number;
  failed: number;
  requests: number;
}

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'error' | 'warning' | 'info';
}

export interface HealthCheckResult {
  reachable: boolean;
  status: string;
  service?: string;
  version?: string;
  latencyMs?: number;
  error?: string;
}
