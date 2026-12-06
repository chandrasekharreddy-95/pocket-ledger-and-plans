import { useEffect, useRef } from "react";
import { useFinance } from "./store";
import { Chart, registerables, type ChartConfiguration } from "chart.js";
export function FinanceChart({
  config,
  label,
  donut = false,
}: {
  config: ChartConfiguration;
  label: string;
  donut?: boolean;
}) {
  const { settings } = useFinance();
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    Chart.register(...registerables);
    const style = getComputedStyle(document.documentElement);
    Chart.defaults.color = style.getPropertyValue("--chart-label").trim();
    Chart.defaults.font.family = "DM Sans, sans-serif";
    const replace = (value: unknown): unknown =>
      typeof value === "string" && value.startsWith("var(")
        ? style.getPropertyValue(value.slice(4, -1)).trim()
        : Array.isArray(value)
          ? value.map(replace)
          : value && typeof value === "object"
            ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, replace(v)]))
            : value;
    const chart = new Chart(canvas, replace(config) as ChartConfiguration);
    return () => chart.destroy();
  }, [config, settings.theme]);
  return (
    <div className={donut ? "donut-canvas" : "chart-canvas"}>
      <canvas ref={ref} role="img" aria-label={label} />
    </div>
  );
}
