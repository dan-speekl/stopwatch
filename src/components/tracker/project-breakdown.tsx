import { formatDuration } from "#/lib/time.ts";
import type { ProjectPeriodSummary } from "#/lib/tracker-analytics.ts";
import { formatShare } from "#/lib/tracker-analytics.ts";

type ProjectBreakdownProps = {
  summaries: ProjectPeriodSummary[];
  totalMs: number;
};

export function ProjectBreakdown({
  summaries,
  totalMs,
}: ProjectBreakdownProps) {
  if (summaries.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-(--line) p-8 text-center text-sm text-(--sea-ink-soft)">
        No project activity in this period.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {summaries.map((summary) => (
        <div
          key={summary.project.id}
          className="rounded-xl border border-(--line) bg-(--surface) p-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: summary.project.color }}
                />
                <span className="truncate font-semibold text-(--sea-ink)">
                  {summary.project.name}
                </span>
              </div>
              {summary.project.client ? (
                <div className="mt-0.5 truncate text-xs text-(--sea-ink-soft)">
                  {summary.project.client}
                </div>
              ) : null}
            </div>
            <div className="text-right">
              <div className="tnum font-semibold text-(--sea-ink)">
                {formatDuration(summary.totalMs)}
              </div>
              <div className="text-xs text-(--sea-ink-soft)">
                {formatShare(summary.share)} of period
              </div>
            </div>
          </div>

          <div className="mt-3 h-2 overflow-hidden rounded-full bg-(--chip-bg)">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${Math.max(summary.share * 100, summary.totalMs > 0 ? 2 : 0)}%`,
                backgroundColor: summary.project.color,
              }}
            />
          </div>

          <div className="mt-2 flex items-center justify-between text-xs text-(--sea-ink-soft)">
            <span>
              {summary.entryCount}{" "}
              {summary.entryCount === 1 ? "entry" : "entries"}
            </span>
            <span>{summary.totalHours}h total</span>
          </div>
        </div>
      ))}

      <div className="flex items-center justify-between rounded-lg bg-(--chip-bg) px-4 py-3 text-sm">
        <span className="font-medium text-(--sea-ink)">Period total</span>
        <span className="tnum font-semibold text-(--sea-ink)">
          {formatDuration(totalMs)}
        </span>
      </div>
    </div>
  );
}
