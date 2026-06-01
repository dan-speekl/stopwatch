import { Pause, Play } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { CreateProjectDialog } from "#/components/tracker/create-project-dialog.tsx";
import { Button } from "#/components/ui/button.tsx";
import { Input } from "#/components/ui/input.tsx";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "#/components/ui/select.tsx";
import { useNow } from "#/hooks/use-now.ts";
import { formatClock } from "#/lib/time.ts";
import { entryDuration } from "#/lib/tracker-stats.ts";
import {
  getRunningEntry,
  startTimer,
  stopTimer,
  updateEntry,
  useTrackerState,
} from "#/lib/tracker-store.ts";
import { cn } from "#/lib/utils.ts";

export function TimerBar() {
  const state = useTrackerState();
  const running = getRunningEntry(state);
  const now = useNow(Boolean(running));

  const [draftProjectId, setDraftProjectId] = useState<string>("");
  const [draftDescription, setDraftDescription] = useState("");

  const runningProject = running
    ? state.projects.find((p) => p.id === running.projectId)
    : undefined;

  const elapsed = running ? entryDuration(running, now) : 0;
  const accent = runningProject?.color ?? "var(--lagoon-deep)";

  function handleStart() {
    if (!draftProjectId) {
      toast.error("Pick a project to track.");
      return;
    }
    startTimer(draftProjectId, draftDescription);
    setDraftDescription("");
  }

  function handleStop() {
    if (!running) return;
    stopTimer(running.id);
    toast.success("Time entry saved.");
  }

  return (
    <section
      className="tracker-hero rise-in rounded-2xl p-6 sm:p-8"
      style={
        running
          ? { boxShadow: `0 0 0 1px ${accent}55, 0 28px 60px ${accent}26` }
          : undefined
      }
    >
      <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
        {/* Left: status + inputs */}
        <div className="min-w-0 flex-1 space-y-4">
          <div className="flex items-center gap-2">
            <span
              className={cn("size-2.5", running && "rec-dot")}
              style={{
                color: accent,
                backgroundColor: running ? accent : "var(--line)",
                borderRadius: 9999,
              }}
            />
            <span className="island-kicker">
              {running ? "Tracking now" : "Ready to track"}
            </span>
          </div>

          {running ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span
                  className="size-3 rounded-full"
                  style={{ backgroundColor: accent }}
                />
                <span className="truncate text-lg font-bold text-(--sea-ink)">
                  {runningProject?.name ?? "Unknown project"}
                </span>
                {runningProject?.client ? (
                  <span className="truncate text-sm text-(--sea-ink-soft)">
                    · {runningProject.client}
                  </span>
                ) : null}
              </div>
              <Input
                value={running.description}
                placeholder="What are you working on?"
                onChange={(e) =>
                  updateEntry(running.id, { description: e.target.value })
                }
                className="max-w-md border-transparent bg-white/55 dark:bg-white/5"
              />
            </div>
          ) : (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              {state.projects.length > 0 ? (
                <Select
                  value={draftProjectId}
                  onValueChange={setDraftProjectId}
                >
                  <SelectTrigger className="w-full bg-white/60 dark:bg-white/5 sm:w-56">
                    <SelectValue placeholder="Select project" />
                  </SelectTrigger>
                  <SelectContent>
                    {state.projects.map((project) => (
                      <SelectItem key={project.id} value={project.id}>
                        <span className="flex items-center gap-2">
                          <span
                            className="size-2.5 rounded-full"
                            style={{ backgroundColor: project.color }}
                          />
                          {project.name}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <CreateProjectDialog
                  trigger={
                    <Button variant="outline" className="gap-2">
                      Create your first project
                    </Button>
                  }
                  onCreated={setDraftProjectId}
                />
              )}
              <Input
                value={draftDescription}
                placeholder="What are you working on?"
                onChange={(e) => setDraftDescription(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleStart();
                }}
                className="max-w-md bg-white/60 dark:bg-white/5"
              />
            </div>
          )}
        </div>

        {/* Right: timer + control */}
        <div className="flex items-center gap-6">
          <div
            className="timer-display text-5xl font-bold tracking-tight sm:text-6xl"
            style={{
              color: running ? "var(--sea-ink)" : "var(--sea-ink-soft)",
            }}
          >
            {formatClock(elapsed)}
          </div>

          {running ? (
            <button
              type="button"
              onClick={handleStop}
              aria-label="Stop tracking"
              className="grid size-16 place-items-center rounded-full bg-rose-500 text-white shadow-lg shadow-rose-500/30 transition-transform hover:scale-105 active:scale-95"
            >
              <Pause className="size-7" fill="currentColor" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleStart}
              aria-label="Start tracking"
              disabled={state.projects.length === 0}
              className="grid size-16 place-items-center rounded-full text-white shadow-lg transition-transform hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
              style={{
                background:
                  "linear-gradient(165deg, var(--lagoon-deep), var(--lagoon))",
                boxShadow: "0 10px 24px rgba(94, 106, 210, 0.45)",
              }}
            >
              <Play className="size-7 translate-x-0.5" fill="currentColor" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
