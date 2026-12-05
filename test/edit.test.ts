// 0.6.1: an edit that still holds an unclear line keeps the clear lines (council D4).
import { test } from "node:test";
import assert from "node:assert/strict";
import { computeLedger, status } from "../supabase/functions/_shared/engine.ts";
import { spendReply, spendsReply } from "../supabase/functions/_shared/format.ts";
import { goneRowIds, rowsUnchanged, sameUnclear, unclearSigs } from "../supabase/functions/_shared/edit.ts";
import { parseMessage } from "../supabase/functions/_shared/parse.ts";

const MON = "2026-11-16", TUE = "2026-11-17";
const s = status(computeLedger([{ date: TUE, amount: 50_000, bill: false }], MON, TUE));
const l = (amount: number, note: string, bill = false) => ({ amount, note, who: "Sam", date: TUE, bill });

test("2 items with 1 unclear line: the tail line ends with 'corrected · 1 line not logged'", () => {
  const r = spendsReply(s, [l(20_000, "kopi"), l(5_000, "parkir")], 0, { corrected: true, notLogged: 1 });
  assert.match(r.split("\n").at(-2)!, /^2 items, 25\.000 · Sam · corrected · 1 line not logged$/);
});

test("3 items with 2 unclear lines: 'N lines not logged'", () => {
  const r = spendsReply(s, [l(1_000, "a"), l(2_000, "b"), l(3_000, "c")], 0, { corrected: true, notLogged: 2 });
  assert.match(r, /3 items, 6\.000 · Sam · corrected · 2 lines not logged/);
});

test("1 item (spend): the who line ends with 'corrected · 1 line not logged'", () => {
  const r = spendReply(s, l(20_000, "kopi"), 0, { corrected: true, notLogged: 1 });
  assert.equal(r.split("\n")[1], "20.000 kopi · Sam · corrected · 1 line not logged");
});

test("1 item (bill): the who line ends with 'corrected · 1 line not logged'", () => {
  const r = spendReply(s, l(900_000, "listrik", true), 900_000, { corrected: true, notLogged: 1 });
  assert.equal(r.split("\n")[1], "listrik · Sam · corrected · 1 line not logged");
});

test("no unclear line: the text is the 0.6.0 text", () => {
  const a = spendsReply(s, [l(20_000, "kopi"), l(5_000, "parkir")], 0, { corrected: true });
  const b = spendsReply(s, [l(20_000, "kopi"), l(5_000, "parkir")], 0, { corrected: true, notLogged: 0 });
  assert.equal(a, b);
  assert.doesNotMatch(a, /not logged/);
});

test("unclear set: same line, same text = same; other line or other text = changed; no previous = changed", () => {
  const p = (t: string) => unclearSigs(parseMessage(t, { anywhere: true }));
  const a = p("kopi 20rb\n54 yomart\nparkir 5rb");
  assert.equal(sameUnclear(p("kopi 25rb\n54 yomart\nparkir 5rb"), a), true);
  assert.equal(sameUnclear(p("kopi 20rb\nbakso 30rb\n7 parkir"), a), false);
  assert.equal(sameUnclear(p("kopi 20rb\n55 yomart\nparkir 5rb"), a), false);
  assert.equal(sameUnclear(null, a), false);
  assert.equal(sameUnclear(p("kopi 20rb\nbakso 30rb"), []), true);
});

test("size: 50 live rows and 50 lines are matched by Set and Map, not by nested scans", () => {
  const live = Array.from({ length: 50 }, (_, i) => ({ id: `id${i}`, source_key: `1.0#${i}`, spent_on: TUE, amount: 1000 + i, note: `n${i}`, bill: false }));
  const next = live.map(({ id: _id, ...r }) => ({ ...r }));
  const keys = next.map((n) => n.source_key);
  assert.equal(rowsUnchanged(live, next), true);
  assert.deepEqual(goneRowIds(live, keys), []);
  next[49] = { ...next[49], amount: 1 };
  assert.equal(rowsUnchanged(live, next), false);
  // linear work: 20.000 rounds of 50 x 50 would take seconds with nested scans; with a Set it stays far below the bound
  const t0 = performance.now();
  for (let i = 0; i < 20_000; i++) { rowsUnchanged(live, next); goneRowIds(live, keys.slice(0, 25)); }
  assert.ok(performance.now() - t0 < 3000, `took ${performance.now() - t0} ms`);
});
