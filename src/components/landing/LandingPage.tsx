import React from 'react';
import {
  ArrowRight,
  GitBranch,
  Terminal,
  Activity,
  ShieldCheck,
  Layers,
  Webhook,
  FileCode2,
} from 'lucide-react';
import { useApp } from '@/src/context/AppContext';

const HERO_IMAGE = '/src/assets/images/hero_devmesh_studio_1798653056399.jpg';
const WORKFLOW_IMAGE = '/src/assets/images/workflow_architecture_visual_1798653057302.jpg';

const SAMPLE_REQUEST = `{
  "customerId": "cus_90421",
  "plan": "enterprise_annual",
  "billingCycle": "yearly",
  "notifyWebhook": true
}`;

const SAMPLE_RESPONSE = `{
  "status": "provisioned",
  "workspaceId": "ws_7c41f8",
  "environment": "staging",
  "durationMs": 148
}`;

const STACK_LAYERS = [
  { layer: 'Frontend Studio', tech: 'React · TypeScript · Tailwind CSS · React Flow · Monaco Editor · Recharts · Zod' },
  { layer: 'Backend API', tech: 'C# · ASP.NET Core Web API · .NET 10 LTS · FluentValidation · Serilog · Swagger / OpenAPI' },
  { layer: 'Persistence & Security', tech: 'Entity Framework Core · SQL Server · JWT · PBKDF2-SHA512 · AES-256-GCM' },
  { layer: 'Execution & Real-Time', tech: 'Modular C# Workflow Engine · SignalR · Hangfire · xUnit Integration Tests' },
];

