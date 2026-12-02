import { test } from "node:test";
import assert from "node:assert/strict";
import { computeLedger, weekToClose } from "../supabase/functions/_shared/engine.ts";
import { addDays } from "../supabase/functions/_shared/dates.ts";

// The live calendar: start Mon 16 Nov 2026. Week of 23 Nov closes on Mon 30 Nov.
const START = "2026-11-16";
const entries = [
  { date: "2026-11-23", amount: 180_000, bill: false },
  { date: "2026-11-25", amount: 439_000, bill: false },
  { date: "2026-11-28", amount: 740_000, bill: false },
];
const close = (t: string) => weekToClose(computeLedger(entries, START, t), t);

test("weekToClose: Monday closes last week", () => {
  const w = close("2026-11-30");
  assert.ok(w);
  assert.equal(w.weekStart, "2026-11-23");
  assert.equal(w.closed, true);
});

test("weekToClose: a missed Monday closes on Tuesday (the job_runs guard makes it once)", () => {
  const w = close("2026-12-01");
  assert.ok(w);
  assert.equal(w.weekStart, "2026-11-23");
});

test("weekToClose: Wednesday to Sunday return null", () => {
  for (let i = 2; i <= 6; i++) assert.equal(close(addDays("2026-11-30", i)), null, addDays("2026-11-30", i));
});

test("weekToClose: Monday and Tuesday of the first week return null (no week before the start)", () => {
  assert.equal(close("2026-11-16"), null);
  assert.equal(close("2026-11-17"), null);
});

test("weekToClose: the 7 Dec close is the week of 30 Nov, not a week the old daily close rows cover", () => {
  // Old daily "close" rows: 23 Nov..29 Nov closed the week of 16 Nov; 30 Nov and 1 Dec closed the week of 23 Nov.
  const w = close("2026-12-07");
  assert.ok(w);
  assert.equal(w.weekStart, "2026-11-30");
});

test("weekToClose: each day of 7 weeks gives at most one week, and each week is offered on Mon and Tue only", () => {
  const offered = new Map<string, string[]>();
  for (let i = 0; i < 49; i++) {
    const t = addDays(START, i);
    const w = close(t);
    if (!w) continue;
    const days = offered.get(w.weekStart) ?? [];
    days.push(t);
    offered.set(w.weekStart, days);
  }
  assert.equal(offered.size, 6); // 7 weeks, the first has no week before it
  for (const [ws, days] of offered) assert.deepEqual(days, [addDays(ws, 7), addDays(ws, 8)]);
});

test("weekToClose at size: 3 years, 30 entries a day (32.850 rows), under 1 s", () => {
  const big: { date: string; amount: number; bill: boolean }[] = [];
  for (let d = 0; d < 365 * 3; d++) {
    const date = addDays(START, d);
    for (let j = 0; j < 30; j++) big.push({ date, amount: 7_000 + j, bill: j === 29 });
  }
  const today = addDays(START, 365 * 3 + 2); // a Monday or Tuesday is not needed: the read and the replay are the cost
  const t0 = performance.now();
  weekToClose(computeLedger(big, START, today), today);
  const ms = performance.now() - t0;
  assert.ok(ms < 1000, `${ms.toFixed(0)} ms`);
  console.log(`weekToClose + computeLedger, ${big.length} rows, ${Math.ceil((365 * 3) / 7)} weeks: ${ms.toFixed(0)} ms`);
});
