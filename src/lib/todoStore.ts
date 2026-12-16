import fs from "node:fs/promises";
import path from "node:path";
import type { HealthCheck, TodoItem } from "@/lib/types";

const DATA_PATH = path.join(process.cwd(), "data", "todos.json");

/** Reads the todo file. Throws when it is missing or not valid JSON. */
export async function loadTodosStrict(): Promise<TodoItem[]> {
  const raw = await fs.readFile(DATA_PATH, "utf8");
  return JSON.parse(raw) as TodoItem[];
}

export async function readTodos(): Promise<TodoItem[]> {
  try {
    return await loadTodosStrict();
  } catch {
    return [];
  }
}

export async function writeTodos(todos: TodoItem[]): Promise<void> {
  await fs.mkdir(path.dirname(DATA_PATH), { recursive: true });
  await fs.writeFile(DATA_PATH, JSON.stringify(todos, null, 2) + "\n", "utf8");
}

export interface SyncResult {
  todos: TodoItem[];
  changed: number;
  unknownCheckIds: string[];
}

/**
 * Linked todos follow their health check: pass means done, fail means todo.
 * Unlinked todos and todos pointing to an unknown check stay unchanged.
 */
export function syncTodosWithChecks(todos: TodoItem[], checks: HealthCheck[]): SyncResult {
  const byId = new Map(checks.map((c) => [c.id, c]));
  const unknownCheckIds: string[] = [];
  let changed = 0;
  const now = new Date().toISOString();

  const next = todos.map((todo) => {
    if (!todo.healthCheckId) return todo;
    const check = byId.get(todo.healthCheckId);
    if (!check) {
      unknownCheckIds.push(todo.healthCheckId);
      return todo;
    }
    const status = check.ok ? "done" : "todo";
    if (status === todo.status) return todo;
    changed++;
    return { ...todo, status, updatedAt: now } satisfies TodoItem;
  });

  return { todos: next, changed, unknownCheckIds };
}

/** Applies the sync to data/todos.json. Never throws: the health scan must still answer. */
export async function syncTodosFile(checks: HealthCheck[]): Promise<void> {
  let todos: TodoItem[];
  try {
    todos = await loadTodosStrict();
  } catch {
    console.warn("[health-sync] todos.json missing or unreadable, sync skipped");
    return;
  }
  const result = syncTodosWithChecks(todos, checks);
  for (const id of result.unknownCheckIds) {
    console.warn(`[health-sync] unknown healthCheckId "${id}", todo left unchanged`);
  }
  if (result.changed === 0) return;
  try {
    await writeTodos(result.todos);
  } catch (err) {
    console.error("[health-sync] writing todos.json failed", err);
  }
}
