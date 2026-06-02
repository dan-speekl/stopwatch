import { Link } from "@tanstack/react-router";
import { Moon, Sun, Timer } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "#/components/ui/button.tsx";
import { cn } from "#/lib/utils.ts";

const THEME_KEY = "stopwatch.theme";

function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const stored = window.localStorage.getItem(THEME_KEY);
    // Default to dark for the Linear-style look unless the user opted into light.
    const initial = stored === "light" ? "light" : "dark";
    setTheme(initial);
    document.documentElement.classList.toggle("dark", initial === "dark");
  }, []);

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.classList.toggle("dark", next === "dark");
    window.localStorage.setItem(THEME_KEY, next);
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="Toggle theme"
      onClick={toggle}
      className="text-(--sea-ink-soft) hover:text-(--sea-ink)"
    >
      {mounted && theme === "dark" ? (
        <Sun className="size-5" />
      ) : (
        <Moon className="size-5" />
      )}
    </Button>
  );
}

function NavLink({
  to,
  children,
}: {
  to: "/" | "/analytics";
  children: React.ReactNode;
}) {
  return (
    <Link
      to={to}
      className="text-sm font-medium text-(--sea-ink-soft) transition-colors hover:text-(--sea-ink)"
      activeProps={{
        className: cn("text-(--sea-ink)"),
      }}
    >
      {children}
    </Link>
  );
}

export function AppHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-(--line) bg-(--header-bg) backdrop-blur-md">
      <div className="page-wrap grid h-16 grid-cols-[1fr_auto_1fr] items-center gap-4">
        <Link
          to="/"
          className="flex min-w-0 items-center gap-3 justify-self-start"
        >
          <span
            className="grid size-8 shrink-0 place-items-center rounded-lg text-white shadow-md"
            style={{
              background:
                "linear-gradient(165deg, var(--lagoon-deep), var(--lagoon))",
              boxShadow: "0 6px 16px rgba(94, 106, 210, 0.4)",
            }}
          >
            <Timer className="size-4" />
          </span>
          <div className="min-w-0 leading-tight">
            <div className="display-title truncate text-lg font-bold text-(--sea-ink)">
              Stopwatch
            </div>
            <div className="text-[11px] text-(--sea-ink-soft)">
              Time tracking
            </div>
          </div>
        </Link>

        <nav className="hidden items-center gap-4 sm:flex">
          <NavLink to="/">Track</NavLink>
          <NavLink to="/analytics">Analysis</NavLink>
        </nav>

        <div className="justify-self-end">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
