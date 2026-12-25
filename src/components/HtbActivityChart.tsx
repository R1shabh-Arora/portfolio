// src/components/HtbActivityChart.tsx
import React, { useState } from "react";

interface HtbActivityChartProps {
  /** ISO date of the Monday that starts the first week. */
  firstWeekStart: string;
  /** XP earned per week, oldest first. */
  weeks: number[];
}

const DAY_MS = 86_400_000;
const fmt = new Intl.NumberFormat("en-GB");
const dayMonth = (d: Date) =>
  d.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

/** Weekly XP bars. Hover, tap or arrow-key through weeks to read exact values. */
export default function HtbActivityChart({ firstWeekStart, weeks }: HtbActivityChartProps) {
  const [active, setActive] = useState<number | null>(null);

  const start = Date.parse(`${firstWeekStart}T00:00:00Z`);
  const data = weeks.map((xp, i) => {
    const from = new Date(start + i * 7 * DAY_MS);
    const to = new Date(from.getTime() + 6 * DAY_MS);
    return { xp, to, label: `${dayMonth(from)} – ${dayMonth(to)}` };
  });

  const max = Math.max(...weeks);
  const top = Math.ceil(max / 1000) * 1000;
  const total = weeks.reduce((a, b) => a + b, 0);
  const activeWeeks = weeks.filter((w) => w > 0).length;
  const peak = data[weeks.indexOf(max)];
  const shown = active === null ? null : data[active];

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    setActive((i) =>
      Math.min(data.length - 1, Math.max(0, (i ?? data.length - 1) + (i === null ? 0 : step))),
    );
  };

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 font-mono text-xs">
        <p className="text-gray-400">
          XP per week · {fmt.format(total)} XP across {activeWeeks} active weeks in the last year
        </p>
        <p className="text-gray-400" aria-live="polite">
          <span className="text-white">{fmt.format((shown ?? peak).xp)} XP</span>{" "}
          {shown ? shown.label : `best week, ${peak.label}`}
        </p>
      </div>

      <div className="flex gap-2">
        <div
          className="flex h-32 flex-col justify-between text-right font-mono text-[10px] leading-none text-gray-500"
          aria-hidden
        >
          <span>{top / 1000}k</span>
          <span>0</span>
        </div>

        <div className="min-w-0 flex-1">
          <div
            className="flex h-32 border-b border-t border-b-zinc-700 border-t-zinc-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9FEF00]/60"
            role="group"
            aria-label="Weekly XP chart. Use the left and right arrow keys to read each week."
            tabIndex={0}
            onKeyDown={onKeyDown}
            onBlur={() => setActive(null)}
            onPointerLeave={() => setActive(null)}
          >
            {data.map((d, i) => (
              <div
                key={d.label}
                className="flex h-full flex-1 items-end px-px"
                onPointerEnter={() => setActive(i)}
                onPointerDown={() => setActive(i)}
              >
                <div
                  className={`w-full rounded-t ${active === i ? "bg-[#9FEF00]" : "bg-[#6fa800]"}`}
                  style={{ height: `${(d.xp / top) * 100}%` }}
                />
              </div>
            ))}
          </div>

          <div className="mt-1.5 flex justify-between font-mono text-[10px] text-gray-500" aria-hidden>
            <span>{dayMonth(new Date(start))}</span>
            <span>{dayMonth(data[Math.floor(data.length / 2)].to)}</span>
            <span>{dayMonth(data[data.length - 1].to)}</span>
          </div>
        </div>
      </div>

      <details className="mt-3 font-mono text-xs text-gray-500">
        <summary className="cursor-pointer hover:text-gray-300">View as table</summary>
        <div className="mt-2 max-h-48 overflow-y-auto">
          <table className="w-full text-left">
            <thead>
              <tr>
                <th className="py-1 font-normal">Week</th>
                <th className="py-1 text-right font-normal">XP</th>
              </tr>
            </thead>
            <tbody className="text-gray-300">
              {data
                .filter((d) => d.xp > 0)
                .reverse()
                .map((d) => (
                  <tr key={d.label} className="border-t border-zinc-800">
                    <td className="py-1">{d.label}</td>
                    <td className="py-1 pr-2 text-right tabular-nums">{fmt.format(d.xp)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
