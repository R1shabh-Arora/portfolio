// src/components/Highlights.tsx
import React from "react";
import htb from "@/data/htb.json";

type Highlight = { value: string; label: string; detail: string; href: string };

const highlights: Highlight[] = [
  {
    value: "CTF winner",
    label: "OWASP London x Security Builders Club",
    detail: "Last one standing, Nov 2026",
    href: "#community",
  },
  {
    value: "3rd place",
    label: "OWASP Dorset Secure Coding Tournament",
    detail: "Bournemouth University, Dec 2026",
    href: "#community",
  },
  {
    value: `Level ${htb.level}`,
    label: `Hack The Box, ${htb.rank} rank`,
    detail: `${htb.streakWeeks}-week streak`,
    href: "#htb",
  },
  {
    value: "Security+ and CC",
    label: "CompTIA and ISC2 certified",
    detail: "CPTS path 70%+ complete",
    href: "#education",
  },
];

/** Proof points shown straight after the hero, each linking to its section. */
export default function Highlights() {
  return (
    <section aria-label="Highlights" className="bg-black px-4 pt-16 md:px-8 lg:px-16">
      <ul className="mx-auto grid max-w-7xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {highlights.map((h) => (
          <li key={h.value}>
            <a
              href={h.href}
              className="block h-full rounded-md border border-red-600/20 bg-zinc-900/60 p-5 transition hover:border-red-500/60 focus:outline-none focus:ring-2 focus:ring-red-500"
            >
              <p className="font-mono text-xl font-bold text-red-500">{h.value}</p>
              <p className="mt-2 text-sm text-white">{h.label}</p>
              <p className="mt-1 text-xs text-gray-400">{h.detail}</p>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
