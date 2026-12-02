import { test } from "node:test";
import assert from "node:assert/strict";
import { testDay } from "../supabase/functions/_shared/dates.ts";

test("test clock: used only when SLACK_API_BASE is set (the local test)", () => {
  assert.deepEqual(testDay("2026-11-30", "http://host.docker.internal:9999"), { day: "2026-11-30", warning: null });
});

test("test clock: with no SLACK_API_BASE it is ignored, with one warning, and no throw", () => {
  const r = testDay("2026-11-30", undefined);
  assert.equal(r.day, null);
  assert.match(r.warning ?? "", /CASHFLOW_TEST_TODAY .*ignored/);
  assert.equal(testDay("not a date", "").day, null);
});

test("test clock: not set gives the real clock and no warning", () => {
  assert.deepEqual(testDay(undefined, "http://host.docker.internal:9999"), { day: null, warning: null });
  assert.deepEqual(testDay("", undefined), { day: null, warning: null });
});

test("test clock: a bad date with SLACK_API_BASE set stops the local test", () => {
  assert.throws(() => testDay("30-11-2026", "http://host.docker.internal:9999"), /CASHFLOW_TEST_TODAY/);
});
