import React from 'react';
import { ArrowRight, CheckCircle2, Layers } from 'lucide-react';
import type { AppRoute } from '@/src/types';
import { useApp } from '@/src/context/AppContext';

interface ModuleSpec {
  phase: string;
  title: string;
  description: string;
  endpoints: string[];
  entities: string[];
  deliverables: string[];
}

const SPECS: Partial<Record<AppRoute, ModuleSpec>> = {
  'api-playground': {
    phase: 'Phase 2',
    title: 'API Playground',
    description:
      'Build and execute GET, POST, PUT, PATCH, and DELETE requests with Monaco JSON editing, Bearer/Basic/API Key auth, response formatting, and saved request persistence in SQL Server.',
    endpoints: [
      'POST /api/api-requests/send',
      'GET /api/api-requests',
      'POST /api/api-requests',
      'PUT /api/api-requests/{id}',
      'DELETE /api/api-requests/{id}',
    ],
    entities: ['ApiRequest', 'Environment', 'EnvironmentVariable'],
    deliverables: [
      'Backend proxy controller with strict SSRF IP/CIDR filtering',
      'Request size caps, timeout cancellation, and safe redirect policy',
      'Monaco Editor JSON request body and pretty/raw response viewer',
    ],
  },
  workflows: {
    phase: 'Phase 3',
    title: 'Visual Workflow Builder',
    description:
      'Compose node-based integration pipelines using React Flow with Trigger, HTTP Request, Condition, Data Transformation, Delay, and Logger nodes persisted to SQL Server.',
    endpoints: [
      'GET /api/workflows',
      'POST /api/workflows',
      'GET /api/workflows/{id}',
      'PUT /api/workflows/{id}',
      'POST /api/workflows/{id}/validate',
    ],
    entities: ['Workflow', 'WorkflowNode', 'WorkflowConnection'],
    deliverables: [
      'Left node library, React Flow canvas, right inspector, bottom log drawer',
      'Graph validation detecting cycles, orphans, and invalid node config',
      'Full persistence of node positions, configs, and edge handles',
    ],
  },
  executions: {
    phase: 'Phase 4',
    title: 'Execution Engine & Monitor',
    description:
      'Run validated workflows asynchronously through the modular C# DevMesh.Execution engine with per-node input/output inspection, retries, cancellation, and real-time SignalR updates.',
    endpoints: [
      'POST /api/workflows/{id}/runs',
      'GET /api/runs',
      'GET /api/runs/{id}',
      'GET /api/runs/{id}/logs',
      'POST /api/runs/{id}/cancel',
    ],
    entities: ['WorkflowRun', 'NodeExecution', 'ExecutionLog'],
    deliverables: [
      'Modular INodeHandler implementations (HTTP, Condition, Transform, Delay, Logger)',
      'Safe predefined condition evaluator (no arbitrary code execution)',
      'Real-time SignalR execution progress hub and filterable run history',
    ],
  },
  environments: {
    phase: 'Phase 5',
    title: 'Environment Manager',
    description:
      'Manage Development, Staging, and Production variables per project. Secrets are encrypted at rest via AES-256-GCM and always returned masked to the browser.',
    endpoints: [
      'GET /api/environments',
      'POST /api/environments',
      'PUT /api/environments/{id}',
      'DELETE /api/environments/{id}',
    ],
    entities: ['Environment', 'EnvironmentVariable'],
    deliverables: [
      'Active environment switcher with {{VARIABLE}} interpolation',
      'AesGcmSecretProtector integration (already scaffolded in Infrastructure)',
      'Masked secret UI preventing post-save plaintext retrieval',
    ],
  },
  'mock-apis': {
    phase: 'Phase 5',
    title: 'Mock API Server',
    description:
      'Create safe, controlled mock HTTP endpoints per project with configurable status codes, response headers, JSON bodies, and active toggles.',
    endpoints: [
      'GET /api/mock-endpoints',
      'POST /api/mock-endpoints',
      'PUT /api/mock-endpoints/{id}',
      'DELETE /api/mock-endpoints/{id}',
    ],
    entities: ['MockEndpoint'],
    deliverables: [
      'Controlled route prefix /api/mock/{projectId}/{route}',
      'JSON body validation and toggleable active state',
      'One-click test action wired into API Playground',
    ],
  },
  openapi: {
    phase: 'Phase 5',
    title: 'OpenAPI Integration',
    description:
      'Import validated OpenAPI JSON documents with size limits, inspect endpoints and schemas, and promote operations directly into saved API Playground requests.',
    endpoints: ['POST /api/openapi/import', 'GET /api/openapi/{id}'],
    entities: ['ApiRequest'],
    deliverables: [
      'Strict OpenAPI schema validation and document size cap',
      'Endpoint explorer showing HTTP methods, descriptions, and schemas',
      'Direct handoff to API Playground request builder',
    ],
  },
};

export function PhaseRoadmapPanel({ route }: { route: AppRoute }) {
  const { navigate } = useApp();
  const spec = SPECS[route];

  if (!spec) return null;

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="rounded-xl border border-[#263449] bg-[#161F32] p-7">
        <div className="flex items-center gap-2 text-xs text-[#8B5CF6] font-medium">
          <Layers className="h-4 w-4" />
          <span>{spec.phase} · Scheduled Module</span>
        </div>
        <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-[#F8FAFC]">
          {spec.title}
        </h1>
        <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#94A3B8]">
          {spec.description}
        </p>

        <div className="mt-6 grid gap-6 md:grid-cols-2 border-t border-[#263449] pt-6">
          <div>
            <h2 className="text-xs font-semibold text-[#F8FAFC]">Planned REST endpoints</h2>
            <ul className="mt-3 space-y-2">
              {spec.endpoints.map((ep) => (
                <li key={ep} className="font-mono text-xs text-[#94A3B8]">
                  {ep}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold text-[#F8FAFC]">
              Database entities (already modeled in EF Core)
            </h2>
            <ul className="mt-3 space-y-2">
              {spec.entities.map((entity) => (
                <li key={entity} className="flex items-center gap-2 text-xs text-[#F8FAFC]">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#22C55E] shrink-0" />
                  <span className="font-mono">{entity}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-6 border-t border-[#263449] pt-6">
          <h2 className="text-xs font-semibold text-[#F8FAFC]">Implementation checklist</h2>
          <ul className="mt-3 space-y-2 text-sm text-[#94A3B8]">
            {spec.deliverables.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#8B5CF6] shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('projects')}
            className="inline-flex items-center gap-2 rounded-lg bg-[#8B5CF6] px-4 py-2 text-sm font-semibold text-white hover:bg-[#7C3AED] transition-colors"
          >
            Back to Projects
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => navigate('dashboard')}
            className="rounded-lg border border-[#263449] px-4 py-2 text-sm font-medium text-[#F8FAFC] hover:bg-[#1D2940] transition-colors"
          >
            Open Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
