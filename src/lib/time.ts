const MS_PER_SECOND = 1000;
const MS_PER_MINUTE = 60 * MS_PER_SECOND;
const MS_PER_HOUR = 60 * MS_PER_MINUTE;

function pad(value: number) {
  return value.toString().padStart(2, "0");
}

/** Stopwatch style clock, e.g. "01:23:45" (always shows hours). */
export function formatClock(ms: number): string {
  const total = Math.max(0, Math.floor(ms / MS_PER_SECOND));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

/** Compact human duration, e.g. "1h 23m", "12m", "45s". */
export function formatDuration(ms: number): string {
  if (ms < MS_PER_MINUTE) {
    return `${Math.max(0, Math.floor(ms / MS_PER_SECOND))}s`;
  }
  const hours = Math.floor(ms / MS_PER_HOUR);
  const minutes = Math.floor((ms % MS_PER_HOUR) / MS_PER_MINUTE);
  if (hours === 0) return `${minutes}m`;
  return `${hours}h ${pad(minutes)}m`;
}

/** Decimal hours, e.g. 1.5 for 90 minutes, rounded to 2 decimals. */
export function toDecimalHours(ms: number): number {
  return Math.round((ms / MS_PER_HOUR) * 100) / 100;
}

export function formatTimeOfDay(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function startOfDay(timestamp: number): number {
  const date = new Date(timestamp);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

export function startOfWeek(timestamp: number): number {
  const date = new Date(timestamp);
  const day = (date.getDay() + 6) % 7; // Monday = 0
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - day);
  return date.getTime();
}

/** Friendly day label relative to today, e.g. "Today", "Yesterday", or a date. */
export function formatDayLabel(timestamp: number): string {
  const today = startOfDay(Date.now());
  const day = startOfDay(timestamp);
  const diffDays = Math.round((today - day) / (24 * MS_PER_HOUR));
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  return new Date(timestamp).toLocaleDateString(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric",
  });
}
