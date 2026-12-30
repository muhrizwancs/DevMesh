import React from 'react';
import { ArrowRight, Server } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';

export function BackendModeBanner() {
  const { mode, apiBaseUrl, navigate } = useApp();

  if (mode === 'live') {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#263449] bg-[#111827] px-4 py-2.5 text-xs text-[#94A3B8]">
        <div className="flex items-center gap-2 min-w-0">
          <Server className="h-3.5 w-3.5 text-[#22C55E] shrink-0" />
          <span className="text-[#F8FAFC] font-medium">Live ASP.NET Core Mode</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono truncate">{apiBaseUrl || 'No URL set'}</span>
        </div>
        <button
          type="button"
          onClick={() => navigate('settings')}
          className="inline-flex items-center gap-1 font-medium text-[#8B5CF6] hover:text-[#A78BFA] transition-colors whitespace-nowrap shrink-0"
        >
          Connection settings
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#263449] bg-[#111827] px-4 py-2.5 text-xs text-[#94A3B8]">
      <div className="flex items-center gap-2 min-w-0">
        <Server className="h-3.5 w-3.5 text-[#F59E0B] shrink-0" />
        <span className="text-[#F8FAFC] font-medium">Local Preview Sandbox</span>
        <span aria-hidden="true">·</span>
        <span>Data is stored in browser localStorage. Connect your local .NET 10 backend when ready.</span>
      </div>
      <button
        type="button"
        onClick={() => navigate('settings')}
        className="inline-flex items-center gap-1 font-medium text-[#8B5CF6] hover:text-[#A78BFA] transition-colors whitespace-nowrap shrink-0"
      >
        Connect C# API
        <ArrowRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
