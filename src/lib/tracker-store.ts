import { useSyncExternalStore } from "react";

export type Project = {
  id: string;
  name: string;
  client: string;
  color: string;
  createdAt: number;
};

export type TimeEntry = {
  id: string;
  projectId: string;
  description: string;
  startedAt: number;
  /** null while the timer is running. */
  endedAt: number | null;
};

export type TrackerState = {
  projects: Project[];
  entries: TimeEntry[];
};

export const PROJECT_COLORS = [
  "#5e6ad2",
  "#7a85f0",
  "#8b5cf6",
  "#a855f7",
  "#d946ef",
  "#ec4899",
  "#f43f5e",
  "#ef4444",
  "#f97316",
  "#f59e0b",
  "#eab308",
  "#84cc16",
  "#22c55e",
  "#10b981",
  "#2dd4bf",
  "#14b8a6",
  "#06b6d4",
  "#0ea5e9",
  "#3b82f6",
  "#6366f1",
  "#64748b",
  "#94a3b8",
  "#34d399",
  "#38bdf8",
  "#818cf8",
  "#a78bfa",
  "#f472b6",
  "#fb7185",
  "#fbbf24",
  "#fb923c",
  "#a3e635",
  "#22d3ee",
  "#e879f9",
] as const;

const STORAGE_KEY = "stopwatch.tracker.v1";

function createId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

const emptyState: TrackerState = { projects: [], entries: [] };

let state: TrackerState = emptyState;
let hydrated = false;
const listeners = new Set<() => void>();

function isProject(value: unknown): value is Project {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === "string" &&
    typeof v.name === "string" &&
    typeof v.color === "string"
  );
}

function isEntry(value: unknown): value is TimeEntry {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === "string" &&
    typeof v.projectId === "string" &&
    typeof v.startedAt === "number"
  );
}

function loadFromStorage(): TrackerState {
  if (typeof window === "undefined") return emptyState;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyState;
    const parsed = JSON.parse(raw) as Partial<TrackerState>;
    const projects = Array.isArray(parsed.projects)
      ? parsed.projects.filter(isProject)
      : [];
    const entries = Array.isArray(parsed.entries)
      ? parsed.entries.filter(isEntry)
      : [];
    return { projects, entries };
  } catch {
    return emptyState;
  }
}

function persist() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota / availability errors.
  }
}

function emit() {
  for (const listener of listeners) listener();
}

function setState(next: TrackerState) {
  state = next;
  persist();
  emit();
}

/** Ensures the in-memory store reflects persisted data (client only). */
function ensureHydrated() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  state = loadFromStorage();
  // Sync across tabs.
  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEY) {
      state = loadFromStorage();
      emit();
    }
  });
}

function subscribe(listener: () => void): () => void {
  ensureHydrated();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): TrackerState {
  return state;
}

function getServerSnapshot(): TrackerState {
  return emptyState;
}

export function useTrackerState(): TrackerState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

// --- Mutations -------------------------------------------------------------

export function getRunningEntry(s: TrackerState): TimeEntry | undefined {
  return s.entries.find((entry) => entry.endedAt === null);
}

export function addProject(input: {
  name: string;
  client?: string;
  color?: string;
}): Project {
  const usedColors = new Set(state.projects.map((p) => p.color));
  const nextColor =
    input.color ??
    PROJECT_COLORS.find((c) => !usedColors.has(c)) ??
    PROJECT_COLORS[state.projects.length % PROJECT_COLORS.length];

  const project: Project = {
    id: createId(),
    name: input.name.trim(),
    client: input.client?.trim() ?? "",
    color: nextColor,
    createdAt: Date.now(),
  };
  setState({ ...state, projects: [project, ...state.projects] });
  return project;
}

export function updateProject(
  id: string,
  patch: Partial<Pick<Project, "name" | "client" | "color">>,
): void {
  setState({
    ...state,
    projects: state.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
  });
}

export function deleteProject(id: string): void {
  setState({
    projects: state.projects.filter((p) => p.id !== id),
    entries: state.entries.filter((e) => e.projectId !== id),
  });
}

/** Starts a timer for a project, stopping any currently running timer first. */
export function startTimer(projectId: string, description = ""): void {
  const now = Date.now();
  const entries = state.entries.map((entry) =>
    entry.endedAt === null ? { ...entry, endedAt: now } : entry,
  );
  const newEntry: TimeEntry = {
    id: createId(),
    projectId,
    description: description.trim(),
    startedAt: now,
    endedAt: null,
  };
  setState({ ...state, entries: [newEntry, ...entries] });
}

export function stopTimer(entryId?: string): void {
  const now = Date.now();
  setState({
    ...state,
    entries: state.entries.map((entry) => {
      const shouldStop = entryId
        ? entry.id === entryId
        : entry.endedAt === null;
      return shouldStop && entry.endedAt === null
        ? { ...entry, endedAt: now }
        : entry;
    }),
  });
}

export function updateEntry(
  id: string,
  patch: Partial<Pick<TimeEntry, "description" | "projectId">>,
): void {
  setState({
    ...state,
    entries: state.entries.map((e) => (e.id === id ? { ...e, ...patch } : e)),
  });
}

export function deleteEntry(id: string): void {
  setState({
    ...state,
    entries: state.entries.filter((e) => e.id !== id),
  });
}
