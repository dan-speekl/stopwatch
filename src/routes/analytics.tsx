import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  BarChart3,
  CalendarDays,
  Clock,
  TrendingUp,
} from "lucide-react";
import { useMemo, useState } from "react";
import { AnalyticsChart } from "#/components/tracker/analytics-chart.tsx";
import { AppHeader } from "#/components/tracker/app-header.tsx";
import { ProjectBreakdown } from "#/components/tracker/project-breakdown.tsx";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "#/components/ui/select.tsx";
import { useNow } from "#/hooks/use-now.ts";
import { formatDuration } from "#/lib/time.ts";
import {
  analyzePeriod,
  formatHoursLabel,
  PERIOD_OPTIONS,
  type PeriodPreset,
} from "#/lib/tracker-analytics.ts";
import { getRunningEntry, useTrackerState } from "#/lib/tracker-store.ts";

export const Route = createFileRoute("/analytics")({
  component: AnalyticsPage,
});

function SummaryCard({
  icon,
  label,
  value,
  hint,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="feature-card rounded-xl border border-(--line) p-5">
      <div className="flex items-center justify-between">
        <span className="island-kicker">{label}</span>
        <span className="grid size-9 place-items-center rounded-lg bg-(--chip-bg) text-(--lagoon-deep)">
          {icon}
        </span>
      </div>
      <div className="mt-3 tnum text-3xl font-extrabold text-(--sea-ink)">
        {value}
      </div>
      {hint ? (
        <div className="mt-1 text-sm text-(--sea-ink-soft)">{hint}</div>
      ) : null}
    </div>
  );
}

function AnalyticsPage() {
  const state = useTrackerState();
  const running = getRunningEntry(state);
  const now = useNow(Boolean(running), 1000);
  const [period, setPeriod] = useState<PeriodPreset>("30d");

  const analysis = useMemo(
    () => analyzePeriod(state, period, now),
    [state, period, now],
  );

  return (
    <div className="min-h-screen pb-24">
      <AppHeader />

      <main className="page-wrap space-y-8 pt-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Link
              to="/"
              className="mb-3 inline-flex items-center gap-2 text-sm text-(--sea-ink-soft) transition-colors hover:text-(--sea-ink)"
            >
              <ArrowLeft className="size-4" />
              Back to tracker
            </Link>
            <p className="island-kicker">Time analysis</p>
            <h1 className="display-title mt-1 text-3xl font-bold text-(--sea-ink) sm:text-4xl">
              Breakdown
            </h1>
            <p className="mt-1 text-(--sea-ink-soft)">
              Daily tracked time split by project for the selected period.
            </p>
          </div>

          <Select
            value={period}
            onValueChange={(value) => setPeriod(value as PeriodPreset)}
          >
            <SelectTrigger className="w-full bg-(--surface) sm:w-52">
              <SelectValue placeholder="Select period" />
            </SelectTrigger>
            <SelectContent>
              {PERIOD_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <SummaryCard
            icon={<Clock className="size-4" />}
            label="Total tracked"
            value={formatDuration(analysis.totalMs)}
            hint={analysis.range.label}
          />
          <SummaryCard
            icon={<CalendarDays className="size-4" />}
            label="Active days"
            value={String(analysis.activeDays)}
            hint={`of ${analysis.chartData.length} days`}
          />
          <SummaryCard
            icon={<TrendingUp className="size-4" />}
            label="Daily average"
            value={formatDuration(analysis.averageMsPerDay)}
            hint="Across selected period"
          />
          <SummaryCard
            icon={<BarChart3 className="size-4" />}
            label="Busiest day"
            value={
              analysis.busiestDay
                ? formatDuration(analysis.busiestDay.totalMs)
                : "—"
            }
            hint={analysis.busiestDay?.label ?? "No activity yet"}
          />
        </div>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <section className="island-shell rounded-2xl p-5 sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-(--sea-ink)">
                  Daily breakdown
                </h2>
                <p className="text-sm text-(--sea-ink-soft)">
                  Stacked hours by project for each day.
                </p>
              </div>
              <span className="island-kicker hidden sm:inline">
                {formatHoursLabel(analysis.totalHours)} total
              </span>
            </div>
            <AnalyticsChart
              data={analysis.chartData}
              projects={state.projects}
            />
          </section>

          <section className="island-shell rounded-2xl p-5 sm:p-6">
            <div className="mb-5">
              <h2 className="text-lg font-bold text-(--sea-ink)">By project</h2>
              <p className="text-sm text-(--sea-ink-soft)">
                Share of tracked time in this period.
              </p>
            </div>
            <ProjectBreakdown
              summaries={analysis.projectSummaries}
              totalMs={analysis.totalMs}
            />
          </section>
        </div>
      </main>
    </div>
  );
}
