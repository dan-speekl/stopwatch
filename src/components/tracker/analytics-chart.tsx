import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "#/components/ui/chart.tsx";
import type { DailyChartRow } from "#/lib/tracker-analytics.ts";
import { formatHoursLabel, getProjectHours } from "#/lib/tracker-analytics.ts";
import type { Project } from "#/lib/tracker-store.ts";

type AnalyticsChartProps = {
  data: DailyChartRow[];
  projects: Project[];
};

export function AnalyticsChart({ data, projects }: AnalyticsChartProps) {
  const chartConfig = projects.reduce<ChartConfig>((config, project) => {
    config[project.id] = {
      label: project.name,
      color: project.color,
    };
    return config;
  }, {});

  const activeProjects = projects.filter((project) =>
    data.some((row) => getProjectHours(row, project.id) > 0),
  );

  if (activeProjects.length === 0) {
    return (
      <div className="flex h-72 items-center justify-center rounded-xl border border-dashed border-(--line) bg-(--chip-bg) text-sm text-(--sea-ink-soft)">
        No tracked time in this period.
      </div>
    );
  }

  return (
    <ChartContainer config={chartConfig} className="aspect-auto h-80 w-full">
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} strokeDasharray="3 3" />
        <XAxis
          dataKey="label"
          tickLine={false}
          axisLine={false}
          minTickGap={24}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          width={40}
          tickFormatter={(value: number) => formatHoursLabel(value)}
        />
        <ChartTooltip
          content={
            <ChartTooltipContent
              labelFormatter={(_, payload) => {
                const day = payload?.[0]?.payload?.day as number | undefined;
                if (!day) return "";
                return new Date(day).toLocaleDateString(undefined, {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                });
              }}
              formatter={(value, name) => {
                const hours = typeof value === "number" ? value : 0;
                if (hours <= 0) return null;
                const project = projects.find((item) => item.id === name);
                return (
                  <div className="flex w-full items-center justify-between gap-4">
                    <span>{project?.name ?? name}</span>
                    <span className="font-mono tabular-nums">
                      {formatHoursLabel(hours)}
                    </span>
                  </div>
                );
              }}
            />
          }
        />
        <ChartLegend content={<ChartLegendContent />} />
        {activeProjects.map((project) => (
          <Bar
            key={project.id}
            dataKey={project.id}
            stackId="time"
            fill={`var(--color-${project.id})`}
            radius={[0, 0, 0, 0]}
          />
        ))}
      </BarChart>
    </ChartContainer>
  );
}
