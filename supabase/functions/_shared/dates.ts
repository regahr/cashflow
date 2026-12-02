// All dates are calendar dates in Asia/Jakarta (WIB, UTC+7, no daylight saving), as "YYYY-MM-DD".

const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export function wibDate(epochMs: number): string {
  return new Date(epochMs + WIB_OFFSET_MS).toISOString().slice(0, 10);
}

/** Slack ts ("1700000000.000100") to WIB date. */
export function slackTsToWibDate(ts: string): string {
  return wibDate(Math.floor(parseFloat(ts) * 1000));
}

function toUtcMs(date: string): number {
  return Date.parse(date + "T00:00:00Z");
}

export function addDays(date: string, n: number): string {
  return new Date(toUtcMs(date) + n * DAY_MS).toISOString().slice(0, 10);
}

/** Monday = 0 ... Sunday = 6. */
export function dayIndex(date: string): number {
  return (new Date(toUtcMs(date)).getUTCDay() + 6) % 7;
}

export function weekStart(date: string): string {
  return addDays(date, -dayIndex(date));
}

/**
 * The date a spend counts for. "kemarin" = the day before. A day name = that day of this week,
 * if it is not later than `day` and not before `start`. Otherwise `day`.
 */
export function logDate(day: string, p: { daysBack: number; weekday: number | null }, start = ""): string {
  if (p.daysBack) return addDays(day, -p.daysBack);
  if (p.weekday === null || p.weekday > dayIndex(day)) return day;
  const d = addDays(weekStart(day), p.weekday);
  return d < start ? day : d;
}

export function daysBetween(a: string, b: string): number {
  return Math.round((toUtcMs(b) - toUtcMs(a)) / DAY_MS);
}

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function dayName(date: string): string {
  return DAY_NAMES[dayIndex(date)];
}

/** "Mon 16 Nov" */
export function shortDate(date: string): string {
  const [, m, d] = date.split("-").map(Number);
  return `${dayName(date)} ${d} ${MONTHS[m - 1]}`;
}

/**
 * The day that CASHFLOW_TEST_TODAY gives, or null for the real clock. Only the local test uses it, and the local test
 * always sets SLACK_API_BASE (the mock Slack). Without SLACK_API_BASE the value is ignored, with a warning to log.
 */
export function testDay(testToday: string | undefined, slackApiBase: string | undefined): { day: string | null; warning: string | null } {
  if (!testToday) return { day: null, warning: null };
  if (!slackApiBase) return { day: null, warning: "CASHFLOW_TEST_TODAY is set but SLACK_API_BASE is not: ignored, the real clock is used" };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(testToday)) throw new Error(`bad CASHFLOW_TEST_TODAY ${testToday}`);
  return { day: testToday, warning: null };
}
