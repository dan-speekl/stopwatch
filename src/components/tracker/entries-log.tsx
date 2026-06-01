import { Clock, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button.tsx";
import { useNow } from "#/hooks/use-now.ts";
import {
  formatClock,
  formatDayLabel,
  formatDuration,
  formatTimeOfDay,
} from "#/lib/time.ts";
import {
  entryDuration,
  groupEntriesByDay,
  projectById,
} from "#/lib/tracker-stats.ts";
import type { TrackerState } from "#/lib/tracker-store.ts";
import {
  deleteEntry,
  getRunningEntry,
  type TimeEntry,
  useTrackerState,
} from "#/lib/tracker-store.ts";

function EntryRow({
  entry,
  state,
  now,
}: {
  entry: TimeEntry;
  state: TrackerState;
  now: number;
}) {
  const project = projectById(state, entry.projectId);
  const isRunning = entry.endedAt === null;
  const duration = entryDuration(entry, now);

  return (
    <div className="group flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-(--link-bg-hover)">
      <span
        className="size-2.5 shrink-0 rounded-full"
        style={{ backgroundColor: project?.color ?? "var(--line)" }}
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-sm font-semibold text-(--sea-ink)">
            {project?.name ?? "Deleted project"}
          </span>
          {isRunning ? (
            <span className="rounded-full bg-rose-500/12 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-rose-500">
              Running
            </span>
          ) : null}
        </div>
        <div className="truncate text-xs text-(--sea-ink-soft)">
          {entry.description || "No description"}
        </div>
      </div>

      <div className="hidden text-xs text-(--sea-ink-soft) sm:block">
        {formatTimeOfDay(entry.startedAt)}
        {" – "}
        {entry.endedAt ? formatTimeOfDay(entry.endedAt) : "now"}
      </div>

      <div className="tnum w-20 text-right text-sm font-semibold text-(--sea-ink)">
        {formatClock(duration)}
      </div>

      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Delete entry"
        disabled={isRunning}
        className="shrink-0 text-(--sea-ink-soft) opacity-0 transition-opacity hover:text-rose-500 group-hover:opacity-100 disabled:hidden"
        onClick={() => {
          deleteEntry(entry.id);
          toast.success("Entry deleted.");
        }}
      >
        <Trash2 className="size-4" />
      </Button>
    </div>
  );
}

export function EntriesLog() {
  const state = useTrackerState();
  const running = getRunningEntry(state);
  const now = useNow(Boolean(running), 1000);

  const groups = groupEntriesByDay(state.entries);

  return (
    <div className="island-shell rounded-2xl p-5 sm:p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold text-(--sea-ink)">Activity</h2>
        <span className="island-kicker">Time entries</span>
      </div>

      {groups.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-12 text-center">
          <span className="grid size-12 place-items-center rounded-xl bg-(--chip-bg) text-(--lagoon-deep)">
            <Clock className="size-5" />
          </span>
          <p className="font-semibold text-(--sea-ink)">No activity yet</p>
          <p className="text-sm text-(--sea-ink-soft)">
            Start the timer to log your first time entry.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {groups.map((group) => {
            const dayTotal = group.entries.reduce(
              (sum, e) => sum + entryDuration(e, now),
              0,
            );
            return (
              <div key={group.day}>
                <div className="mb-1 flex items-center justify-between px-3">
                  <span className="text-sm font-bold text-(--sea-ink)">
                    {formatDayLabel(group.day)}
                  </span>
                  <span className="tnum text-xs font-semibold text-(--sea-ink-soft)">
                    {formatDuration(dayTotal)}
                  </span>
                </div>
                <div className="space-y-0.5">
                  {group.entries.map((entry) => (
                    <EntryRow
                      key={entry.id}
                      entry={entry}
                      state={state}
                      now={now}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
