import React, { useState } from 'react';
import { Server, CheckCircle2, XCircle, Loader2, Shield } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { checkBackendHealth } from '@/src/services/api-client';
import type { BackendMode, HealthCheckResult } from '@/src/types';
import { cn, formatDate } from '@/src/lib/utils';

export function SettingsPage() {
  const { user, mode, apiBaseUrl, updateBackendSettings } = useApp();
  const [selectedMode, setSelectedMode] = useState<BackendMode>(mode);
  const [urlDraft, setUrlDraft] = useState<string>(apiBaseUrl || 'https://localhost:7142');
  const [checking, setChecking] = useState(false);
  const [health, setHealth] = useState<HealthCheckResult | null>(null);

  const handleTest = async () => {
    setChecking(true);
    setHealth(null);
    const res = await checkBackendHealth(urlDraft);
    setHealth(res);
    setChecking(false);
  };

  const handleSave = () => {
    updateBackendSettings(selectedMode, urlDraft);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#F8FAFC]">Settings</h1>
        <p className="mt-1 text-sm text-[#94A3B8]">
          Configure your connection to the C# ASP.NET Core (.NET 10) backend and inspect your account profile.
        </p>
      </div>

      {/* Backend connection card */}
      <section className="rounded-xl border border-[#263449] bg-[#161F32] p-6 space-y-5">
        <div className="flex items-start gap-3">
          <Server className="h-5 w-5 text-[#8B5CF6] mt-0.5 shrink-0" />
          <div>
            <h2 className="font-display text-base font-semibold text-[#F8FAFC]">
              Backend connection mode
            </h2>
            <p className="mt-1 text-xs text-[#94A3B8] leading-relaxed">
              The complete .NET 10 backend solution lives in <span className="font-mono text-[#F8FAFC]">/backend/DevMesh.sln</span>. Switch between browser-local preview sandbox and your running ASP.NET Core server.
            </p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          {(
            [
              {
                id: 'sandbox' as const,
                title: 'Local Preview Sandbox',
                desc: 'Browser localStorage persistence for testing Phase 1 UI without running SQL Server.',
              },
              {
                id: 'live' as const,
                title: 'Live ASP.NET Core API',
                desc: 'Connects directly to /api/auth and /api/projects backed by EF Core and SQL Server.',
              },
            ] as const
          ).map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setSelectedMode(option.id)}
              className={cn(
                'rounded-lg border p-4 text-left transition-colors',
                selectedMode === option.id
                  ? 'border-[#8B5CF6] bg-[#8B5CF6]/10'
                  : 'border-[#263449] bg-[#111827] hover:bg-[#1D2940]'
              )}
            >
              <p className="text-sm font-medium text-[#F8FAFC]">{option.title}</p>
              <p className="mt-1 text-xs text-[#94A3B8] leading-snug">{option.desc}</p>
            </button>
          ))}
        </div>

        <div>
          <label htmlFor="api-base-url" className="block text-xs font-medium text-[#F8FAFC]">
            DevMesh.API base URL
          </label>
          <div className="mt-1.5 flex flex-col sm:flex-row gap-2.5">
            <input
              id="api-base-url"
              type="url"
              value={urlDraft}
              onChange={(e) => setUrlDraft(e.target.value)}
              placeholder="https://localhost:7142"
              className="flex-1 rounded-lg border border-[#263449] bg-[#0B1020] px-3.5 py-2.5 font-mono text-sm text-[#F8FAFC] placeholder-[#64748B] focus:border-[#8B5CF6] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => void handleTest()}
              disabled={checking}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#263449] bg-[#111827] px-4 py-2.5 text-xs font-medium text-[#F8FAFC] hover:bg-[#1D2940] transition-colors disabled:opacity-60 whitespace-nowrap"
            >
              {checking && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Test /api/health
            </button>
          </div>
        </div>

        {health && (
          <div
            className={cn(
              'flex items-start gap-2.5 rounded-lg border px-4 py-3 text-xs',
              health.reachable
                ? 'border-[#22C55E]/40 bg-[#22C55E]/10 text-[#BBF7D0]'
                : 'border-[#EF4444]/40 bg-[#EF4444]/10 text-[#FCA5A5]'
            )}
          >
            {health.reachable ? (
              <CheckCircle2 className="h-4 w-4 text-[#22C55E] shrink-0 mt-0.5" />
            ) : (
              <XCircle className="h-4 w-4 text-[#EF4444] shrink-0 mt-0.5" />
            )}
            <div>
              {health.reachable ? (
                <p>
                  Connected to <span className="font-mono font-medium">{health.service}</span> (
                  {health.version}) · {health.status} · {health.latencyMs} ms
                </p>
              ) : (
                <p>
                  {health.status}: {health.error}
                </p>
              )}
            </div>
          </div>
        )}

        <div className="flex justify-end pt-2 border-t border-[#263449]">
          <button
            type="button"
            onClick={handleSave}
            className="rounded-lg bg-[#8B5CF6] px-5 py-2 text-sm font-semibold text-white hover:bg-[#7C3AED] transition-colors"
          >
            Save connection settings
          </button>
        </div>
      </section>

      {/* Account profile */}
      <section className="rounded-xl border border-[#263449] bg-[#161F32] p-6">
        <div className="flex items-start gap-3">
          <Shield className="h-5 w-5 text-[#22C55E] mt-0.5 shrink-0" />
          <div className="flex-1 min-w-0">
            <h2 className="font-display text-base font-semibold text-[#F8FAFC]">Account profile</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2 text-sm">
              <div>
                <dt className="text-xs text-[#94A3B8]">Full name</dt>
                <dd className="mt-0.5 font-medium text-[#F8FAFC]">{user?.fullName}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#94A3B8]">Email address</dt>
                <dd className="mt-0.5 font-medium text-[#F8FAFC] truncate">{user?.email}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#94A3B8]">Role</dt>
                <dd className="mt-0.5 font-medium text-[#F8FAFC]">{user?.role}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#94A3B8]">Member since</dt>
                <dd className="mt-0.5 font-medium text-[#F8FAFC]">
                  {user ? formatDate(user.createdAt) : '—'}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>
    </div>
  );
}
