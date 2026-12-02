-- The week close runs once for each week, not once for each day.
-- The function now guards the close with job_runs (kind 'week-close', run_on = the Monday of the closed week).
-- The old guard was (kind 'close', run_on = the day of the run), so the close posted again every day.
--
-- Seed: each old 'close' row means that the close of the week before its day was posted.
-- Write that as a 'week-close' row, so a deploy in the middle of a week does not post that close again.
-- Idempotent: a second run adds 0 rows. With no old rows (a new install), it adds 0 rows.
-- The old 'close' rows stay as they are (history). Nothing reads them after this change.
-- To reverse: delete from public.job_runs where kind = 'week-close'; and deploy the old function.

insert into public.job_runs (kind, run_on)
select distinct 'week-close', date_trunc('week', (run_on - 7)::timestamp)::date
from public.job_runs
where kind = 'close'
on conflict (kind, run_on) do nothing;
