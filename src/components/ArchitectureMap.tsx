"use client";

import { Cpu, Shield, Terminal, Layers, Workflow } from "lucide-react";

const ROUTING_ROWS = [
  {
    agent: "plan",
    mode: "primary",
    model: "mistral/mistral-large-latest",
    role: "Architecture, specs, multi-file root-cause debugging (read-only)",
    tier: "Heavy",
    color: "text-rose-300 bg-rose-500/10 border-rose-500/30",
  },
  {
    agent: "architect",
    mode: "primary",
    model: "mistral/mistral-medium-latest",
    role: "Escalation builder for gnarly cross-module refactors & tricky bugs",
    tier: "Heavy",
    color: "text-amber-300 bg-amber-500/10 border-amber-500/30",
  },
  {
    agent: "build",
    mode: "primary (default)",
    model: "mistral/codestral-latest",
    role: "Daily coding, edits, tests, Tier-1 CLI Playwright runs",
    tier: "Fast Code",
    color: "text-indigo-300 bg-indigo-500/10 border-indigo-500/30",
  },
  {
    agent: "explore",
    mode: "subagent",
    model: "mistral/mistral-small-latest",
    role: "Fast read-only repo search, grep/glob discovery, file mapping",
    tier: "Cheap",
    color: "text-emerald-300 bg-emerald-500/10 border-emerald-500/30",
  },
  {
    agent: "general",
    mode: "subagent",
    model: "mistral/mistral-small-latest",
    role: "Conventional git commits, PR summaries, boilerplate generation",
    tier: "Cheap",
    color: "text-emerald-300 bg-emerald-500/10 border-emerald-500/30",
  },
  {
    agent: "qa",
    mode: "subagent",
    model: "mistral/mistral-small-latest",
    role: "Tier-2 Playwright MCP visual/DOM inspector (MCP scoped ONLY here)",
    tier: "Scoped MCP",
    color: "text-cyan-300 bg-cyan-500/10 border-cyan-500/30",
  },
  {
    agent: "desktop",
    mode: "subagent",
    model: "mistral/mistral-small-latest",
    role: "Windows Desktop MCP automation (isolated from coding sessions)",
    tier: "Scoped MCP",
    color: "text-cyan-300 bg-cyan-500/10 border-cyan-500/30",
  },
  {
    agent: "compaction / title / summary",
    mode: "hidden",
    model: "mistral/mistral-small-latest",
    role: "Background session titling & automatic context compaction",
    tier: "Ultra-Cheap",
    color: "text-zinc-300 bg-zinc-500/10 border-zinc-600/30",
  },
];

