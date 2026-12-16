"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckSquare, Activity, Network, Euro, TerminalSquare } from "lucide-react";
import type { HealthResponse, TodoItem, TodoPriority, TodoStatus } from "@/lib/types";
import { TodoBoard } from "@/components/TodoBoard";
import { HealthPanel } from "@/components/HealthPanel";
import { ArchitectureMap } from "@/components/ArchitectureMap";
import { BudgetCalculator } from "@/components/BudgetCalculator";

type TabKey = "todos" | "health" | "architecture" | "budget";

const NEXT_STATUS: Record<TodoStatus, TodoStatus> = {
  todo: "in_progress",
  in_progress: "done",
  done: "todo",
};

export default function HomePage() {
  const [tab, setTab] = useState<TabKey>("todos");
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [loadingHealth, setLoadingHealth] = useState(false);

  const loadTodos = useCallback(async () => {
    const res = await fetch("/api/todos", { cache: "no-store" });
    if (res.ok) {
      const data = (await res.json()) as { todos: TodoItem[] };
      setTodos(data.todos);
    }
  }, []);

  const loadHealth = useCallback(async () => {
    setLoadingHealth(true);
    try {
      const res = await fetch("/api/health", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as HealthResponse;
        setHealth(data);
        // The scan may have moved health-linked todos.
        await loadTodos();
      }
    } finally {
      setLoadingHealth(false);
    }
  }, [loadTodos]);

  useEffect(() => {
    void loadTodos();
    void loadHealth();
  }, [loadTodos, loadHealth]);

  async function handleCycleStatus(todo: TodoItem) {
    if (todo.healthCheckId) return;
    const nextStatus = NEXT_STATUS[todo.status];
    setTodos((prev) =>
      prev.map((t) => (t.id === todo.id ? { ...t, status: nextStatus } : t))
    );
    const res = await fetch("/api/todos", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: todo.id, status: nextStatus }),
    });
    if (res.ok) {
      const data = (await res.json()) as { todos: TodoItem[] };
      setTodos(data.todos);
    }
  }

  async function handleAdd(payload: {
    title: string;
    description: string;
    pillar: TodoItem["pillar"];
    priority: TodoPriority;
    command: string;
  }) {
    const res = await fetch("/api/todos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, owner: "user", status: "todo" }),
    });
    if (res.ok) {
      const data = (await res.json()) as { todos: TodoItem[] };
      setTodos(data.todos);
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/todos?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      const data = (await res.json()) as { todos: TodoItem[] };
      setTodos(data.todos);
    }
  }

  const tabs: { key: TabKey; label: string; icon: React.ReactNode; badge?: string }[] = [
    {
      key: "todos",
      label: "Setup Todos",
      icon: <CheckSquare className="h-4 w-4" />,
      badge: todos.length
        ? `${todos.filter((t) => t.status === "done").length}/${todos.length}`
        : undefined,
    },
    {
      key: "health",
      label: "System Health",
      icon: <Activity className="h-4 w-4" />,
      badge: health ? `${health.summary.percent}%` : undefined,
    },
    {
      key: "architecture",
      label: "5-Pillar Map",
      icon: <Network className="h-4 w-4" />,
    },
    {
      key: "budget",
      label: "€100/mo Budget",
      icon: <Euro className="h-4 w-4" />,
    },
  ];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-500/40 bg-indigo-500/15 text-indigo-300">
            <TerminalSquare className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-white">
              OpenCode EU Terminal Workstation
            </h1>
            <p className="text-xs text-zinc-400">
              Mistral API (€100/mo) · OpenCode CLI v2.3.2 · Windows 11 + WSL2
            </p>
          </div>
        </div>

        <nav className="flex flex-wrap gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900/80 p-1">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                tab === t.key
                  ? "bg-indigo-500 text-white shadow-sm"
                  : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
              {t.badge && (
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] ${
                    tab === t.key ? "bg-indigo-400/30 text-white" : "bg-zinc-800 text-zinc-300"
                  }`}
                >
                  {t.badge}
                </span>
              )}
            </button>
          ))}
        </nav>
      </header>

      <section className="mt-6">
        {tab === "todos" && (
          <TodoBoard
            todos={todos}
            onCycleStatus={handleCycleStatus}
            onAdd={handleAdd}
            onDelete={handleDelete}
          />
        )}
        {tab === "health" && (
          <HealthPanel health={health} loading={loadingHealth} onRefresh={loadHealth} />
        )}
        {tab === "architecture" && <ArchitectureMap />}
        {tab === "budget" && <BudgetCalculator />}
      </section>
    </main>
  );
}
