import type {
  BackendMode,
  CreateProjectInput,
  PagedResult,
  ProjectSummary,
  UpdateProjectInput,
  UserProfile,
} from '@/src/types';
import { apiRequest, ApiClientError } from '@/src/services/api-client';
import {
  getAllSandboxProjects,
  getSandboxProjects,
  saveAllSandboxProjects,
} from '@/src/lib/storage';
import { generateId } from '@/src/lib/utils';

export const projectService = {
  async list(mode: BackendMode, user: UserProfile, search = ''): Promise<ProjectSummary[]> {
    if (mode === 'live') {
      const qs = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
      const result = await apiRequest<PagedResult<ProjectSummary> | ProjectSummary[]>(
        `/api/projects${qs}`
      );
      return Array.isArray(result) ? result : result.items;
    }

    const q = search.trim().toLowerCase();
    const list = getSandboxProjects(user.id);
    if (!q) return list;
    return list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  },

  async create(
    mode: BackendMode,
    user: UserProfile,
    input: CreateProjectInput
  ): Promise<ProjectSummary> {
    if (mode === 'live') {
      return apiRequest<ProjectSummary>('/api/projects', {
        method: 'POST',
        body: JSON.stringify(input),
      });
    }

    const now = new Date().toISOString();
    const project: ProjectSummary = {
      id: generateId(),
      userId: user.id,
      ownerName: user.fullName,
      name: input.name.trim(),
      description: input.description.trim(),
      workflowCount: 0,
      apiRequestCount: 0,
      environmentCount: 3, // Default: Development, Staging, Production
      createdAt: now,
      updatedAt: now,
    };
    const all = getAllSandboxProjects();
    saveAllSandboxProjects([project, ...all]);
    return project;
  },

  async update(
    mode: BackendMode,
    user: UserProfile,
    id: string,
    input: UpdateProjectInput
  ): Promise<ProjectSummary> {
    if (mode === 'live') {
      return apiRequest<ProjectSummary>(`/api/projects/${id}`, {
        method: 'PUT',
        body: JSON.stringify(input),
      });
    }

    const all = getAllSandboxProjects();
    const index = all.findIndex((p) => p.id === id && p.userId === user.id);
    if (index === -1) {
      throw new ApiClientError('Project not found or access denied.', 404);
    }
    const updated: ProjectSummary = {
      ...all[index],
      name: input.name.trim(),
      description: input.description.trim(),
      updatedAt: new Date().toISOString(),
    };
    all[index] = updated;
    saveAllSandboxProjects(all);
    return updated;
  },

  async remove(mode: BackendMode, user: UserProfile, id: string): Promise<void> {
    if (mode === 'live') {
      await apiRequest<void>(`/api/projects/${id}`, { method: 'DELETE' });
      return;
    }

    const all = getAllSandboxProjects();
    const filtered = all.filter((p) => !(p.id === id && p.userId === user.id));
    if (filtered.length === all.length) {
      throw new ApiClientError('Project not found or access denied.', 404);
    }
    saveAllSandboxProjects(filtered);
  },
};