export function LandingPage() {
  const { navigate, session } = useApp();

  const handlePrimary = () => navigate(session ? 'dashboard' : 'register');

  return (
    <div className="min-h-screen bg-[#0B1020] text-[#F8FAFC]">
      {/* 1. Navigation Bar — strict 3-zone contract */}
      <header className="sticky top-0 z-40 border-b border-[#263449]/80 bg-[#0B1020]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="font-display text-lg font-bold tracking-tight text-[#F8FAFC] whitespace-nowrap shrink-0"
          >
            DevMesh
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#94A3B8]">
            <a href="#features" className="hover:text-[#F8FAFC] transition-colors whitespace-nowrap shrink-0">
              Features
            </a>
            <a href="#workflows" className="hover:text-[#F8FAFC] transition-colors whitespace-nowrap shrink-0">
              Workflows
            </a>
            <a href="#api-studio" className="hover:text-[#F8FAFC] transition-colors whitespace-nowrap shrink-0">
              API Studio
            </a>
            <a href="#architecture" className="hover:text-[#F8FAFC] transition-colors whitespace-nowrap shrink-0">
              Architecture
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handlePrimary}
              className="rounded-lg bg-[#8B5CF6] px-4 py-2 text-sm font-medium text-white hover:bg-[#7C3AED] transition-colors whitespace-nowrap shrink-0"
            >
              {session ? 'Open Studio' : 'Get Started'}
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* 2. Hero Section */}
        <section className="mx-auto max-w-6xl px-6 pt-16 pb-20 lg:pt-24 lg:pb-24">
          <div className="grid gap-12 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium text-[#94A3B8] tracking-wide">
                Developer Integration Studio · Connect APIs. Build Workflows. Understand Everything.
              </p>
              <h1 className="mt-5 font-display text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.08] tracking-tight text-[#F8FAFC] max-w-2xl">
                Your APIs. Your Workflows. One Developer Workspace.
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-[#94A3B8]">
                Build, connect, execute, and debug API integrations from one powerful developer platform backed by a Clean Architecture ASP.NET Core and SQL Server engine.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={handlePrimary}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#8B5CF6] px-6 py-3 text-sm font-semibold text-white hover:bg-[#7C3AED] transition-colors whitespace-nowrap shrink-0"
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </button>
                <a
                  href="#overview"
                  className="rounded-lg border border-[#263449] bg-[#111827] px-6 py-3 text-sm font-medium text-[#F8FAFC] hover:bg-[#161F32] transition-colors whitespace-nowrap shrink-0"
                >
                  Explore Platform
                </a>
                {!session && (
                  <button
                    type="button"
                    onClick={() => navigate('login')}
                    className="text-sm font-medium text-[#94A3B8] hover:text-[#F8FAFC] transition-colors whitespace-nowrap px-2 py-2"
                  >
                    Sign in
                  </button>
                )}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[280px] overflow-hidden rounded-2xl border border-[#263449] bg-[#111827]">
                <img
                  src={HERO_IMAGE}
                  alt="Abstract visualization of interconnected API nodes and optical data pathways"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1020]/75 via-transparent to-transparent" />
                <div className="absolute right-5 bottom-5 left-5 flex items-center justify-between text-xs text-[#94A3B8]">
                  <span className="font-medium text-[#F8FAFC]">Unified API &amp; Workflow Runtime</span>
                  <span className="font-mono tabular-nums">.NET 10 · SQL Server</span>
                </div>
              </div>
            </div>
          </div>

          {/* 3. Product Overview Strip */}
          <div id="overview" className="mt-16 grid grid-cols-2 lg:grid-cols-4 gap-px overflow-hidden rounded-xl border border-[#263449] bg-[#263449]">
            {[
              { label: 'Architecture', value: 'Clean Monolith', detail: '7 modular .NET projects' },
              { label: 'Workflow Nodes', value: '6 Core Types', detail: 'HTTP, Trigger, Condition, Transform, Delay, Log' },
              { label: 'Environments', value: '3 Default Scopes', detail: 'Development, Staging, Production' },
              { label: 'Data Security', value: 'AES-256-GCM', detail: 'Secrets encrypted at rest' },
            ].map((item) => (
              <div key={item.label} className="bg-[#111827] px-5 py-5">
                <p className="text-xs text-[#94A3B8]">{item.label}</p>
                <p className="mt-1.5 font-display text-lg font-semibold text-[#F8FAFC] tabular-nums">
                  {item.value}
                </p>
                <p className="mt-1 text-xs text-[#94A3B8] leading-snug">{item.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Feature Showcase — Asymmetric Bento */}
        <section id="features" className="border-t border-[#263449]/70 bg-[#111827]/40 py-20">
          <div className="mx-auto max-w-6xl px-6">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[#8B5CF6]">Platform capabilities</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F8FAFC]">
                Everything needed to build, run, and inspect API integrations
              </h2>
            </div>

            <div className="mt-12 grid gap-5 md:grid-cols-3">
              <div className="md:col-span-2 rounded-xl border border-[#263449] bg-[#161F32] p-7">
                <GitBranch className="h-5 w-5 text-[#8B5CF6]" />
                <h3 className="mt-4 font-display text-xl font-semibold text-[#F8FAFC]">
                  01. Visual Workflow Engine
                </h3>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#94A3B8]">
                  Design directed integration graphs on a React Flow canvas and persist node coordinates, configurations, and connections directly in SQL Server. Execution runs safely on a modular C# backend engine with cycle prevention, timeouts, and retry rules.
                </p>
                <div className="mt-6 grid grid-cols-3 gap-4 border-t border-[#263449] pt-5 text-xs text-[#94A3B8]">
                  <div>
                    <p className="font-medium text-[#F8FAFC]">Conditional branching</p>
                    <p className="mt-1">Safe typed operators without arbitrary code execution</p>
                  </div>
                  <div>
                    <p className="font-medium text-[#F8FAFC]">Field mapping</p>
                    <p className="mt-1">Select, rename, and shape JSON payloads between nodes</p>
                  </div>
                  <div>
                    <p className="font-medium text-[#F8FAFC]">Live inspection</p>
                    <p className="mt-1">Per-node inputs, outputs, durations, and error details</p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#263449] bg-[#161F32] p-7">
                <Terminal className="h-5 w-5 text-[#6366F1]" />
                <h3 className="mt-4 font-display text-lg font-semibold text-[#F8FAFC]">
                  02. API Playground
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
                  Compose GET, POST, PUT, PATCH, and DELETE calls with auth headers, query params, and Monaco-ready JSON editing executed through a server-side proxy with SSRF protection.
                </p>
              </div>

              <div className="rounded-xl border border-[#263449] bg-[#161F32] p-7">
                <Activity className="h-5 w-5 text-[#22C55E]" />
                <h3 className="mt-4 font-display text-lg font-semibold text-[#F8FAFC]">
                  03. Execution Monitor
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
                  Filter workflow runs by status, date, or pipeline. Drill into every node execution record and real-time SignalR log stream.
                </p>
              </div>

              <div className="rounded-xl border border-[#263449] bg-[#161F32] p-7">
                <Layers className="h-5 w-5 text-[#F59E0B]" />
                <h3 className="mt-4 font-display text-lg font-semibold text-[#F8FAFC]">
                  04. Environment Manager
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
                  Separate Development, Staging, and Production variables. Secret values are encrypted with AES-256-GCM at rest and always masked in API responses.
                </p>
              </div>

              <div className="rounded-xl border border-[#263449] bg-[#161F32] p-7">
                <Webhook className="h-5 w-5 text-[#8B5CF6]" />
                <h3 className="mt-4 font-display text-lg font-semibold text-[#F8FAFC]">
                  05. Mock API &amp; OpenAPI
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
                  Register controlled mock endpoints for rapid integration testing and import validated OpenAPI JSON specs directly into your saved requests.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Workflow Builder Preview */}
        <section id="workflows" className="mx-auto max-w-6xl px-6 py-20">
          <div className="grid gap-12 lg:grid-cols-12 items-center">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium text-[#8B5CF6]">Workflow builder preview</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F8FAFC]">
                Deterministic pipelines from trigger to structured log
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#94A3B8]">
                Every workflow executes in topological order through dedicated C# node handlers implementing a shared interface, keeping new node types isolated and testable.
              </p>
              <ol className="mt-7 space-y-3 border-t border-[#263449] pt-6 text-sm">
                {[
                  ['Trigger Node', 'Receives webhook or manual execution payload'],
                  ['HTTP Request', 'Calls upstream REST API with encrypted credentials'],
                  ['Condition', 'Branches on equals, greater than, contains, or exists'],
                  ['Transform & Log', 'Maps response fields and persists execution records'],
                ].map(([title, desc], idx) => (
                  <li key={title} className="flex items-baseline gap-3">
                    <span className="font-mono text-xs text-[#8B5CF6] tabular-nums">0{idx + 1}</span>
                    <span className="text-[#F8FAFC] font-medium">{title}</span>
                    <span className="text-[#94A3B8] text-xs hidden sm:inline">· {desc}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-2xl border border-[#263449] bg-[#111827]">
                <img
                  src={WORKFLOW_IMAGE}
                  alt="Isometric rendering of modular data routing blocks connected by violet conduits"
                  referrerPolicy="no-referrer"
                  className="aspect-[16/9] w-full object-cover"
                />
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#263449] px-5 py-3.5 text-xs text-[#94A3B8]">
                  <span>Phase 3–4 Module · React Flow canvas paired with C# execution engine</span>
                  <span className="font-mono text-[#F8FAFC]">6 Node Handlers</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. API Playground Preview */}
        <section id="api-studio" className="border-t border-[#263449]/70 bg-[#111827]/40 py-20">
          <div className="mx-auto max-w-6xl px-6">
            <div className="grid gap-10 lg:grid-cols-12 items-start">
              <div className="lg:col-span-5">
                <p className="text-xs font-medium text-[#8B5CF6]">API Playground preview</p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F8FAFC]">
                  Send, format, and inspect requests safely
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#94A3B8]">
                  Credentials stay on the server. When you run a request through DevMesh.API, strict destination validation blocks private IP ranges and internal metadata endpoints while capping timeouts and payload size.
                </p>
                <div className="mt-6 space-y-2.5 text-sm text-[#94A3B8]">
                  <p className="flex items-center gap-2.5">
                    <ShieldCheck className="h-4 w-4 text-[#22C55E] shrink-0" />
                    <span>SSRF protection and safe redirect validation</span>
                  </p>
                  <p className="flex items-center gap-2.5">
                    <FileCode2 className="h-4 w-4 text-[#8B5CF6] shrink-0" />
                    <span>Saved requests persisted in SQL Server per project</span>
                  </p>
                </div>
              </div>

              <div className="lg:col-span-7 overflow-hidden rounded-xl border border-[#263449] bg-[#0B1020]">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#263449] bg-[#161F32] px-4 py-3 text-xs">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono font-semibold text-[#8B5CF6]">POST</span>
                    <span className="font-mono text-[#F8FAFC] truncate">
                      https://api.example.com/v1/workspaces/provision
                    </span>
                  </div>
                  <span className="font-mono text-[#22C55E] tabular-nums whitespace-nowrap">
                    201 Created · 148 ms · Preview
                  </span>
                </div>
                <div className="grid sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#263449]">
                  <div className="p-4">
                    <p className="text-xs font-medium text-[#94A3B8] mb-2">Request JSON</p>
                    <pre className="font-mono text-xs leading-relaxed text-[#F8FAFC] overflow-x-auto">
                      {SAMPLE_REQUEST}
                    </pre>
                  </div>
                  <div className="p-4">
                    <p className="text-xs font-medium text-[#94A3B8] mb-2">Response JSON</p>
                    <pre className="font-mono text-xs leading-relaxed text-[#22C55E] overflow-x-auto">
                      {SAMPLE_RESPONSE}
                    </pre>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7 & 8. Benefits & Technology Showcase */}
        <section id="architecture" className="mx-auto max-w-6xl px-6 py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#8B5CF6]">Engineering foundation</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F8FAFC]">
              Built on Clean Architecture with clear separation of concerns
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#94A3B8]">
              Frontend and backend live as cleanly decoupled projects. Domain rules never depend on Entity Framework Core or ASP.NET Core, and controllers stay thin.
            </p>
          </div>

          <div className="mt-10 divide-y divide-[#263449] rounded-xl border border-[#263449] bg-[#111827]">
            {STACK_LAYERS.map((row) => (
              <div
                key={row.layer}
                className="grid gap-2 px-6 py-4 sm:grid-cols-12 sm:items-center text-sm"
              >
                <span className="sm:col-span-4 font-medium text-[#F8FAFC]">{row.layer}</span>
                <span className="sm:col-span-8 font-mono text-xs text-[#94A3B8] leading-relaxed">
                  {row.tech}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* 9. Call to Action */}
        <section className="border-t border-[#263449]/70 bg-[#111827]/60 py-20">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-6 md:flex-row md:items-center">
            <div className="max-w-xl">
              <h2 className="font-display text-3xl font-bold tracking-tight text-[#F8FAFC]">
                Start organizing your API integrations today
              </h2>
              <p className="mt-3 text-sm text-[#94A3B8] leading-relaxed">
                Explore the Phase 1 workspace in Local Preview Sandbox right now, or point it directly to your local ASP.NET Core (.NET 10) server.
              </p>
            </div>
            <div className="flex items-center gap-4 shrink-0">
              <button
                type="button"
                onClick={handlePrimary}
                className="inline-flex items-center gap-2 rounded-lg bg-[#8B5CF6] px-6 py-3 text-sm font-semibold text-white hover:bg-[#7C3AED] transition-colors whitespace-nowrap"
              >
                Create Workspace
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* 10. Quiet Footer */}
      <footer className="border-t border-[#263449] bg-[#0B1020] py-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 sm:flex-row sm:items-center sm:justify-between text-xs text-[#94A3B8]">
          <div className="flex items-center gap-3">
            <span className="font-display font-semibold text-[#F8FAFC]">DevMesh</span>
            <span aria-hidden="true">·</span>
            <span>Developer Integration Studio</span>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <a href="#features" className="hover:text-[#F8FAFC] transition-colors">Features</a>
            <a href="#workflows" className="hover:text-[#F8FAFC] transition-colors">Workflows</a>
            <a href="#architecture" className="hover:text-[#F8FAFC] transition-colors">Architecture</a>
            <button
              type="button"
              onClick={() => navigate(session ? 'settings' : 'login')}
              className="hover:text-[#F8FAFC] transition-colors"
            >
              {session ? 'Settings' : 'Sign in'}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
