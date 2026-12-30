import React, { useState } from 'react';
import {
  LayoutDashboard,
  FolderKanban,
  Terminal,
  GitBranch,
  Activity,
  Layers,
  Webhook,
  FileCode2,
  Settings,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
} from 'lucide-react';
import type { AppRoute } from '@/src/types';
import { useApp } from '@/src/context/AppContext';
import { cn, getInitials } from '@/src/lib/utils';

interface NavEntry {
  route: AppRoute;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  phase?: string;
}

const NAV_GROUPS: Array<{ title: string; items: NavEntry[] }> = [
  {
    title: 'Workspace',
    items: [
      { route: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { route: 'projects', label: 'Projects', icon: FolderKanban },
    ],
  },
  {
    title: 'Integration Studio',
    items: [
      { route: 'api-playground', label: 'API Playground', icon: Terminal, phase: 'P2' },
      { route: 'workflows', label: 'Workflows', icon: GitBranch, phase: 'P3' },
      { route: 'executions', label: 'Executions', icon: Activity, phase: 'P4' },
    ],
  },
  {
    title: 'Platform',
    items: [
      { route: 'environments', label: 'Environments', icon: Layers, phase: 'P5' },
      { route: 'mock-apis', label: 'Mock APIs', icon: Webhook, phase: 'P5' },
      { route: 'openapi', label: 'OpenAPI Import', icon: FileCode2, phase: 'P5' },
      { route: 'settings', label: 'Settings', icon: Settings },
    ],
  },
];

const ROUTE_TITLES: Record<AppRoute, string> = {
  landing: 'Home',
  login: 'Sign in',
  register: 'Register',
  'forgot-password': 'Forgot password',
  'reset-password': 'Reset password',
  dashboard: 'Dashboard',
  projects: 'Projects',
  'api-playground': 'API Playground',
  workflows: 'Workflow Builder',
  executions: 'Execution Monitor',
  environments: 'Environment Manager',
  'mock-apis': 'Mock API Server',
  openapi: 'OpenAPI Integration',
  settings: 'Settings',
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const { route, navigate, user, mode, logout } = useApp();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (target: AppRoute) => {
    navigate(target);
    setMobileOpen(false);
  };

  const renderSidebarContent = (isCompact: boolean) => (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-[#263449] px-4">
        <button
          type="button"
          onClick={() => handleNav('dashboard')}
          className="font-display text-lg font-bold tracking-tight text-[#F8FAFC] whitespace-nowrap truncate"
        >
          {isCompact ? 'DM' : 'DevMesh'}
        </button>
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          aria-label={isCompact ? 'Expand sidebar' : 'Collapse sidebar'}
          className="hidden lg:inline-flex items-center justify-center rounded-md p-1.5 text-[#94A3B8] hover:bg-[#1D2940] hover:text-[#F8FAFC] transition-colors"
        >
          {isCompact ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation menu"
          className="lg:hidden inline-flex items-center justify-center rounded-md p-1.5 text-[#94A3B8] hover:bg-[#1D2940] hover:text-[#F8FAFC]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {NAV_GROUPS.map((group) => (
          <div key={group.title}>
            {!isCompact && (
              <p className="px-2.5 pb-2 text-[11px] font-medium text-[#64748B]">{group.title}</p>
            )}
            <ul className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = route === item.route;
                return (
                  <li key={item.route}>
                    <button
                      type="button"
                      onClick={() => handleNav(item.route)}
                      title={isCompact ? item.label : undefined}
                      className={cn(
                        'w-full flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors whitespace-nowrap',
                        active
                          ? 'bg-[#8B5CF6]/15 text-[#F8FAFC]'
                          : 'text-[#94A3B8] hover:bg-[#161F32] hover:text-[#F8FAFC]'
                      )}
                    >
                      <Icon className={cn('h-4 w-4 shrink-0', active && 'text-[#8B5CF6]')} />
                      {!isCompact && (
                        <>
                          <span className="truncate flex-1 text-left">{item.label}</span>
                          {item.phase && (
                            <span className="font-mono text-[10px] text-[#64748B]">{item.phase}</span>
                          )}
                        </>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-[#263449] p-3">
        <div className={cn('flex items-center gap-3 px-2 py-2', isCompact && 'justify-center px-0')}>
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1D2940] text-xs font-semibold text-[#F8FAFC]">
            {getInitials(user?.fullName ?? 'Dev')}
          </div>
          {!isCompact && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-[#F8FAFC]">{user?.fullName}</p>
              <p className="truncate text-[11px] text-[#94A3B8]">{user?.email}</p>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={() => void logout()}
          className={cn(
            'mt-1 w-full flex items-center gap-3 rounded-lg px-2.5 py-2 text-xs font-medium text-[#94A3B8] hover:bg-[#161F32] hover:text-[#F8FAFC] transition-colors',
            isCompact && 'justify-center px-0'
          )}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!isCompact && <span>Sign out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0B1020] text-[#F8FAFC] flex">
      {/* Desktop sidebar */}
      <aside
        className={cn(
          'hidden lg:block shrink-0 border-r border-[#263449] bg-[#111827] transition-[width] duration-200',
          collapsed ? 'w-[72px]' : 'w-[248px]'
        )}
      >
        <div className="sticky top-0 h-screen">{renderSidebarContent(collapsed)}</div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/70" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 w-[260px] max-w-[85vw] bg-[#111827] border-r border-[#263449]">
            {renderSidebarContent(false)}
          </aside>
        </div>
      )}

      {/* Main viewport */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#263449] bg-[#0B1020]/90 px-4 sm:px-6 backdrop-blur-md">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden rounded-md p-1.5 text-[#94A3B8] hover:bg-[#161F32] hover:text-[#F8FAFC]"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-[#94A3B8] hidden sm:inline">Workspace</span>
              <span className="text-[#64748B] hidden sm:inline">/</span>
              <span className="font-semibold text-[#F8FAFC] truncate">{ROUTE_TITLES[route]}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('settings')}
              className="text-xs font-medium text-[#94A3B8] hover:text-[#F8FAFC] transition-colors whitespace-nowrap"
            >
              {mode === 'live' ? 'Live ASP.NET Core API' : 'Preview Sandbox'}
            </button>
            <button
              type="button"
              onClick={() => navigate('projects')}
              className="rounded-lg bg-[#8B5CF6] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#7C3AED] transition-colors whitespace-nowrap"
            >
              New Project
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-[1400px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
