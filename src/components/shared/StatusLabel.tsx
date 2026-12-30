import React from 'react';
import { CheckCircle2, XCircle, Clock, Loader2, Ban } from 'lucide-react';
import type { ExecutionStatus, HttpMethod, WorkflowStatus } from '@/src/types';
import { cn } from '@/src/lib/utils';

export function ExecutionStatusText({ status }: { status: ExecutionStatus }) {
  const meta = {
    Completed: { icon: CheckCircle2, color: 'text-[#22C55E]', label: 'Completed' },
    Failed: { icon: XCircle, color: 'text-[#EF4444]', label: 'Failed' },
    Running: { icon: Loader2, color: 'text-[#8B5CF6]', label: 'Running' },
    Pending: { icon: Clock, color: 'text-[#F59E0B]', label: 'Pending' },
    Cancelled: { icon: Ban, color: 'text-[#94A3B8]', label: 'Cancelled' },
  }[status];
  const Icon = meta.icon;

  return (
    <span className={cn('inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap', meta.color)}>
      <Icon className={cn('h-3.5 w-3.5 shrink-0', status === 'Running' && 'animate-spin')} />
      <span>{meta.label}</span>
    </span>
  );
}

export function WorkflowStatusText({ status }: { status: WorkflowStatus }) {
  const color =
    status === 'Active'
      ? 'text-[#22C55E]'
      : status === 'Draft'
        ? 'text-[#F59E0B]'
        : 'text-[#94A3B8]';

  return <span className={cn('text-xs font-medium whitespace-nowrap', color)}>{status}</span>;
}

export function HttpMethodText({ method }: { method: HttpMethod }) {
  const color =
    method === 'GET'
      ? 'text-[#22C55E]'
      : method === 'POST'
        ? 'text-[#8B5CF6]'
        : method === 'PUT' || method === 'PATCH'
          ? 'text-[#F59E0B]'
          : 'text-[#EF4444]';

  return (
    <span className={cn('font-mono text-xs font-semibold tabular-nums whitespace-nowrap', color)}>
      {method}
    </span>
  );
}
