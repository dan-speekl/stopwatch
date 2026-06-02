import { createFileRoute, Link } from "@tanstack/react-router";
import { BarChart3 } from "lucide-react";
import { AppHeader } from "#/components/tracker/app-header.tsx";
import { CreateProjectDialog } from "#/components/tracker/create-project-dialog.tsx";
import { EntriesLog } from "#/components/tracker/entries-log.tsx";
import { ProjectsPanel } from "#/components/tracker/projects-panel.tsx";
import { StatsOverview } from "#/components/tracker/stats-overview.tsx";
import { TimerBar } from "#/components/tracker/timer-bar.tsx";
import { Button } from "#/components/ui/button.tsx";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return (
    <div className="min-h-screen pb-24">
      <AppHeader />

      <main className="page-wrap space-y-8 pt-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="island-kicker">Your workspace</p>
            <h1 className="display-title mt-1 text-3xl font-bold text-(--sea-ink) sm:text-4xl">
              Track your time
            </h1>
            <p className="mt-1 text-(--sea-ink-soft)">
              Start a stopwatch for any project and watch the hours add up.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" className="gap-2" asChild>
              <Link to="/analytics">
                <BarChart3 className="size-4" />
                View analysis
              </Link>
            </Button>
            <CreateProjectDialog />
          </div>
        </div>

        <TimerBar />

        <StatsOverview />

        <div className="grid gap-6 lg:grid-cols-2">
          <ProjectsPanel />
          <EntriesLog />
        </div>
      </main>
    </div>
  );
}
