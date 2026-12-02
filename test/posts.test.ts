// M1 "fewer posts": the text of the posts that stay.
import { test } from "node:test";
import assert from "node:assert/strict";
import { computeLedger, status } from "../supabase/functions/_shared/engine.ts";
import * as format from "../supabase/functions/_shared/format.ts";

const MON = "2026-11-23", WED = "2026-11-25";
const s = status(computeLedger([{ date: MON, amount: 80_000, bill: false }], MON, WED));
const ledger = computeLedger([{ date: MON, amount: 80_000, bill: false }], MON, "2026-11-30");
const RINA = "U07QK3M2XJN", BUDI = "U05HD8R1TQA";

test("reminder: the given text on line 1, the mentions on line 2", () => {
  assert.equal(format.reminderInThread([RINA, BUDI]),
    `Nothing logged today. Reply here with the amount.\n<@${RINA}> <@${BUDI}>`);
});

test("reminder: with no names set, the text has no mention line", () => {
  assert.equal(format.reminderInThread([]), "Nothing logged today. Reply here with the amount.");
});

test("week close post has no 'CSV backup below.' caption", () => {
  const t = format.weekCloseText(ledger.weeks[0]);
  assert.doesNotMatch(t, /CSV backup/);
  assert.match(t, /^\*Week of Mon 23 Nov closed\*/);
});

test("day header has no daily tip", () => {
  assert.doesNotMatch(format.dayHeaderText(s), /Reply in this thread/);
});

test("a spend logged from the channel has no 'Next time, reply in this thread' line", () => {
  const one = format.spendReply(s, { amount: 20_000, note: "parkir", who: "Rina", date: WED, bill: false }, 0,
    { fromChannel: true } as format.ReplyOptions);
  const many = format.spendsReply(s, [
    { amount: 20_000, note: "parkir", who: "Rina", date: WED, bill: false },
    { amount: 15_000, note: "kopi", who: "Rina", date: WED, bill: false },
  ], 0, { fromChannel: true } as format.ReplyOptions);
  assert.doesNotMatch(one, /Next time|Logged from the channel/);
  assert.doesNotMatch(many, /Next time|Logged from the channel/);
});

test("'Did you mean': line 1 says what was not logged (with the mention), line 2 the question and the fix", () => {
  assert.equal(format.didYouMeanText(RINA, [{ amount: 54, note: "yomart beli sosis" }]), [
    `<@${RINA}> I did not log "54 yomart beli sosis".`,
    `Did you mean 54.000? Edit your message to "54rb".`,
  ].join("\n"));
});

test("'Did you mean': 2 unclear lines, one pair each, the mention only on the first line", () => {
  assert.equal(format.didYouMeanText(BUDI, [{ amount: 54, note: "yomart" }, { amount: 7, note: "" }]), [
    `<@${BUDI}> I did not log "54 yomart".`,
    `Did you mean 54.000? Edit your message to "54rb".`,
    `I did not log "7".`,
    `Did you mean 7.000? Edit your message to "7rb".`,
  ].join("\n"));
});

test("'Did you mean': the note is cut at 30 characters; each line is 60 characters or less as Slack shows it", () => {
  const note = "rmh embun bakmi ade. Kentang alia. Bakmi ayah. Air putih";
  const t = format.didYouMeanText(RINA, [{ amount: -999, note }]);
  assert.match(t, /^<@U07QK3M2XJN> I did not log "-999 rmh embun bakmi ade\. Kentang a"\.$/m);
  const shown = t.replaceAll(`<@${RINA}>`, "@Diani"); // a mention shows as "@Name" (the live names are Rega and Diani)
  for (const line of shown.split("\n")) assert.ok(line.length <= 60, `${line.length}: ${line}`);
});
