import React, { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Plus,
  Search,
  FolderKanban,
  Pencil,
  Trash2,
  ArrowLeft,
  X,
  Loader2,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import type { ProjectSummary } from '@/src/types';
import { projectSchema, type ProjectFormValues } from '@/src/validations/project';
import { formatDate, formatRelativeTime } from '@/src/lib/utils';
import { getPreviewSavedRequests, getPreviewWorkflows } from '@/src/lib/storage';
import { BackendModeBanner } from '@/src/components/shared/BackendModeNotice';
import { EmptyState } from '@/src/components/shared/EmptyState';
import { ConfirmModal } from '@/src/components/shared/ConfirmModal';
import { HttpMethodText, WorkflowStatusText } from '@/src/components/shared/StatusLabel';

function ProjectFormModal({
  open,
  editing,
  onClose,
  onSubmitValues,
}: {
  open: boolean;
  editing: ProjectSummary | null;
  onClose: () => void;
  onSubmitValues: (values: ProjectFormValues) => Promise<void>;
}) {
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    values: editing
      ? { name: editing.name, description: editing.description }
      : { name: '', description: '' },
  });

  if (!open) return null;

  const submit = async (values: ProjectFormValues) => {
    setFormError(null);
    try {
      await onSubmitValues(values);
      reset({ name: '', description: '' });
      onClose();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save project.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-[#263449] bg-[#161F32] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="project-modal-title" className="font-display text-lg font-semibold text-[#F8FAFC]">
              {editing ? 'Edit project' : 'Create project'}
            </h2>
            <p className="mt-1 text-xs text-[#94A3B8]">
              Projects group workflows, saved API requests, environments, and mock endpoints.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="text-[#94A3B8] hover:text-[#F8FAFC]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit(submit)} className="mt-5 space-y-4" noValidate>
          {formError && (
            <div className="flex items-start gap-2 rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 px-3 py-2 text-xs text-[#FCA5A5]">
              <AlertCircle className="h-4 w-4 text-[#EF4444] shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          <div>
            <label htmlFor="proj-name" className="block text-xs font-medium text-[#F8FAFC]">
              Project name
            </label>
            <input
              id="proj-name"
              type="text"
              placeholder="Stripe Webhook Router"
              className="mt-1.5 w-full rounded-lg border border-[#263449] bg-[#0B1020] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder-[#64748B] focus:border-[#8B5CF6] focus:outline-none"
              {...register('name')}
            />
            {errors.name && <p className="mt-1 text-xs text-[#EF4444]">{errors.name.message}</p>}
          </div>

          <div>
            <label htmlFor="proj-desc" className="block text-xs font-medium text-[#F8FAFC]">
              Description
            </label>
            <textarea
              id="proj-desc"
              rows={3}
              placeholder="Describe the APIs and integration workflows managed in this project."
              className="mt-1.5 w-full rounded-lg border border-[#263449] bg-[#0B1020] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder-[#64748B] focus:border-[#8B5CF6] focus:outline-none resize-none"
              {...register('description')}
            />
            {errors.description && (
              <p className="mt-1 text-xs text-[#EF4444]">{errors.description.message}</p>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-lg border border-[#263449] px-4 py-2 text-sm font-medium text-[#F8FAFC] hover:bg-[#1D2940] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-lg bg-[#8B5CF6] px-4 py-2 text-sm font-semibold text-white hover:bg-[#7C3AED] transition-colors disabled:opacity-60"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {editing ? 'Save changes' : 'Create project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function ProjectsPage() {
  const {
    mode,
    projects,
    projectsLoading,
    projectsError,
    activeProjectId,
    setActiveProjectId,
    createProject,
    updateProject,
    deleteProject,
    refreshProjects,
    navigate,
  } = useApp();

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ProjectSummary | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProjectSummary | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.ownerName.toLowerCase().includes(q)
    );
  }, [projects, search]);

  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeProjectId) ?? null,
    [projects, activeProjectId]
  );

  const handleSave = async (values: ProjectFormValues) => {
    if (editing) {
      await updateProject(editing.id, { name: values.name, description: values.description ?? '' });
    } else {
      await createProject({ name: values.name, description: values.description ?? '' });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteProject(deleteTarget.id);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  // Workspace view for selected project
  if (activeProject) {
    const workflows = mode === 'sandbox' ? getPreviewWorkflows(activeProject.id) : [];
    const savedRequests = mode === 'sandbox' ? getPreviewSavedRequests(activeProject.id) : [];

    return (
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => setActiveProjectId(null)}
          className="inline-flex items-center gap-2 text-xs font-medium text-[#94A3B8] hover:text-[#F8FAFC] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to all projects
        </button>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between border-b border-[#263449] pb-6">
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#F8FAFC]">
              {activeProject.name}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-[#94A3B8] leading-relaxed">
              {activeProject.description || 'No description provided.'}
            </p>
            <p className="mt-3 text-xs text-[#64748B]">
              Owner: {activeProject.ownerName} · Created {formatDate(activeProject.createdAt)} ·
              Updated {formatRelativeTime(activeProject.updatedAt)} · {activeProject.environmentCount}{' '}
              default environments (Development, Staging, Production)
            </p>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setEditing(activeProject);
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#263449] bg-[#161F32] px-3.5 py-2 text-xs font-medium text-[#F8FAFC] hover:bg-[#1D2940]"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit
            </button>
            <button
              type="button"
              onClick={() => setDeleteTarget(activeProject)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 px-3.5 py-2 text-xs font-medium text-[#FCA5A5] hover:bg-[#EF4444]/20"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          </div>
        </div>

        <BackendModeBanner />

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-[#263449] bg-[#161F32] p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-display text-base font-semibold text-[#F8FAFC]">
                  Project workflows
                </h2>
                <p className="text-xs text-[#94A3B8]">
                  Visual builder ships in Phase 3.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('workflows')}
                className="text-xs font-medium text-[#8B5CF6] hover:text-[#A78BFA]"
              >
                Module details
              </button>
            </div>
            {workflows.length === 0 ? (
              <p className="rounded-lg border border-dashed border-[#263449] px-4 py-8 text-center text-xs text-[#94A3B8]">
                No workflows created in this project yet.
              </p>
            ) : (
              <div className="divide-y divide-[#263449]">
                {workflows.map((wf) => (
                  <div key={wf.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                    <div className="min-w-0">
                      <p className="font-medium text-[#F8FAFC] truncate">{wf.name}</p>
                      <p className="text-xs text-[#94A3B8]">
                        {wf.nodeCount} nodes · Updated {formatRelativeTime(wf.updatedAt)} · Preview
                      </p>
                    </div>
                    <WorkflowStatusText status={wf.status} />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-[#263449] bg-[#161F32] p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-display text-base font-semibold text-[#F8FAFC]">
                  Saved API requests
                </h2>
                <p className="text-xs text-[#94A3B8]">
                  API Playground ships in Phase 2.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('api-playground')}
                className="text-xs font-medium text-[#8B5CF6] hover:text-[#A78BFA]"
              >
                Module details
              </button>
            </div>
            {savedRequests.length === 0 ? (
              <p className="rounded-lg border border-dashed border-[#263449] px-4 py-8 text-center text-xs text-[#94A3B8]">
                No saved API requests in this project yet.
              </p>
            ) : (
              <div className="divide-y divide-[#263449]">
                {savedRequests.map((req) => (
                  <div key={req.id} className="flex items-start justify-between gap-4 py-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2.5">
                        <HttpMethodText method={req.method} />
                        <p className="text-sm font-medium text-[#F8FAFC] truncate">{req.name}</p>
                      </div>
                      <p className="mt-1 font-mono text-[11px] text-[#94A3B8] truncate">{req.url}</p>
                    </div>
                    <span className="text-[11px] text-[#64748B] shrink-0">Preview</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <ProjectFormModal
          open={modalOpen}
          editing={editing}
          onClose={() => {
            setModalOpen(false);
            setEditing(null);
          }}
          onSubmitValues={handleSave}
        />

        <ConfirmModal
          open={deleteTarget !== null}
          title={`Delete "${deleteTarget?.name ?? ''}"?`}
          description="This permanently removes the project and its associated configuration. This action cannot be undone."
          busy={deleting}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => void handleConfirmDelete()}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#F8FAFC]">Projects</h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Create and manage API integration workspaces scoped to your account.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B5CF6] px-4 py-2 text-sm font-semibold text-white hover:bg-[#7C3AED] transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          New Project
        </button>
      </div>

      <BackendModeBanner />

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects by name or description…"
            className="w-full rounded-lg border border-[#263449] bg-[#111827] py-2 pl-9 pr-3 text-sm text-[#F8FAFC] placeholder-[#64748B] focus:border-[#8B5CF6] focus:outline-none"
          />
        </div>
        <span className="text-xs text-[#94A3B8] tabular-nums whitespace-nowrap">
          {filtered.length} {filtered.length === 1 ? 'project' : 'projects'}
        </span>
      </div>

      {projectsError && (
        <div className="flex items-center justify-between gap-4 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 px-4 py-3 text-sm text-[#FCA5A5]">
          <div className="flex items-center gap-2.5 min-w-0">
            <AlertCircle className="h-4 w-4 shrink-0 text-[#EF4444]" />
            <span className="truncate">{projectsError}</span>
          </div>
          <button
            type="button"
            onClick={() => void refreshProjects()}
            className="text-xs font-medium text-[#F8FAFC] underline underline-offset-2 shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {projectsLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-44 animate-pulse rounded-xl border border-[#263449] bg-[#161F32]"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title={search ? 'No matching projects' : 'Create your first project'}
          description={
            search
              ? 'Adjust your search query or create a new project.'
              : 'Every project automatically initializes Development, Staging, and Production environment scopes.'
          }
          actionLabel="New Project"
          onAction={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project) => (
            <article
              key={project.id}
              className="flex flex-col rounded-xl border border-[#263449] bg-[#161F32] p-5 hover:border-[#334155] transition-colors"
            >
              <div className="flex items-start justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setActiveProjectId(project.id)}
                  className="text-left min-w-0 group"
                >
                  <h2 className="font-display text-base font-semibold text-[#F8FAFC] group-hover:text-[#A78BFA] transition-colors truncate">
                    {project.name}
                  </h2>
                </button>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(project);
                      setModalOpen(true);
                    }}
                    aria-label={`Edit ${project.name}`}
                    className="rounded-md p-1.5 text-[#94A3B8] hover:bg-[#1D2940] hover:text-[#F8FAFC] transition-colors"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(project)}
                    aria-label={`Delete ${project.name}`}
                    className="rounded-md p-1.5 text-[#94A3B8] hover:bg-[#EF4444]/15 hover:text-[#EF4444] transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <p className="mt-2 flex-1 text-xs leading-relaxed text-[#94A3B8] line-clamp-3">
                {project.description || 'No description provided.'}
              </p>

              <div className="mt-5 flex items-center justify-between border-t border-[#263449] pt-3.5 text-xs text-[#94A3B8]">
                <span className="tabular-nums">
                  {project.workflowCount} workflows · {project.apiRequestCount} requests
                </span>
                <button
                  type="button"
                  onClick={() => setActiveProjectId(project.id)}
                  className="inline-flex items-center gap-1 font-medium text-[#8B5CF6] hover:text-[#A78BFA] whitespace-nowrap"
                >
                  Open
                  <ExternalLink className="h-3 w-3" />
                </button>
              </div>
              <p className="mt-1.5 text-[11px] text-[#64748B]">
                Owner: {project.ownerName} · Created {formatDate(project.createdAt)}
              </p>
            </article>
          ))}
        </div>
      )}

      <ProjectFormModal
        open={modalOpen}
        editing={editing}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        onSubmitValues={handleSave}
      />

      <ConfirmModal
        open={deleteTarget !== null}
        title={`Delete "${deleteTarget?.name ?? ''}"?`}
        description="This permanently removes the project and its associated configuration. This action cannot be undone."
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}
