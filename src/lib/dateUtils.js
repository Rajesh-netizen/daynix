// =========================================================
// dateUtils.js — real-time, timezone-aware date helpers
// All functions operate in the user's LOCAL timezone.
// =========================================================

/** Return a Date set to local-midnight today. */
export function today() {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}

/** Convert a Date to 'YYYY-MM-DD' using LOCAL components (not UTC). */
export function toDateKey(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** Parse 'YYYY-MM-DD' into a local-midnight Date. */
export function fromDateKey(key) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** True if two Dates fall on the same local calendar day. */
export function isSameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

/** True if `date` is strictly before `reference` (both at day granularity). */
export function isBeforeDay(date, reference) {
  const a = new Date(date); a.setHours(0,0,0,0)
  const b = new Date(reference); b.setHours(0,0,0,0)
  return a.getTime() < b.getTime()
}

/** True if `date` is strictly after `reference` (both at day granularity). */
export function isAfterDay(date, reference) {
  const a = new Date(date); a.setHours(0,0,0,0)
  const b = new Date(reference); b.setHours(0,0,0,0)
  return a.getTime() > b.getTime()
}

/** Days in a given month (handles leap years automatically). */
export function daysInMonth(year, monthIndex /* 0-11 */) {
  return new Date(year, monthIndex + 1, 0).getDate()
}

/**
 * Build a 6×7 calendar matrix for a given month.
 * Each cell: { date: Date, key: 'YYYY-MM-DD', inMonth: boolean }
 * Week starts on Sunday (matches spec: SUN MON TUE WED THU FRI SAT).
 */
export function buildCalendarMatrix(year, monthIndex) {
  const first = new Date(year, monthIndex, 1)
  const startWeekday = first.getDay() // 0 = Sunday
  const totalDays = daysInMonth(year, monthIndex)

  const cells = []

  // Leading days from previous month
  for (let i = startWeekday; i > 0; i--) {
    const d = new Date(year, monthIndex, 1 - i)
    cells.push({ date: d, key: toDateKey(d), inMonth: false })
  }

  // Days of current month
  for (let day = 1; day <= totalDays; day++) {
    const d = new Date(year, monthIndex, day)
    cells.push({ date: d, key: toDateKey(d), inMonth: true })
  }

  // Trailing days to complete 6 rows (42 cells) for stable layout
  let nextMonthDay = 1
  while (cells.length < 42) {
    const d = new Date(year, monthIndex + 1, nextMonthDay++)
    cells.push({ date: d, key: toDateKey(d), inMonth: false })
  }

  return cells
}

/** Weekday labels for header row. */
export const WEEKDAY_LABELS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

const DAY_NAMES = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
]

/** "November 2026" */
export function formatMonthYear(date) {
  return `${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`
}

/** "Monday, 9 November 2026" */
export function formatFullDate(date) {
  const day = DAY_NAMES[date.getDay()]
  const d = date.getDate()
  const m = MONTH_NAMES[date.getMonth()]
  const y = date.getFullYear()
  return `${day}, ${d} ${m} ${y}`
}

/** "09:42:17" */
export function formatTime(date) {
  const hh = String(date.getHours()).padStart(2, '0')
  const mm = String(date.getMinutes()).padStart(2, '0')
  const ss = String(date.getSeconds()).padStart(2, '0')
  return `${hh}:${mm}:${ss}`
}

/** "09:42" */
export function formatTimeShort(date) {
  const hh = String(date.getHours()).padStart(2, '0')
  const mm = String(date.getMinutes()).padStart(2, '0')
  return `${hh}:${mm}`
}

/**
 * Return {start, end} date keys for a month.
 * Used for efficient completion queries.
 */
export function monthRange(year, monthIndex) {
  const start = new Date(year, monthIndex, 1)
  const end = new Date(year, monthIndex + 1, 0)
  return { startKey: toDateKey(start), endKey: toDateKey(end) }
}

/** Add/subtract months safely, returning a new Date on the 1st. */
export function shiftMonth(date, delta) {
  return new Date(date.getFullYear(), date.getMonth() + delta, 1)
}

/**
 * Guard: is `key` a valid "markable" date (not in the future relative to
 * the user's local today)?
 */
export function isMarkableDateKey(key) {
  return key <= toDateKey(today())
}