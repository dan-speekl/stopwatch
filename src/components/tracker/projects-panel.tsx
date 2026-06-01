import { FolderPlus, MoreVertical, Pause, Play, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { CreateProjectDialog } from "#/components/tracker/create-project-dialog.tsx";
import { Button } from "#/components/ui/button.tsx";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "#/components/ui/dropdown-menu.tsx";
import { useNow } from "#/hooks/use-now.ts";
import { formatDuration, startOfDay } from "#/lib/time.ts";
import { totalForProject } from "#/lib/tracker-stats.ts";
import type { TrackerState } from "#/lib/tracker-store.ts";
import {
  deleteProject,
  getRunningEntry,
  type Project,
  startTimer,
  stopTimer,
  useTrackerState,
} from "#/lib/tracker-store.ts";
import { cn } from "#/lib/utils.ts";

function projectToday(state: TrackerState, projectId: string, now: number) {
  const dayStart = startOfDay(now);
  return state.entries
    .filter((e) => e.projectId === projectId && (e.endedAt ?? now) >= dayStart)
    .reduce((sum, e) => {
      const start = Math.max(e.startedAt, dayStart);
      return sum + Math.max(0, (e.endedAt ?? now) - start);
    }, 0);
}

function ProjectCard({
  project,
  state,
  now,
  isRunning,
}: {
  project: Project;
  state: TrackerState;
  now: number;
  isRunning: boolean;
}) {
  const total = totalForProject(state, project.id, now);
  const today = projectToday(state, project.id, now);

  return (
    <div
      className={cn(
        "feature-card group relative flex items-center gap-3.5 rounded-xl border border-(--line) p-3.5 transition-all",
      )}
      style={
        isRunning
          ? {
              boxShadow: `0 0 0 1.5px ${project.color}, 0 10px 26px ${project.color}22`,
            }
          : undefined
      }
    >
      <span
        className="h-12 w-1.5 shrink-0 rounded-full"
        style={{ backgroundColor: project.color }}
      />

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate font-bold text-(--sea-ink)">
            {project.name}
          </span>
          {isRunning ? (
            <span
              className="rec-dot inline-block size-2 rounded-full"
              style={{ color: project.color, backgroundColor: project.color }}
            />
          ) : null}
        </div>
        <div className="truncate text-sm text-(--sea-ink-soft)">
          {project.client || "No client"}
        </div>
      </div>

      <div className="hidden text-right sm:block">
        <div className="tnum font-semibold text-(--sea-ink)">
          {formatDuration(total)}
        </div>
        <div className="text-xs text-(--sea-ink-soft)">
          {formatDuration(today)} today
        </div>
      </div>

      {isRunning ? (
        <button
          type="button"
          aria-label={`Stop ${project.name}`}
          onClick={() => {
            stopTimer();
            toast.success("Time entry saved.");
          }}
          className="grid size-10 shrink-0 place-items-center rounded-full bg-rose-500 text-white shadow-md shadow-rose-500/30 transition-transform hover:scale-105 active:scale-95"
        >
          <Pause className="size-4" fill="currentColor" />
        </button>
      ) : (
        <button
          type="button"
          aria-label={`Start ${project.name}`}
          onClick={() => startTimer(project.id)}
          className="grid size-10 shrink-0 place-items-center rounded-full border border-(--line) bg-white/70 text-(--lagoon-deep) shadow-sm transition-all hover:scale-105 hover:border-(--lagoon-deep) active:scale-95 dark:bg-white/5"
        >
          <Play className="size-4 translate-x-0.5" fill="currentColor" />
        </button>
      )}

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            className="shrink-0 text-(--sea-ink-soft)"
            aria-label="Project options"
          >
            <MoreVertical className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem
            variant="destructive"
            onClick={() => {
              deleteProject(project.id);
              toast.success(`Deleted “${project.name}”.`);
            }}
          >
            <Trash2 className="size-4" />
            Delete project
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export function ProjectsPanel() {
  const state = useTrackerState();
  const running = getRunningEntry(state);
  const now = useNow(Boolean(running), 1000);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-(--sea-ink)">Projects</h2>
        <CreateProjectDialog
          trigger={
            <Button variant="outline" size="sm" className="gap-2">
              <FolderPlus className="size-4" />
              New
            </Button>
          }
        />
      </div>

      {state.projects.length === 0 ? (
        <div className="feature-card flex flex-col items-center gap-3 rounded-xl border border-dashed border-(--line) p-10 text-center">
          <span className="grid size-12 place-items-center rounded-xl bg-(--chip-bg) text-(--lagoon-deep)">
            <FolderPlus className="size-5" />
          </span>
          <div>
            <p className="font-semibold text-(--sea-ink)">No projects yet</p>
            <p className="text-sm text-(--sea-ink-soft)">
              Create a project to start tracking your time.
            </p>
          </div>
          <CreateProjectDialog />
        </div>
      ) : (
        <div className="space-y-3">
          {state.projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              state={state}
              now={now}
              isRunning={running?.projectId === project.id}
            />
          ))}
        </div>
      )}
    </div>
  );
}
