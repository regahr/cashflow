// Pure helpers for an edited message. Lookups use a Set or a Map, so the work stays linear in the number of lines.

export interface RowLike { source_key: string; spent_on: string; amount: number | string; note: string; bill: boolean }

const sig = (r: RowLike) => [r.source_key, r.spent_on, Number(r.amount), r.note, r.bill].join("|");

/** True when the live rows are exactly the rows the edited text gives (for example Slack marks a parent "changed" when a thread reply is added). */
export function rowsUnchanged(live: RowLike[], next: RowLike[]): boolean {
  if (live.length !== next.length) return false;
  const have = new Set(live.map(sig));
  return next.every((n) => have.has(sig(n)));
}

/** The ids of the live rows whose key is not in `keys`. */
export function goneRowIds(live: { id: string; source_key: string }[], keys: Iterable<string>): string[] {
  const keep = new Set(keys);
  return live.filter((r) => !keep.has(r.source_key)).map((r) => r.id);
}

/** One signature for each unclear line: the line index, the amount and the note. */
export function unclearSigs(items: { needsConfirm: boolean; amount: number; note: string }[]): string[] {
  return items.flatMap((p, i) => p.needsConfirm ? [`${i}|${p.amount}|${p.note.trim()}`] : []);
}

/** True when the unclear lines did not change. No previous version (null) counts as changed, so the bot asks. */
export function sameUnclear(previous: string[] | null, now: string[]): boolean {
  if (previous === null || previous.length !== now.length) return false;
  const have = new Set(previous);
  return now.every((s) => have.has(s));
}
