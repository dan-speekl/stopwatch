import { startOfDay, startOfWeek } from "#/lib/time.ts";
import type { Project, TimeEntry, TrackerState } from "#/lib/tracker-store.ts";

export function entryDuration(entry: TimeEntry, now: number): number {
  return Math.max(0, (entry.endedAt ?? now) - entry.startedAt);
}

export function totalForProject(
  state: TrackerState,
  projectId: string,
  now: number,
): number {
  return state.entries
    .filter((e) => e.projectId === projectId)
    .reduce((sum, e) => sum + entryDuration(e, now), 0);
}

export function totalInRange(
  state: TrackerState,
  from: number,
  now: number,
): number {
  return state.entries.reduce((sum, e) => {
    const end = e.endedAt ?? now;
    // Count overlap of [startedAt, end] with [from, now].
    const start = Math.max(e.startedAt, from);
    const clampedEnd = Math.min(end, now);
    return sum + Math.max(0, clampedEnd - start);
  }, 0);
}

export function totalToday(state: TrackerState, now: number): number {
  return totalInRange(state, startOfDay(now), now);
}

export function totalThisWeek(state: TrackerState, now: number): number {
  return totalInRange(state, startOfWeek(now), now);
}

export function projectById(
  state: TrackerState,
  id: string,
): Project | undefined {
  return state.projects.find((p) => p.id === id);
}

/** Entries sorted newest-first, grouped by calendar day. */
export function groupEntriesByDay(
  entries: TimeEntry[],
): { day: number; entries: TimeEntry[] }[] {
  const sorted = [...entries].sort((a, b) => b.startedAt - a.startedAt);
  const groups = new Map<number, TimeEntry[]>();
  for (const entry of sorted) {
    const day = startOfDay(entry.startedAt);
    const bucket = groups.get(day);
    if (bucket) bucket.push(entry);
    else groups.set(day, [entry]);
  }
  return [...groups.entries()]
    .sort((a, b) => b[0] - a[0])
    .map(([day, dayEntries]) => ({ day, entries: dayEntries }));
}
