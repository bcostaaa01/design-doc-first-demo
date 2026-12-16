"use client";

import { useState } from "react";
import { Euro, Sparkles } from "lucide-react";

// Approximate EUR per 1M tokens (Mistral API pricing converted ~0.92 EUR/USD)
const RATES = {
  small: { in: 0.14, out: 0.55 },
  codestral: { in: 0.28, out: 0.83 },
  large: { in: 1.25, out: 3.85 },
};

export function BudgetCalculator() {
  const [workDays, setWorkDays] = useState(22);
  const [turnsPerDay, setTurnsPerDay] = useState(120);
  const [avgInputK, setAvgInputK] = useState(24);
  const [avgOutputK, setAvgOutputK] = useState(1.2);
  const [cacheHitPct, setCacheHitPct] = useState(70);
  const [smallShare, setSmallShare] = useState(40);
  const [largeShare, setLargeShare] = useState(15);

  const codestralShare = Math.max(0, 100 - smallShare - largeShare);

  // Prompt caching gives ~90% discount on cached input tokens
  const effectiveInputMultiplier = 1 - (cacheHitPct / 100) * 0.9;

  const totalInputM = (turnsPerDay * workDays * avgInputK) / 1000;
  const totalOutputM = (turnsPerDay * workDays * avgOutputK) / 1000;

  const costSmall =
    totalInputM * (smallShare / 100) * effectiveInputMultiplier * RATES.small.in +
    totalOutputM * (smallShare / 100) * RATES.small.out;

  const costCodestral =
    totalInputM * (codestralShare / 100) * effectiveInputMultiplier * RATES.codestral.in +
    totalOutputM * (codestralShare / 100) * RATES.codestral.out;

  const costLarge =
    totalInputM * (largeShare / 100) * effectiveInputMultiplier * RATES.large.in +
    totalOutputM * (largeShare / 100) * RATES.large.out;

  const monthlyTotal = costSmall + costCodestral + costLarge;
  const dailyTotal = monthlyTotal / Math.max(1, workDays);
  const headroom = 100 - monthlyTotal;

  // Compare against naive all-Large without caching
  const uncachedLargeOnly =
    totalInputM * RATES.large.in + totalOutputM * RATES.large.out;
  const savingsPct =
    uncachedLargeOnly > 0
      ? Math.max(0, Math.round((1 - monthlyTotal / uncachedLargeOnly) * 100))
      : 0;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
          <div className="flex items-center gap-1.5 text-xs text-zinc-400">
            <Euro className="h-3.5 w-3.5 text-indigo-400" /> Estimated Monthly Spend
          </div>
          <div
            className={`mt-2 text-3xl font-semibold ${
              monthlyTotal <= 100 ? "text-emerald-400" : "text-rose-400"
            }`}
          >
            €{monthlyTotal.toFixed(2)}
          </div>
          <div className="mt-1 text-xs text-zinc-500">
            €{dailyTotal.toFixed(2)} / workday ({workDays} days/mo)
          </div>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
          <div className="text-xs text-zinc-400">€100/mo Budget Headroom</div>
          <div
            className={`mt-2 text-3xl font-semibold ${
              headroom >= 0 ? "text-white" : "text-rose-400"
            }`}
          >
            {headroom >= 0 ? `+€${headroom.toFixed(2)}` : `-€${Math.abs(headroom).toFixed(2)}`}
          </div>
          <div className="mt-1 text-xs text-zinc-500">
            {headroom >= 20
              ? "Safe buffer for heavy debugging spikes"
              : headroom >= 0
              ? "Close to cap — compact sessions early"
              : "Over €100 — shift share toward Small/Codestral"}
          </div>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
          <div className="flex items-center gap-1.5 text-xs text-zinc-400">
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" /> Architecture Savings
          </div>
          <div className="mt-2 text-3xl font-semibold text-indigo-300">{savingsPct}%</div>
          <div className="mt-1 text-xs text-zinc-500">
            vs. uncached Mistral Large only (€{uncachedLargeOnly.toFixed(0)}/mo)
          </div>
        </div>
      </div>

      <div className="grid gap-5 rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 md:grid-cols-2">
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-white">Workload Sliders</h3>

          <label className="block space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-zinc-400">Agent turns per workday</span>
              <span className="font-mono text-white">{turnsPerDay}</span>
            </div>
            <input
              type="range"
              min={20}
              max={400}
              step={10}
              value={turnsPerDay}
              onChange={(e) => setTurnsPerDay(Number(e.target.value))}
              className="w-full accent-indigo-500"
            />
          </label>

          <label className="block space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-zinc-400">Avg input context per turn (K tokens)</span>
              <span className="font-mono text-white">{avgInputK}K</span>
            </div>
            <input
              type="range"
              min={4}
              max={80}
              step={2}
              value={avgInputK}
              onChange={(e) => setAvgInputK(Number(e.target.value))}
              className="w-full accent-indigo-500"
            />
          </label>

          <label className="block space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-zinc-400">Avg output per turn (K tokens)</span>
              <span className="font-mono text-white">{avgOutputK.toFixed(1)}K</span>
            </div>
            <input
              type="range"
              min={0.3}
              max={4}
              step={0.1}
              value={avgOutputK}
              onChange={(e) => setAvgOutputK(Number(e.target.value))}
              className="w-full accent-indigo-500"
            />
          </label>

          <label className="block space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-zinc-400">Workdays per month</span>
              <span className="font-mono text-white">{workDays}</span>
            </div>
            <input
              type="range"
              min={10}
              max={30}
              step={1}
              value={workDays}
              onChange={(e) => setWorkDays(Number(e.target.value))}
              className="w-full accent-indigo-500"
            />
          </label>
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-white">Routing &amp; Caching Mix</h3>

          <label className="block space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-zinc-400">Prompt Cache Hit Rate (90% input discount)</span>
              <span className="font-mono text-emerald-300">{cacheHitPct}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={90}
              step={5}
              value={cacheHitPct}
              onChange={(e) => setCacheHitPct(Number(e.target.value))}
              className="w-full accent-emerald-500"
            />
          </label>

          <label className="block space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-zinc-400">Mistral Small share (search, commits, QA)</span>
              <span className="font-mono text-emerald-300">{smallShare}%</span>
            </div>
            <input
              type="range"
              min={10}
              max={75}
              step={5}
              value={smallShare}
              onChange={(e) => {
                const next = Number(e.target.value);
                setSmallShare(next);
                if (next + largeShare > 100) setLargeShare(100 - next);
              }}
              className="w-full accent-emerald-500"
            />
          </label>

          <label className="block space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-zinc-400">Mistral Large share (plan &amp; hard debug)</span>
              <span className="font-mono text-rose-300">{largeShare}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={60}
              step={5}
              value={largeShare}
              onChange={(e) => {
                const next = Number(e.target.value);
                setLargeShare(next);
                if (next + smallShare > 100) setSmallShare(100 - next);
              }}
              className="w-full accent-rose-500"
            />
          </label>

          <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-3 text-xs">
            <div className="flex justify-between text-zinc-300">
              <span>Codestral (build default):</span>
              <span className="font-mono text-indigo-300">
                {codestralShare}% · €{costCodestral.toFixed(2)}/mo
              </span>
            </div>
            <div className="mt-1 flex justify-between text-zinc-400">
              <span>Mistral Small:</span>
              <span className="font-mono">€{costSmall.toFixed(2)}/mo</span>
            </div>
            <div className="mt-1 flex justify-between text-zinc-400">
              <span>Mistral Large:</span>
              <span className="font-mono">€{costLarge.toFixed(2)}/mo</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
