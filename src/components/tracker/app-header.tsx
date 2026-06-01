import { Moon, Sun, Timer } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "#/components/ui/button.tsx";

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

export function AppHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-(--line) bg-(--header-bg) backdrop-blur-md">
      <div className="page-wrap flex h-16 items-center justify-between">
        <div className="flex items-center gap-3">
          <span
            className="grid size-8 place-items-center rounded-lg text-white shadow-md"
            style={{
              background:
                "linear-gradient(165deg, var(--lagoon-deep), var(--lagoon))",
              boxShadow: "0 6px 16px rgba(94, 106, 210, 0.4)",
            }}
          >
            <Timer className="size-4" />
          </span>
          <div className="leading-tight">
            <div className="display-title text-lg font-bold text-(--sea-ink)">
              Stopwatch
            </div>
            <div className="text-[11px] text-(--sea-ink-soft)">
              Time tracking
            </div>
          </div>
        </div>

        <ThemeToggle />
      </div>
    </header>
  );
}
