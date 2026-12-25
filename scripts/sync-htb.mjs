// Refreshes src/data/htb.json from the public endpoint behind
// profile.hackthebox.com. No token is needed, but the endpoint is undocumented,
// so any failure leaves the last good data in place and exits 0.
import { appendFileSync, readFileSync, writeFileSync } from "node:fs";

const ACCOUNT_ID = "9f1f5c68-f8b8-43cf-982c-6a532eefc598";
const URL_ = `https://profile.hackthebox.com/api/experience/v1/account/${ACCOUNT_ID}`;
const FILE = new URL("../src/data/htb.json", import.meta.url);
const WEEK_MS = 7 * 86_400_000;
const WEEKS_SHOWN = 52;

/** Merge an API response into the stored data. Pure, so it is easy to test. */
export function merge(prev, api, now = new Date()) {
  const num = (v, name) => {
    if (!Number.isFinite(v) || v < 0) throw new Error(`Unexpected ${name}: ${v}`);
    return v;
  };
  const totalXp = num(api.totalExperiencePoints, "total XP");
  const xpCurrent = num(api.levelExperiencePoints, "level XP");
  const streak = api.streakData;

  // The API has no weekly history, so credit XP gained since the last sync to
  // the current week. HTB weeks run Monday to Sunday in UTC.
  const weeks = [...prev.weeklyHistory];
  let first = Date.parse(`${prev.firstWeekStart}T00:00:00Z`);
  const current = Math.floor((now.getTime() - first) / WEEK_MS);
  while (weeks.length <= current) weeks.push(0);
  weeks[weeks.length - 1] += Math.max(0, totalXp - prev.totalXp);
  while (weeks.length > WEEKS_SHOWN) {
    weeks.shift();
    first += WEEK_MS;
  }

  return {
    ...prev,
    syncedOn: now.toISOString().slice(0, 10),
    level: num(api.level, "level"),
    xpCurrent,
    xpNext: xpCurrent + num(api.experienceUntilNextLevel, "XP to next level"),
    totalXp,
    rank: String(api.levelTitle || prev.rank),
    grade: Number(api.levelGrade) || prev.grade,
    streakWeeks: num(streak.counter, "streak"),
    streakBest: num(streak.maxStreak, "best streak"),
    weeklyXp: num(streak.currentExperiencePoints, "weekly XP"),
    weeklyTarget: num(streak.requiredExperiencePoints, "weekly target"),
    firstWeekStart: new Date(first).toISOString().slice(0, 10),
    weeklyHistory: weeks,
  };
}

async function main() {
  const prev = JSON.parse(readFileSync(FILE, "utf8"));
  const res = await fetch(URL_, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`HTB responded ${res.status}`);
  const next = merge(prev, await res.json());

  const changed =
    JSON.stringify({ ...next, syncedOn: "" }) !== JSON.stringify({ ...prev, syncedOn: "" });
  // Keep number arrays on one line so diffs stay readable.
  const json = JSON.stringify(next, null, 2).replace(/\[[\d\s,]+\]/g, (a) =>
    a.replace(/\s+/g, " "),
  );
  writeFileSync(FILE, `${json}\n`);
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `changed=${changed}\n`);
  console.log(`HTB level ${next.level}, ${next.totalXp} XP, changed: ${changed}`);
}

if (process.argv[1]?.endsWith("sync-htb.mjs")) {
  main().catch((err) => console.warn(`HTB sync skipped, keeping saved stats: ${err.message}`));
}
