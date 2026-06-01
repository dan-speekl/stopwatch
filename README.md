# Stopwatch

Stopwatch is a modern project time tracker built with TanStack Start, React, Tailwind CSS, and shadcn/ui. It lets you create multiple projects, start and stop a live stopwatch for each project, and review tracked work in a clean Linear-inspired interface.

## Features

- Create projects with client names, preset colors, or a custom color.
- Start and stop one active timer at a time.
- Add or edit the active time entry description while tracking.
- Review daily activity grouped by date.
- See totals for today, this week, project count, and entry count.
- Track total and daily time per project.
- Delete projects and completed entries.
- Persist all data locally in `localStorage`.
- Switch between dark and light themes, with dark mode as the default.

## Tech Stack

- [TanStack Start](https://tanstack.com/start) for the app framework
- [TanStack Router](https://tanstack.com/router) for file-based routing
- [React 19](https://react.dev/) for UI
- [Tailwind CSS v4](https://tailwindcss.com/) for styling
- [shadcn/ui](https://ui.shadcn.com/) for accessible UI primitives
- [Lucide React](https://lucide.dev/) for icons
- [Biome](https://biomejs.dev/) for linting and formatting
- [Vitest](https://vitest.dev/) for tests

## Getting Started

Install dependencies:

```bash
pnpm install
```

Start the development server:

```bash
pnpm dev
```

The app runs at:

```bash
http://localhost:3000
```

## Available Scripts

```bash
pnpm dev
```

Runs the Vite dev server on port `3000`.

```bash
pnpm build
```

Builds the app for production.

```bash
pnpm preview
```

Previews the production build locally.

```bash
pnpm lint
```

Runs Biome lint checks.

```bash
pnpm format
```

Formats files with Biome.

```bash
pnpm check
```

Runs Biome checks.

```bash
pnpm test
```

Runs the Vitest test suite.

## Project Structure

```text
src/
  components/
    tracker/        App-specific tracker UI
    ui/             shadcn/ui components
  hooks/            Shared React hooks
  lib/              Time utilities, tracker store, and stats helpers
  routes/           TanStack Router routes
  styles.css        Global theme and app styling
```

## Core Files

- `src/routes/index.tsx` assembles the main dashboard.
- `src/components/tracker/timer-bar.tsx` contains the live stopwatch control.
- `src/components/tracker/create-project-dialog.tsx` handles project creation and color selection.
- `src/components/tracker/projects-panel.tsx` renders project cards and quick start/stop actions.
- `src/components/tracker/entries-log.tsx` renders the tracked activity feed.
- `src/lib/tracker-store.ts` contains the localStorage-backed data store and mutations.
- `src/lib/tracker-stats.ts` contains duration and grouping helpers.
- `src/lib/time.ts` contains formatting helpers for clocks, durations, and dates.

## Data Storage

Stopwatch stores project and time-entry data in the browser using `localStorage` under the key:

```text
stopwatch.tracker.v1
```

No backend or account is required. Clearing browser storage resets the app data.

## Deployment

This project includes `nixpacks.toml` for Railway-style deployments.

Build command:

```bash
pnpm build
```

Start command:

```bash
pnpm start
```

## Adding shadcn/ui Components

Use the latest shadcn CLI:

```bash
pnpm dlx shadcn@latest add button
```

Replace `button` with the component you want to add.
