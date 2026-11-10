// =========================================================
// streaks.js — pure functions for streak & progress stats
// Inputs are arrays of 'YYYY-MM-DD' strings (local calendar days).
// =========================================================

import { toDateKey, today, fromDateKey } from './dateUtils'

/** Sort ascending + dedupe. */
function normalize(keys) {
  return Array.from(new Set(keys)).sort()
}

/**
 * Compute the current streak ending today or yesterday.
 * - If today is marked → streak counts back from today.
 * - Else if yesterday is marked → streak counts back from yesterday
 *   (this is the "not broken yet" grace window — the user still has
 *   today to keep the streak alive).
 * - Else → 0.
 */
export function currentStreak(dateKeys) {
  const sorted = normalize(dateKeys)
  if (sorted.length === 0) return 0

  const set = new Set(sorted)
  const t = today()
  const todayKey = toDateKey(t)

  const yesterday = new Date(t)
  yesterday.setDate(yesterday.getDate() - 1)
  const yesterdayKey = toDateKey(yesterday)

  // Anchor: today if marked, else yesterday if marked, else 0
  let anchor
  if (set.has(todayKey)) anchor = t
  else if (set.has(yesterdayKey)) anchor = yesterday
  else return 0

  let count = 0
  const cursor = new Date(anchor)
  while (set.has(toDateKey(cursor))) {
    count++
    cursor.setDate(cursor.getDate() - 1)
  }
  return count
}

/**
 * Compute the longest streak anywhere in the history.
 * Walks the sorted keys and counts consecutive calendar days.
 */
export function longestStreak(dateKeys) {
  const sorted = normalize(dateKeys)
  if (sorted.length === 0) return 0

  let best = 1
  let run = 1

  for (let i = 1; i < sorted.length; i++) {
    const prev = fromDateKey(sorted[i - 1])
    const curr = fromDateKey(sorted[i])
    const diffDays = Math.round((curr - prev) / 86_400_000)

    if (diffDays === 1) {
      run++
      if (run > best) best = run
    } else if (diffDays > 1) {
      run = 1
    }
    // diffDays === 0 can't happen (deduped)
  }
  return best
}

/** Total completed days across all history. */
export function totalCompleted(dateKeys) {
  return new Set(dateKeys).size
}

/**
 * Per-month summary: { count, daysInMonth, percentage }.
 * `percentage` is rounded to nearest integer (0–100).
 */
export function monthlyProgress(dateKeys, year, monthIndex) {
  const prefix = `${year}-${String(monthIndex + 1).padStart(2, '0')}-`
  const count = new Set(
    dateKeys.filter((k) => k.startsWith(prefix))
  ).size

  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate()
  const percentage = daysInMonth === 0
    ? 0
    : Math.round((count / daysInMonth) * 100)

  return { count, daysInMonth, percentage }
}

/**
 * Aggregate stats for a single tracker given all its completion keys.
 */
export function computeTrackerStats(dateKeys, year, monthIndex) {
  return {
    current: currentStreak(dateKeys),
    longest: longestStreak(dateKeys),
    total: totalCompleted(dateKeys),
    month: monthlyProgress(dateKeys, year, monthIndex),
  }
}