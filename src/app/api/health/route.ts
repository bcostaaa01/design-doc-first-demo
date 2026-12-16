import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import type { HealthCheck, HealthResponse } from "@/lib/types";
import { syncTodosFile } from "@/lib/todoStore";

const execFileAsync = promisify(execFile);

async function exists(p: string): Promise<boolean> {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

async function hasTool(bin: string): Promise<boolean> {
  try {
    await execFileAsync("where.exe", [bin], { timeout: 2500 });
    return true;
  } catch {
    return false;
  }
}

async function hasUserMistralKey(): Promise<boolean> {
  if (process.env.MISTRAL_API_KEY && process.env.MISTRAL_API_KEY.trim().length > 0) {
    return true;
  }
  try {
    const { stdout } = await execFileAsync(
      "powershell.exe",
      [
        "-NoProfile",
        "-Command",
        "[bool][Environment]::GetEnvironmentVariable('MISTRAL_API_KEY','User')",
      ],
      { timeout: 3000 }
    );
    return stdout.trim().toLowerCase() === "true";
  } catch {
    return false;
  }
}

export async function GET() {
  const home = os.homedir();
  const ocDir = path.join(home, ".config", "opencode");
  const configPath = path.join(ocDir, "opencode.json");
  const agentsPath = path.join(ocDir, "AGENTS.md");
  const commandsDir = path.join(ocDir, "commands");
  const scriptsDir = path.join(ocDir, "scripts");
  const localBin = path.join(home, ".local", "bin");
  const pwshProfile = path.join(
    home,
    "Documents",
    "PowerShell",
    "Microsoft.PowerShell_profile.ps1"
  );
  const playwrightCache = path.join(home, "AppData", "Local", "ms-playwright");

  const checks: HealthCheck[] = [];
  let mcpServers: string[] = [];
  let configuredAgents: string[] = [];
  let commands: string[] = [];

  // 1. opencode.json
  try {
    const raw = await fs.readFile(configPath, "utf8");
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const mcp = parsed.mcp as { servers?: Record<string, unknown> } | undefined;
    mcpServers = Object.keys(mcp?.servers ?? {});
    const agents = (parsed.agents ?? parsed.agent) as Record<string, unknown> | undefined;
    configuredAgents = Object.keys(agents ?? {});
    const providers = (parsed.providers ?? parsed.provider) as Record<string, unknown> | undefined;
    const hasMistral = Boolean(providers && ("mistral" in providers || "mistral-eu" in providers));
    const hasPerms = Array.isArray(parsed.permissions) && parsed.permissions.length > 0;

    checks.push({
      id: "opencode-json",
      label: "opencode.json (V2 Schema)",
      category: "config",
      ok: hasMistral && hasPerms,
      detail: `Mistral provider: ${hasMistral ? "configured" : "missing"} | Agents: ${configuredAgents.length} | Permissions: ${hasPerms ? "guarded" : "default"}`,
    });
  } catch {
    checks.push({
      id: "opencode-json",
      label: "opencode.json (V2 Schema)",
      category: "config",
      ok: false,
      detail: `Missing or invalid JSON at ${configPath}`,
    });
  }

  // 2. Global AGENTS.md
  try {
    const stat = await fs.stat(agentsPath);
    const kb = (stat.size / 1024).toFixed(1);
    checks.push({
      id: "agents-md",
      label: "Global AGENTS.md",
      category: "config",
      ok: stat.size > 200,
      detail: `${kb} KB (cache-friendly compact rulebook)`,
    });
  } catch {
    checks.push({
      id: "agents-md",
      label: "Global AGENTS.md",
      category: "config",
      ok: false,
      detail: `Not found at ${agentsPath}`,
    });
  }

  // 3. Slash Commands
  try {
    const files = await fs.readdir(commandsDir);
    commands = files.filter((f) => f.endsWith(".md")).map((f) => `/${f.replace(/\.md$/, "")}`);
    checks.push({
      id: "commands",
      label: "Global Slash Commands",
      category: "config",
      ok: commands.length >= 4,
      detail: commands.length ? commands.join(", ") : "None found",
    });
  } catch {
    checks.push({
      id: "commands",
      label: "Global Slash Commands",
      category: "config",
      ok: false,
      detail: `Directory missing: ${commandsDir}`,
    });
  }

  // 4. Helper Scripts + Shims
  const expectedScripts = ["oc-open", "oc-ports", "oc-svc", "oc-budget", "oc-workstation"];
  const foundScripts = await Promise.all(
    expectedScripts.map(async (name) => {
      const ps1 = await exists(path.join(scriptsDir, `${name}.ps1`));
      const cmd = await exists(path.join(localBin, `${name}.cmd`));
      return ps1 && cmd ? name : null;
    })
  );
  const validScripts = foundScripts.filter(Boolean) as string[];
  checks.push({
    id: "helper-scripts",
    label: "OS Helper Scripts & Shims",
    category: "scripts",
    ok: validScripts.length === expectedScripts.length,
    detail: `${validScripts.length}/${expectedScripts.length} ready (${validScripts.join(", ") || "none"})`,
  });

  // 5. PowerShell 7 Profile
  const hasProfile = await exists(pwshProfile);
  checks.push({
    id: "pwsh-profile",
    label: "PowerShell 7 Profile (oc/ocp/ocb)",
    category: "scripts",
    ok: hasProfile,
    detail: hasProfile ? pwshProfile : "Profile not created yet",
  });

  // 6. MISTRAL_API_KEY
  const hasMistralKey = await hasUserMistralKey();
  checks.push({
    id: "mistral-api-key",
    label: "MISTRAL_API_KEY Environment Variable",
    category: "credentials",
    ok: hasMistralKey,
    detail: hasMistralKey
      ? "Detected in environment (value hidden)"
      : "Not set yet — required for live Mistral API calls",
    fixCommand: "[Environment]::SetEnvironmentVariable('MISTRAL_API_KEY', 'YOUR_KEY', 'User')",
  });

  // 7. MCP Servers
  checks.push({
    id: "mcp-servers",
    label: "MCP Servers Registered",
    category: "mcp",
    ok: mcpServers.includes("playwright"),
    detail: mcpServers.length ? mcpServers.join(", ") : "No MCP servers configured",
  });

  // 8. Playwright Browser Cache
  const hasPwCache = await exists(playwrightCache);
  checks.push({
    id: "playwright-cache",
    label: "Playwright Browser Binaries",
    category: "mcp",
    ok: hasPwCache,
    detail: hasPwCache ? "Cached locally in AppData/Local/ms-playwright" : "Run npx playwright install",
    fixCommand: "npx playwright install chromium",
  });

  // 9. Optional Fast CLI Tools (rg, fd, jq)
  const [hasRg, hasFd, hasJq, hasOpencode] = await Promise.all([
    hasTool("rg"),
    hasTool("fd"),
    hasTool("jq"),
    hasTool("opencode"),
  ]);

  checks.push({
    id: "opencode-cli",
    label: "OpenCode CLI on PATH",
    category: "tools",
    ok: hasOpencode,
    detail: hasOpencode ? "@opencode/cli v2.x available" : "opencode not found on PATH",
  });

  const fastTools = [hasRg && "rg", hasFd && "fd", hasJq && "jq"].filter(Boolean) as string[];
  checks.push({
    id: "fast-cli-tools",
    label: "Optional Fast Search Tools (rg / fd / jq)",
    category: "tools",
    ok: fastTools.length === 3,
    detail:
      fastTools.length === 3
        ? "All installed (rg, fd, jq)"
        : `Installed: ${fastTools.join(", ") || "none"} — recommended for faster searches`,
    fixCommand: "winget install BurntSushi.ripgrep.MSVC sharkdp.fd jqlang.jq",
  });

  await syncTodosFile(checks);

  const passed = checks.filter((c) => c.ok).length;
  const payload: HealthResponse = {
    checkedAt: new Date().toISOString(),
    summary: {
      passed,
      total: checks.length,
      percent: Math.round((passed / checks.length) * 100),
    },
    checks,
    mcpServers,
    configuredAgents,
    commands,
  };

  return NextResponse.json(payload);
}
