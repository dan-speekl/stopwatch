import { startOfDay, startOfWeek, toDecimalHours } from "#/lib/time.ts";
import type { Project, TimeEntry, TrackerState } from "#/lib/tracker-store.ts";

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const MS_PER_HOUR = 60 * 60 * 1000;

export type PeriodPreset = "7d" | "14d" | "30d" | "90d" | "week" | "month";

export type PeriodRange = {
  from: number;
  to: number;
  preset: PeriodPreset;
  label: string;
};

export type DailyChartRow = {
  day: number;
  label: string;
  totalMs: number;
  totalHours: number;
  [projectId: string]: number | string;
};

export function getProjectHours(row: DailyChartRow, projectId: string): number {
  const value = row[projectId];
  return typeof value === "number" ? value : 0;
}

export type ProjectPeriodSummary = {
  project: Project;
  totalMs: number;
  totalHours: number;
  share: number;
  entryCount: number;
};

export type PeriodAnalysis = {
  range: PeriodRange;
  chartData: DailyChartRow[];
  projectSummaries: ProjectPeriodSummary[];
  totalMs: number;
  totalHours: number;
  activeDays: number;
  averageMsPerDay: number;
  busiestDay: { day: number; label: string; totalMs: number } | null;
};

export const PERIOD_OPTIONS: {
  value: PeriodPreset;
  label: string;
}[] = [
  { value: "7d", label: "Last 7 days" },
  { value: "14d", label: "Last 14 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "90d", label: "Last 90 days" },
  { value: "week", label: "This week" },
  { value: "month", label: "This month" },
];

function startOfMonth(timestamp: number): number {
  const date = new Date(timestamp);
  date.setDate(1);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

function endOfDay(timestamp: number): number {
  return startOfDay(timestamp) + MS_PER_DAY - 1;
}

function formatChartDayLabel(day: number): string {
  return new Date(day).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

function formatLongDayLabel(day: number): string {
  return new Date(day).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function getPeriodRange(
  preset: PeriodPreset,
  now = Date.now(),
): PeriodRange {
  const todayStart = startOfDay(now);
  const todayEnd = endOfDay(now);

  switch (preset) {
    case "7d":
      return {
        preset,
        label: "Last 7 days",
        from: todayStart - 6 * MS_PER_DAY,
        to: todayEnd,
      };
    case "14d":
      return {
        preset,
        label: "Last 14 days",
        from: todayStart - 13 * MS_PER_DAY,
        to: todayEnd,
      };
    case "30d":
      return {
        preset,
        label: "Last 30 days",
        from: todayStart - 29 * MS_PER_DAY,
        to: todayEnd,
      };
    case "90d":
      return {
        preset,
        label: "Last 90 days",
        from: todayStart - 89 * MS_PER_DAY,
        to: todayEnd,
      };
    case "week":
      return {
        preset,
        label: "This week",
        from: startOfWeek(now),
        to: todayEnd,
      };
    case "month":
      return {
        preset,
        label: "This month",
        from: startOfMonth(now),
        to: todayEnd,
      };
  }
}

function overlapMs(
  entry: TimeEntry,
  rangeStart: number,
  rangeEnd: number,
  now: number,
): number {
  const end = entry.endedAt ?? now;
  const start = Math.max(entry.startedAt, rangeStart);
  const clampedEnd = Math.min(end, rangeEnd);
  return Math.max(0, clampedEnd - start);
}

function eachDayInRange(from: number, to: number): number[] {
  const days: number[] = [];
  for (let day = startOfDay(from); day <= startOfDay(to); day += MS_PER_DAY) {
    days.push(day);
  }
  return days;
}

function msToChartHours(ms: number): number {
  return Math.round((ms / MS_PER_HOUR) * 100) / 100;
}

export function analyzePeriod(
  state: TrackerState,
  preset: PeriodPreset,
  now = Date.now(),
): PeriodAnalysis {
  const range = getPeriodRange(preset, now);
  const days = eachDayInRange(range.from, range.to);
  const projectMap = new Map(
    state.projects.map((project) => [project.id, project]),
  );

  const chartData: DailyChartRow[] = days.map((day) => {
    const dayEnd = endOfDay(day);
    const row: DailyChartRow = {
      day,
      label: formatChartDayLabel(day),
      totalMs: 0,
      totalHours: 0,
    };

    for (const project of state.projects) {
      row[project.id] = 0;
    }

    for (const entry of state.entries) {
      const ms = overlapMs(entry, day, dayEnd, now);
      if (ms === 0) continue;
      row[entry.projectId] = getProjectHours(row, entry.projectId) + ms;
      row.totalMs += ms;
    }

    for (const project of state.projects) {
      const ms = getProjectHours(row, project.id);
      row[project.id] = msToChartHours(ms);
    }
    row.totalHours = msToChartHours(row.totalMs);

    return row;
  });

  const projectTotals = new Map<string, number>();
  const projectEntryCounts = new Map<string, number>();

  for (const entry of state.entries) {
    const ms = overlapMs(entry, range.from, range.to, now);
    if (ms === 0) continue;
    projectTotals.set(
      entry.projectId,
      (projectTotals.get(entry.projectId) ?? 0) + ms,
    );
    projectEntryCounts.set(
      entry.projectId,
      (projectEntryCounts.get(entry.projectId) ?? 0) + 1,
    );
  }

  const totalMs = chartData.reduce((sum, row) => sum + row.totalMs, 0);
  const activeDays = chartData.filter((row) => row.totalMs > 0).length;
  const busiestDayRow = chartData.reduce<DailyChartRow | null>((best, row) => {
    if (!best || row.totalMs > best.totalMs) return row;
    return best;
  }, null);

  const projectSummaries: ProjectPeriodSummary[] = [...projectTotals.entries()]
    .map(([projectId, ms]) => {
      const project = projectMap.get(projectId);
      if (!project) return null;
      return {
        project,
        totalMs: ms,
        totalHours: toDecimalHours(ms),
        share: totalMs > 0 ? ms / totalMs : 0,
        entryCount: projectEntryCounts.get(projectId) ?? 0,
      };
    })
    .filter((item): item is ProjectPeriodSummary => item !== null)
    .sort((a, b) => b.totalMs - a.totalMs);

  return {
    range,
    chartData,
    projectSummaries,
    totalMs,
    totalHours: toDecimalHours(totalMs),
    activeDays,
    averageMsPerDay: days.length > 0 ? totalMs / days.length : 0,
    busiestDay: busiestDayRow?.totalMs
      ? {
          day: busiestDayRow.day,
          label: formatLongDayLabel(busiestDayRow.day),
          totalMs: busiestDayRow.totalMs,
        }
      : null,
  };
}

export function formatHoursLabel(hours: number): string {
  if (hours === 0) return "0h";
  if (hours < 1) return `${Math.round(hours * 60)}m`;
  return `${hours.toFixed(hours % 1 === 0 ? 0 : 1)}h`;
}

export function formatShare(share: number): string {
  return `${Math.round(share * 100)}%`;
}
