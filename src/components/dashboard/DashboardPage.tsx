import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import {
  FolderKanban,
  ArrowRight,
  Plus,
  Terminal,
  GitBranch,
  Settings,
} from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import {
  getPreviewMetrics,
  getPreviewRuns,
} from '@/src/lib/storage';
import { formatDuration, formatRelativeTime } from '@/src/lib/utils';
import { BackendModeBanner } from '@/src/components/shared/BackendModeNotice';
import { ExecutionStatusText } from '@/src/components/shared/StatusLabel';
import { EmptyState } from '@/src/components/shared/EmptyState';

export function DashboardPage() {
  const {
    user,
    mode,
    projects,
    projectsLoading,
    navigate,
    setActiveProjectId,
  } = useApp();

  const totalWorkflows = projects.reduce((sum, p) => sum + p.workflowCount, 0);
  const totalRequests = projects.reduce((sum, p) => sum + p.apiRequestCount, 0);

  const runs = mode === 'sandbox' ? getPreviewRuns(projects) : [];
  const metrics = mode === 'sandbox' ? getPreviewMetrics(projects) : [];
  const completedCount = mode === 'sandbox' ? metrics.reduce((s, d) => s + d.completed, 0) : 0;
  const failedCount = mode === 'sandbox' ? metrics.reduce((s, d) => s + d.failed, 0) : 0;
  const apiRequestVolume = mode === 'sandbox' ? metrics.reduce((s, d) => s + d.requests, 0) : totalRequests;

  const stats = [
    { label: 'Total Projects', value: projects.length, detail: mode === 'live' ? 'From SQL Server' : 'Preview workspace' },
    { label: 'Total Workflows', value: totalWorkflows, detail: 'Across active projects' },
    { label: 'Successful Executions', value: completedCount, detail: mode === 'sandbox' ? '7-day preview sample' : 'Available in Phase 4' },
    { label: 'Failed Executions', value: failedCount, detail: mode === 'sandbox' ? '7-day preview sample' : 'Available in Phase 4' },
    { label: 'API Requests', value: apiRequestVolume, detail: mode === 'sandbox' ? '7-day preview sample' : 'Saved definitions' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#F8FAFC]">
            Welcome back, {user?.fullName.split(' ')[0] ?? 'Developer'}
          </h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Overview of your projects, integration workflows, and execution activity.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate('projects')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#263449] bg-[#161F32] px-3.5 py-2 text-xs font-medium text-[#F8FAFC] hover:bg-[#1D2940] transition-colors whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            Manage Projects
          </button>
          <button
            type="button"
            onClick={() => navigate('settings')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#263449] bg-[#161F32] px-3.5 py-2 text-xs font-medium text-[#F8FAFC] hover:bg-[#1D2940] transition-colors whitespace-nowrap"
          >
            <Settings className="h-3.5 w-3.5" />
            Backend Settings
          </button>
        </div>
      </div>

      <BackendModeBanner />

      {/* KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-[#263449] bg-[#161F32] px-5 py-4"
          >
            <p className="text-xs text-[#94A3B8]">{stat.label}</p>
            <p className="mt-2 font-display text-2xl font-bold text-[#F8FAFC] tabular-nums">
              {projectsLoading ? '—' : stat.value.toLocaleString()}
            </p>
            <p className="mt-1 text-[11px] text-[#64748B]">{stat.detail}</p>
          </div>
        ))}
      </div>

      {/* Main grid: Execution Chart + Quick Actions */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 rounded-xl border border-[#263449] bg-[#161F32] p-6">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="font-display text-base font-semibold text-[#F8FAFC]">
                Execution performance
              </h2>
              <p className="mt-0.5 text-xs text-[#94A3B8]">
                {mode === 'sandbox'
                  ? 'Preview sample data · Real execution metrics stream from C# engine in Phase 4.'
                  : 'Connect Execution Engine endpoints (Phase 4) to populate live telemetry.'}
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-[#94A3B8] shrink-0">
              <span className="text-[#22C55E]">Completed</span>
              <span className="text-[#EF4444]">Failed</span>
            </div>
          </div>

          <div className="h-[260px] w-full">
            {mode === 'sandbox' && metrics.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={metrics} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="completedFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22C55E" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#22C55E" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="failedFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#EF4444" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#EF4444" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#263449" vertical={false} />
                  <XAxis dataKey="date" stroke="#64748B" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#64748B" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1D2940',
                      border: '1px solid #263449',
                      borderRadius: '8px',
                      fontSize: '12px',
                      color: '#F8FAFC',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="completed"
                    name="Completed"
                    stroke="#22C55E"
                    strokeWidth={2}
                    fill="url(#completedFill)"
                  />
                  <Area
                    type="monotone"
                    dataKey="failed"
                    name="Failed"
                    stroke="#EF4444"
                    strokeWidth={2}
                    fill="url(#failedFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-[#263449] text-sm text-[#94A3B8]">
                No execution runs recorded yet.
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 rounded-xl border border-[#263449] bg-[#161F32] p-6 flex flex-col">
          <h2 className="font-display text-base font-semibold text-[#F8FAFC]">Quick actions</h2>
          <p className="mt-1 text-xs text-[#94A3B8]">Jump directly to core studio modules.</p>

          <div className="mt-5 space-y-2.5 flex-1">
            {[
              {
                label: 'Open Projects',
                desc: 'Create, edit, or inspect integration workspaces',
                icon: FolderKanban,
                target: 'projects' as const,
              },
              {
                label: 'API Playground',
                desc: 'Phase 2 · Test REST requests via backend proxy',
                icon: Terminal,
                target: 'api-playground' as const,
              },
              {
                label: 'Workflow Builder',
                desc: 'Phase 3 · Visual React Flow node editor',
                icon: GitBranch,
                target: 'workflows' as const,
              },
              {
                label: 'Backend Connection',
                desc: 'Test /api/health on your local .NET 10 server',
                icon: Settings,
                target: 'settings' as const,
              },
            ].map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.label}
                  type="button"
                  onClick={() => navigate(action.target)}
                  className="w-full flex items-center justify-between gap-3 rounded-lg border border-[#263449] bg-[#111827] px-4 py-3 text-left hover:bg-[#1D2940] transition-colors"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <Icon className="h-4 w-4 text-[#8B5CF6] mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#F8FAFC] truncate">{action.label}</p>
                      <p className="text-xs text-[#94A3B8] truncate">{action.desc}</p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#64748B] shrink-0" />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Projects & Recent Workflow Activity */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6 rounded-xl border border-[#263449] bg-[#161F32] p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-semibold text-[#F8FAFC]">Recent projects</h2>
            <button
              type="button"
              onClick={() => navigate('projects')}
              className="text-xs font-medium text-[#8B5CF6] hover:text-[#A78BFA]"
            >
              View all
            </button>
          </div>

          {projects.length === 0 ? (
            <EmptyState
              icon={FolderKanban}
              title="No projects yet"
              description="Create your first project to organize workflows, API requests, and environment variables."
              actionLabel="Create Project"
              onAction={() => navigate('projects')}
            />
          ) : (
            <div className="divide-y divide-[#263449]">
              {projects.slice(0, 4).map((project) => (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => {
                    setActiveProjectId(project.id);
                    navigate('projects');
                  }}
                  className="w-full flex items-center justify-between gap-4 py-3.5 text-left hover:bg-[#1D2940]/50 px-2 -mx-2 rounded-lg transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#F8FAFC] truncate">{project.name}</p>
                    <p className="mt-0.5 text-xs text-[#94A3B8] truncate">
                      {project.workflowCount} workflows · {project.apiRequestCount} requests · Updated{' '}
                      {formatRelativeTime(project.updatedAt)}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#64748B] shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 rounded-xl border border-[#263449] bg-[#161F32] p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-semibold text-[#F8FAFC]">
              Recent workflow activity
            </h2>
            <button
              type="button"
              onClick={() => navigate('executions')}
              className="text-xs font-medium text-[#8B5CF6] hover:text-[#A78BFA]"
            >
              Execution monitor
            </button>
          </div>

          {runs.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[#263449] bg-[#111827]/60 px-5 py-10 text-center text-xs text-[#94A3B8]">
              No workflow runs yet. Execution tracking activates in Phase 4 with the C# execution engine.
            </div>
          ) : (
            <div className="divide-y divide-[#263449]">
              {runs.map((run) => (
                <div key={run.id} className="flex items-start justify-between gap-4 py-3.5">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#F8FAFC] truncate">{run.workflowName}</p>
                    <p className="mt-0.5 text-xs text-[#94A3B8] truncate">
                      {run.projectName} · {formatRelativeTime(run.startedAt)} · Preview sample
                    </p>
                    {run.errorMessage && (
                      <p className="mt-1 text-xs text-[#EF4444] truncate">{run.errorMessage}</p>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <ExecutionStatusText status={run.status} />
                    <p className="mt-0.5 font-mono text-[11px] text-[#94A3B8] tabular-nums">
                      {formatDuration(run.durationMs)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
