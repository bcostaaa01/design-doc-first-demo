export type TodoStatus = "todo" | "in_progress" | "done";
export type TodoOwner = "agent" | "user";
export type TodoPriority = "high" | "medium" | "low";

export interface TodoItem {
  id: string;
  title: string;
  description: string;
  pillar: 1 | 2 | 3 | 4 | 5 | 0;
  owner: TodoOwner;
  status: TodoStatus;
  priority: TodoPriority;
  command?: string;
  filePath?: string;
  /** Id of a health check this todo follows. Linked todos are locked. */
  healthCheckId?: string;
  updatedAt: string;
}

export interface HealthCheck {
  id: string;
  label: string;
  category: "config" | "scripts" | "credentials" | "tools" | "mcp";
  ok: boolean;
  detail: string;
  fixCommand?: string;
}

export interface HealthResponse {
  checkedAt: string;
  summary: {
    passed: number;
    total: number;
    percent: number;
  };
  checks: HealthCheck[];
  mcpServers: string[];
  configuredAgents: string[];
  commands: string[];
}
