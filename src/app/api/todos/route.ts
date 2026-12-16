import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import type { TodoItem } from "@/lib/types";

const DATA_PATH = path.join(process.cwd(), "data", "todos.json");

async function readTodos(): Promise<TodoItem[]> {
  try {
    const raw = await fs.readFile(DATA_PATH, "utf8");
    return JSON.parse(raw) as TodoItem[];
  } catch {
    return [];
  }
}

async function writeTodos(todos: TodoItem[]): Promise<void> {
  await fs.mkdir(path.dirname(DATA_PATH), { recursive: true });
  await fs.writeFile(DATA_PATH, JSON.stringify(todos, null, 2) + "\n", "utf8");
}

export async function GET() {
  const todos = await readTodos();
  return NextResponse.json({ todos });
}

export async function POST(req: Request) {
  const body = (await req.json()) as Partial<TodoItem>;
  if (!body.title || !body.title.trim()) {
    return NextResponse.json({ error: "title is required" }, { status: 400 });
  }
  const todos = await readTodos();
  const next: TodoItem = {
    id: `custom-${Date.now()}`,
    title: body.title.trim(),
    description: (body.description ?? "").trim(),
    pillar: (body.pillar ?? 0) as TodoItem["pillar"],
    owner: body.owner ?? "user",
    status: body.status ?? "todo",
    priority: body.priority ?? "medium",
    command: body.command?.trim() || undefined,
    filePath: body.filePath?.trim() || undefined,
    updatedAt: new Date().toISOString(),
  };
  todos.push(next);
  await writeTodos(todos);
  return NextResponse.json({ todo: next, todos }, { status: 201 });
}

export async function PATCH(req: Request) {
  const body = (await req.json()) as Partial<TodoItem> & { id?: string };
  if (!body.id) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }
  const todos = await readTodos();
  const idx = todos.findIndex((t) => t.id === body.id);
  if (idx === -1) {
    return NextResponse.json({ error: "todo not found" }, { status: 404 });
  }
  todos[idx] = {
    ...todos[idx],
    ...body,
    id: todos[idx].id,
    updatedAt: new Date().toISOString(),
  };
  await writeTodos(todos);
  return NextResponse.json({ todo: todos[idx], todos });
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "id query param required" }, { status: 400 });
  }
  const todos = await readTodos();
  const filtered = todos.filter((t) => t.id !== id);
  await writeTodos(filtered);
  return NextResponse.json({ todos: filtered });
}
