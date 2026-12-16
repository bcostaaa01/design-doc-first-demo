"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Circle,
  Clock,
  Copy,
  Check,
  Plus,
  Trash2,
  Terminal,
  Activity,
  FileCode2,
  User,
  Bot,
} from "lucide-react";
import type { TodoItem, TodoPriority, TodoStatus } from "@/lib/types";

const PILLAR_LABELS: Record<number, { name: string; badge: string }> = {
  1: { name: "Pillar 1 · Routing & €100 Budget", badge: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30" },
  2: { name: "Pillar 2 · Global AGENTS.md", badge: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30" },
  3: { name: "Pillar 3 · OS Automation & Safety", badge: "bg-amber-500/15 text-amber-300 border-amber-500/30" },
  4: { name: "Pillar 4 · MCP & Playwright", badge: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30" },
  5: { name: "Pillar 5 · Ergonomics & Commands", badge: "bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/30" },
  0: { name: "Verification & Custom", badge: "bg-zinc-500/15 text-zinc-300 border-zinc-500/30" },
};

const PRIORITY_STYLES: Record<TodoPriority, string> = {
  high: "text-rose-300 bg-rose-500/10 border-rose-500/30",
  medium: "text-amber-300 bg-amber-500/10 border-amber-500/30",
  low: "text-zinc-400 bg-zinc-500/10 border-zinc-600/30",
};

interface Props {
  todos: TodoItem[];
  onCycleStatus: (todo: TodoItem) => Promise<void>;
  onAdd: (payload: {
    title: string;
    description: string;
    pillar: TodoItem["pillar"];
    priority: TodoPriority;
    command: string;
  }) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function TodoBoard({ todos, onCycleStatus, onAdd, onDelete }: Props) {
  const [ownerFilter, setOwnerFilter] = useState<"all" | "user" | "agent">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | TodoStatus>("all");
  const [pillarFilter, setPillarFilter] = useState<number | "all">("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [pillar, setPillar] = useState<TodoItem["pillar"]>(0);
  const [priority, setPriority] = useState<TodoPriority>("medium");
  const [command, setCommand] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const filtered = todos.filter((t) => {
    if (ownerFilter !== "all" && t.owner !== ownerFilter) return false;
    if (statusFilter !== "all" && t.status !== statusFilter) return false;
    if (pillarFilter !== "all" && t.pillar !== pillarFilter) return false;
    return true;
  });

  const doneCount = todos.filter((t) => t.status === "done").length;
  const userOpenCount = todos.filter((t) => t.owner === "user" && t.status !== "done").length;
  const pct = todos.length ? Math.round((doneCount / todos.length) * 100) : 0;

  async function handleCopy(id: string, text: string) {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      await onAdd({ title, description, pillar, priority, command });
      setTitle("");
      setDescription("");
      setCommand("");
      setShowAdd(false);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Progress & Pillar Strip */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              Setup Completion
            </p>
            <div className="mt-1 flex items-baseline gap-3">
              <span className="text-3xl font-semibold text-white">{pct}%</span>
              <span className="text-sm text-zinc-400">
                {doneCount} / {todos.length} completed
              </span>
              {userOpenCount > 0 && (
                <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-300">
                  {userOpenCount} action{userOpenCount === 1 ? "" : "s"} for you
                </span>
              )}
            </div>
          </div>

          <button
            onClick={() => setShowAdd((v) => !v)}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-500 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-indigo-400"
          >
            <Plus className="h-4 w-4" />
            Add Todo
          </button>
        </div>

        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-zinc-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-400 transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {[1, 2, 3, 4, 5, 0].map((p) => {
            const group = todos.filter((t) => t.pillar === p);
            const gDone = group.filter((t) => t.status === "done").length;
            const active = pillarFilter === p;
            return (
              <button
                key={p}
                onClick={() => setPillarFilter(active ? "all" : p)}
                className={`rounded-lg border p-2.5 text-left transition ${
                  active
                    ? "border-indigo-400 bg-indigo-500/15"
                    : "border-zinc-800 bg-zinc-950/60 hover:border-zinc-700"
                }`}
              >
                <div className="text-[11px] font-medium text-zinc-400">
                  {p === 0 ? "Verify" : `Pillar ${p}`}
                </div>
                <div className="mt-1 flex items-center justify-between">
                  <span className="text-sm font-semibold text-zinc-100">
                    {gDone}/{group.length}
                  </span>
                  <span
                    className={`h-2 w-2 rounded-full ${
                      group.length > 0 && gDone === group.length
                        ? "bg-emerald-400"
                        : "bg-amber-400"
                    }`}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick Add Form */}
      {showAdd && (
        <form
          onSubmit={handleSubmit}
          className="space-y-3 rounded-xl border border-indigo-500/40 bg-zinc-900/90 p-5"
        >
          <div className="text-sm font-semibold text-white">New Setup / Workstation Todo</div>
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Todo title..."
              className="sm:col-span-2 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none"
              required
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={pillar}
                onChange={(e) => setPillar(Number(e.target.value) as TodoItem["pillar"])}
                className="rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-2 text-sm text-zinc-200"
              >
                <option value={1}>Pillar 1</option>
                <option value={2}>Pillar 2</option>
                <option value={3}>Pillar 3</option>
                <option value={4}>Pillar 4</option>
                <option value={5}>Pillar 5</option>
                <option value={0}>General</option>
              </select>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TodoPriority)}
                className="rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-2 text-sm text-zinc-200"
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Notes or acceptance criteria (optional)"
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none"
          />
          <input
            value={command}
            onChange={(e) => setCommand(e.target.value)}
            placeholder="PowerShell / CLI command (optional)"
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 font-mono text-xs text-emerald-300 placeholder-zinc-500 focus:border-indigo-500 focus:outline-none"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="rounded-lg border border-zinc-700 px-3 py-1.5 text-xs text-zinc-300 hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-indigo-500 px-4 py-1.5 text-xs font-medium text-white hover:bg-indigo-400 disabled:opacity-50"
            >
              {submitting ? "Saving..." : "Save to data/todos.json"}
            </button>
          </div>
        </form>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(["all", "user", "agent"] as const).map((o) => (
            <button
              key={o}
              onClick={() => setOwnerFilter(o)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                ownerFilter === o
                  ? "bg-zinc-100 text-zinc-950"
                  : "bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
              }`}
            >
              {o === "all" ? "All Owners" : o === "user" ? "Your Actions" : "Automated"}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(["all", "todo", "in_progress", "done"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                statusFilter === s
                  ? "bg-indigo-500/20 text-indigo-300 ring-1 ring-indigo-500/40"
                  : "bg-zinc-900 text-zinc-400 hover:bg-zinc-800"
              }`}
            >
              {s === "all"
                ? "All Statuses"
                : s === "in_progress"
                ? "In Progress"
                : s === "todo"
                ? "To Do"
                : "Done"}
            </button>
          ))}
          {pillarFilter !== "all" && (
            <button
              onClick={() => setPillarFilter("all")}
              className="rounded-lg border border-zinc-700 px-2.5 py-1.5 text-xs text-zinc-300 hover:bg-zinc-800"
            >
              Clear Pillar
            </button>
          )}
        </div>
      </div>

      {/* Todo List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-800 p-10 text-center text-sm text-zinc-500">
            No todos match the current filter.
          </div>
        ) : (
          filtered.map((todo) => {
            const pillarMeta = PILLAR_LABELS[todo.pillar] ?? PILLAR_LABELS[0];
            return (
              <div
                key={todo.id}
                className={`group rounded-xl border p-4 transition ${
                  todo.status === "done"
                    ? "border-zinc-800/70 bg-zinc-900/30 opacity-75"
                    : "border-zinc-800 bg-zinc-900/70 hover:border-zinc-700"
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <button
                    onClick={() => onCycleStatus(todo)}
                    disabled={Boolean(todo.healthCheckId)}
                    title={
                      todo.healthCheckId
                        ? "Set by the System Health scan"
                        : "Click to cycle: To Do → In Progress → Done"
                    }
                    className="mt-0.5 shrink-0 transition enabled:hover:scale-105 disabled:cursor-not-allowed"
                  >
                    {todo.status === "done" ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                    ) : todo.status === "in_progress" ? (
                      <Clock className="h-5 w-5 text-amber-400" />
                    ) : (
                      <Circle className="h-5 w-5 text-zinc-500 hover:text-indigo-400" />
                    )}
                  </button>

                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-sm font-medium ${
                          todo.status === "done" ? "text-zinc-400 line-through" : "text-white"
                        }`}
                      >
                        {todo.title}
                      </span>
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${pillarMeta.badge}`}
                      >
                        {pillarMeta.name}
                      </span>
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-medium uppercase ${PRIORITY_STYLES[todo.priority]}`}
                      >
                        {todo.priority}
                      </span>
                      {todo.healthCheckId && (
                        <span
                          title={`Follows the "${todo.healthCheckId}" health check`}
                          className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] text-emerald-300"
                        >
                          <Activity className="h-3 w-3" /> Synced from health
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 rounded-md border border-zinc-800 bg-zinc-950 px-2 py-0.5 text-[11px] text-zinc-400">
                        {todo.owner === "user" ? (
                          <>
                            <User className="h-3 w-3 text-amber-400" /> You
                          </>
                        ) : (
                          <>
                            <Bot className="h-3 w-3 text-indigo-400" /> Auto
                          </>
                        )}
                      </span>
                    </div>

                    {todo.description && (
                      <p className="text-xs leading-relaxed text-zinc-400">{todo.description}</p>
                    )}

                    {todo.filePath && (
                      <div className="inline-flex items-center gap-1.5 rounded bg-zinc-950/90 px-2 py-1 font-mono text-[11px] text-zinc-400">
                        <FileCode2 className="h-3.5 w-3.5 text-zinc-500" />
                        {todo.filePath}
                      </div>
                    )}

                    {todo.command && (
                      <div className="flex items-center justify-between gap-2 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2">
                        <div className="flex min-w-0 items-center gap-2 overflow-x-auto font-mono text-xs text-emerald-300">
                          <Terminal className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
                          <code className="whitespace-nowrap">{todo.command}</code>
                        </div>
                        <button
                          onClick={() => handleCopy(todo.id, todo.command!)}
                          className="shrink-0 rounded-md border border-zinc-800 bg-zinc-900 p-1.5 text-zinc-400 hover:border-zinc-700 hover:text-white"
                          title="Copy command"
                        >
                          {copiedId === todo.id ? (
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => onDelete(todo.id)}
                    className="shrink-0 rounded-md p-1.5 text-zinc-600 opacity-0 transition hover:bg-zinc-800 hover:text-rose-400 group-hover:opacity-100"
                    title="Delete todo"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
