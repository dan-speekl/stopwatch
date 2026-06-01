import { CalendarDays, FolderKanban, Timer, TrendingUp } from "lucide-react";
import { useNow } from "#/hooks/use-now.ts";
import { formatDuration } from "#/lib/time.ts";
import { totalThisWeek, totalToday } from "#/lib/tracker-stats.ts";
import { getRunningEntry, useTrackerState } from "#/lib/tracker-store.ts";

function StatCard({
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

export function StatsOverview() {
  const state = useTrackerState();
  const running = getRunningEntry(state);
  const now = useNow(Boolean(running), 1000);

  const today = totalToday(state, now);
  const week = totalThisWeek(state, now);

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <StatCard
        icon={<Timer className="size-4" />}
        label="Today"
        value={formatDuration(today)}
        hint={today === 0 ? "Nothing tracked yet" : "Tracked today"}
      />
      <StatCard
        icon={<CalendarDays className="size-4" />}
        label="This week"
        value={formatDuration(week)}
        hint="Mon – Sun"
      />
      <StatCard
        icon={<FolderKanban className="size-4" />}
        label="Projects"
        value={String(state.projects.length)}
        hint={
          state.projects.length === 1 ? "Active project" : "Active projects"
        }
      />
      <StatCard
        icon={<TrendingUp className="size-4" />}
        label="Entries"
        value={String(state.entries.length)}
        hint={running ? "1 running now" : "Completed sessions"}
      />
    </div>
  );
}