export function ArchitectureMap() {
  return (
    <div className="space-y-6">
      {/* Multi-Model Routing Table */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
        <div className="flex items-center gap-2 text-white">
          <Cpu className="h-5 w-5 text-indigo-400" />
          <h2 className="text-base font-semibold">
            Pillar 1 · Mistral EU Multi-Model Routing (`https://api.mistral.ai/v1`)
          </h2>
        </div>
        <p className="mt-1 text-xs text-zinc-400">
          Expensive models are strictly isolated to planning &amp; hard debugging. Routine edits run
          on Codestral; search, commits, compaction, and MCP subagents run on Mistral Small.
        </p>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-400">
                <th className="py-2 pr-4 font-medium">Agent</th>
                <th className="py-2 pr-4 font-medium">Mode</th>
                <th className="py-2 pr-4 font-medium">Model</th>
                <th className="py-2 pr-4 font-medium">Tier</th>
                <th className="py-2 font-medium">Responsibility</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70">
              {ROUTING_ROWS.map((row) => (
                <tr key={row.agent} className="hover:bg-zinc-800/30">
                  <td className="py-2.5 pr-4 font-mono font-medium text-white">{row.agent}</td>
                  <td className="py-2.5 pr-4 text-zinc-400">{row.mode}</td>
                  <td className="py-2.5 pr-4 font-mono text-indigo-300">{row.model}</td>
                  <td className="py-2.5 pr-4">
                    <span className={`rounded border px-2 py-0.5 text-[10px] font-medium ${row.color}`}>
                      {row.tier}
                    </span>
                  </td>
                  <td className="py-2.5 text-zinc-300">{row.role}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pillars 2-5 Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
          <div className="flex items-center gap-2 text-emerald-300">
            <Shield className="h-4 w-4" />
            <h3 className="text-sm font-semibold">Pillar 2 &amp; 3 · Safety &amp; Permissions</h3>
          </div>
          <ul className="mt-3 space-y-2 text-xs text-zinc-300">
            <li>
              <strong className="text-emerald-400">ALLOW:</strong> `git status/diff/log`, `pnpm`,
              `uv`, `npx playwright test`, `gh` reads, and `oc-open/ports/svc/budget`.
            </li>
            <li>
              <strong className="text-amber-400">ASK:</strong> `rm -rf`, `Remove-Item -Recurse`,
              `git push`, `git reset --hard`, `docker system prune`, `.env*` reads.
            </li>
            <li>
              <strong className="text-rose-400">DENY:</strong> reading `*.pem` / `*id_rsa*` private
              keys and force-pushing to `main` / `master`.
            </li>
          </ul>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
          <div className="flex items-center gap-2 text-cyan-300">
            <Workflow className="h-4 w-4" />
            <h3 className="text-sm font-semibold">Pillar 4 · Two-Tier Playwright Protocol</h3>
          </div>
          <div className="mt-3 space-y-2.5 text-xs text-zinc-300">
            <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-3">
              <div className="font-semibold text-emerald-300">Tier 1 · Native CLI (Default)</div>
              <p className="mt-1 text-zinc-400">
                Run <code className="text-zinc-200">npx playwright test --reporter=line</code> via
                shell in <code className="text-zinc-200">build</code>. Zero MCP schema overhead.
              </p>
            </div>
            <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-3">
              <div className="font-semibold text-cyan-300">Tier 2 · @qa MCP Escalation</div>
              <p className="mt-1 text-zinc-400">
                Invoke <code className="text-zinc-200">@qa</code> only for visual inspection,
                flaky selector debugging, or authoring new specs. Close pages immediately.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
          <div className="flex items-center gap-2 text-amber-300">
            <Terminal className="h-4 w-4" />
            <h3 className="text-sm font-semibold">Pillar 3 · Windows Helper Binaries</h3>
          </div>
          <ul className="mt-3 space-y-1.5 font-mono text-xs text-zinc-300">
            <li>
              <span className="text-amber-300">oc-open</span> &lt;app|url&gt; — Deterministic app/URL launcher
            </li>
            <li>
              <span className="text-amber-300">oc-ports</span> [port] [-Kill] — TCP port &amp; PID manager
            </li>
            <li>
              <span className="text-amber-300">oc-svc</span> status|docker|wsl — Containers &amp; WSL2 control
            </li>
            <li>
              <span className="text-amber-300">oc-budget</span> — Token stats vs €100/mo budget
            </li>
            <li>
              <span className="text-amber-300">oc-workstation</span> — 3-pane Windows Terminal layout
            </li>
          </ul>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
          <div className="flex items-center gap-2 text-fuchsia-300">
            <Layers className="h-4 w-4" />
            <h3 className="text-sm font-semibold">Pillar 5 · Global Commands &amp; Ergonomics</h3>
          </div>
          <ul className="mt-3 space-y-1.5 font-mono text-xs text-zinc-300">
            <li>
              <span className="text-fuchsia-300">/plan-feature</span> — Read-only spec via Mistral Large
            </li>
            <li>
              <span className="text-fuchsia-300">/commit</span> — Conventional commit via Mistral Small
            </li>
            <li>
              <span className="text-fuchsia-300">/e2e</span> — Tier-1 CLI first → Tier-2 @qa fallback
            </li>
            <li>
              <span className="text-fuchsia-300">/review</span> — Diff-only security &amp; bug audit
            </li>
            <li>
              <span className="text-fuchsia-300">/budget</span> — Context &amp; token compaction audit
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
