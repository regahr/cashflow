# Changelog

Each version is a git tag. The newest is at the top.

## 0.6.1 (2026-12-05)

A fix for an edit with an unclear line.

- Before, if you edited a message and one line in it was still unclear, the bot removed all entries of that message. Now the clear lines stay logged and are updated.
- The reply to the edit counts only the logged lines. It ends with `corrected · 1 line not logged` (or `N lines not logged`).
- The bot asks "Did you mean" again only when the unclear lines changed from the version before the edit. An edit of a clear line does not ask again.
- If all lines are unclear, the entries are removed and the reply says `Removed`, as before. The bot asks "Did you mean".
- The edit code now uses a Set or a Map for its lookups, so a message with 50 lines stays fast.

## 0.6.0 (2026-12-02)

Fewer posts in the channel.

- The week close posts once for each week, on Monday. Before, it posted again every day of the week. If the Monday job does not run, Tuesday closes the week, once. A new migration marks the weeks that are already closed, so the update does not post an old close again.
- The CSV backup is a reply in the thread of the close post, with no caption.
- The 20:00 reminder stays in the day thread and mentions each person in `CASHFLOW_USER_NAMES`: "Nothing logged today. Reply here with the amount."
- "Did you mean 54.000?" is a reply under the sender's own message, mentions the sender and says how to fix it. The clear lines of the same message are logged. Before, one unclear line stopped the whole message.
- No tip line in the day header, and no "Next time, reply in this thread" line.
- Known: after a day with no log, "Tomorrow" can show too much. The bot cannot yet tell "spent 0" from "not logged yet".

## 0.5.0 (2026-11-17)

- A message with 2 or more spend lines makes one entry for each line. Each line can name its own day, so a list like `indomaret senin 13rb` / `sarapan selasa 30rb` puts each spend on the right day.
- One reply for the whole message: one line for each spend, then the count, the total and who.
- Edit the message and all its entries update. Delete it and all of them are removed.
- A message with one spend line and some plain lines is still one entry, as before.

## 0.4.0 (2026-11-17)

- A day name puts a spend on that day of this week: `sarapan senin 30rb` counts for Monday. Indonesian and English names work, anywhere in the line.
- A day name never moves a spend to a later day, or to before the start date.
- A message that names 2 different days stays on the thread's day. `kemarin` wins over a day name.

## 0.3.0 (2026-11-17)

- In a day thread, the amount can be anywhere in the line: `beli kue2 20rb` works.
- When a spend is deleted, the reply says what was removed and shows the new totals.
- A demo GIF in the README.

## 0.2.0 (2026-11-17)

- The weekday and weekend amounts are settings (`CASHFLOW_WEEKDAY_BUDGET`, `CASHFLOW_WEEKEND_BUDGET`). No code change needed.
- `npm run report` makes daily, weekly and running-total CSVs from the Monday backups.
- An example week with reports in `docs/example/`.

## 0.1.0 (2026-11-17)

- First version: one thread per day, spends as replies, an answer with what is left today.
- Overspend is paid by money saved earlier in the week, then moves to the days left, then to floating debt.
- `#bill` entries stay outside the budget. Edit or delete a message to fix an entry.
- A 20:00 reminder, a Monday week close with a CSV backup, and the `/spent` command.
