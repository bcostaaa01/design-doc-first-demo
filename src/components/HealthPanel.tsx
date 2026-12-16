"use client";

import { useState } from "react";
import { CheckCircle2, AlertTriangle, RefreshCw, Copy, Check, Terminal } from "lucide-react";
import type { HealthResponse } from "@/lib/types";

interface Props {
  health: HealthResponse | null;
  loading: boolean;
  onRefresh: () => Promise<void>;
}

export function HealthPanel({ health, loading, onRefresh }: Props) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  async function copy(id: string, cmd: string) {
    await navigator.clipboard.writeText(cmd);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
            Live Local Machine Probe
          </p>
          <div className="mt-1 flex items-baseline gap-3">
            <span className="text-3xl font-semibold text-white">
              {health ? `${health.summary.passed}/${health.summary.total}` : "—"}
            </span>
            <span className="text-sm text-zinc-400">
              {health ? `${health.summary.percent}% ready` : "Loading checks..."}
            </span>
          </div>
          {health && (
            <p className="mt-1 text-xs text-zinc-500">
              Last probed: {new Date(health.checkedAt).toLocaleTimeString()}
            </p>
          )}
        </div>

        <button
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-800 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Re-scan Local System
        </button>
      </div>

      {health && (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
              <div className="text-xs text-zinc-400">Configured Agents</div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {health.configuredAgents.length ? (
                  health.configuredAgents.map((a) => (
                    <span
                      key={a}
                      className="rounded bg-indigo-500/15 px-2 py-0.5 font-mono text-xs text-indigo-300"
                    >
                      @{a}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-zinc-500">None yet</span>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
              <div className="text-xs text-zinc-400">Registered MCP Servers</div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {health.mcpServers.length ? (
                  health.mcpServers.map((m) => (
                    <span
                      key={m}
                      className="rounded bg-cyan-500/15 px-2 py-0.5 font-mono text-xs text-cyan-300"
                    >
                      {m}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-zinc-500">None</span>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
              <div className="text-xs text-zinc-400">Global Slash Commands</div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {health.commands.length ? (
                  health.commands.map((c) => (
                    <span
                      key={c}
                      className="rounded bg-fuchsia-500/15 px-2 py-0.5 font-mono text-xs text-fuchsia-300"
                    >
                      {c}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-zinc-500">None</span>
                )}
              </div>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {health.checks.map((c) => (
              <div
                key={c.id}
                className={`rounded-xl border p-4 ${
                  c.ok
                    ? "border-emerald-500/25 bg-emerald-500/5"
                    : "border-amber-500/30 bg-amber-500/5"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {c.ok ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
                    )}
                    <span className="text-sm font-medium text-white">{c.label}</span>
                  </div>
                  <span className="rounded bg-zinc-900 px-2 py-0.5 text-[10px] uppercase tracking-wider text-zinc-400">
                    {c.category}
                  </span>
                </div>
                <p className="mt-2 text-xs text-zinc-300">{c.detail}</p>
                {!c.ok && c.fixCommand && (
                  <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-1.5">
                    <div className="flex min-w-0 items-center gap-1.5 overflow-x-auto font-mono text-[11px] text-amber-200">
                      <Terminal className="h-3 w-3 shrink-0 text-zinc-500" />
                      <code className="whitespace-nowrap">{c.fixCommand}</code>
                    </div>
                    <button
                      onClick={() => copy(c.id, c.fixCommand!)}
                      className="shrink-0 rounded p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                    >
                      {copiedId === c.id ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
