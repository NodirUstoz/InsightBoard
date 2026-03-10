/**
 * Chart helper utilities for transforming query data into Recharts-compatible formats.
 */

export interface ChartDataPoint {
  [key: string]: string | number | null;
}

export interface SeriesConfig {
  dataKey: string;
  name: string;
  color: string;
  type?: "line" | "bar" | "area";
}

/**
 * Default color palette for charts.
 */
export const CHART_COLORS = [
  "#1a73e8", "#e8710a", "#0d904f", "#c41d7f", "#1890ff",
  "#722ed1", "#13c2c2", "#fa8c16", "#52c41a", "#eb2f96",
  "#2f54eb", "#faad14", "#a0d911", "#f5222d", "#597ef7",
];

/**
 * Get a color from the palette by index (wraps around).
 */
export function getChartColor(index: number, palette?: string[]): string {
  const colors = palette && palette.length > 0 ? palette : CHART_COLORS;
  return colors[index % colors.length];
}

/**
 * Transform raw query result rows into chart-friendly data.
 * Groups by a category column and aggregates numeric values.
 */
export function transformToChartData(
  rows: Record<string, unknown>[],
  xKey: string,
  yKeys: string[]
): ChartDataPoint[] {
  return rows.map((row) => {
    const point: ChartDataPoint = { [xKey]: row[xKey] as string };
    for (const yKey of yKeys) {
      const value = row[yKey];
      point[yKey] = typeof value === "number" ? value : parseFloat(String(value)) || 0;
    }
    return point;
  });
}

/**
 * Aggregate data by a grouping column.
 * Supports sum, avg, count, min, max aggregation.
 */
export function aggregateData(
  rows: Record<string, unknown>[],
  groupByKey: string,
  valueKey: string,
  aggregation: "sum" | "avg" | "count" | "min" | "max" = "sum"
): ChartDataPoint[] {
  const groups = new Map<string, number[]>();

  for (const row of rows) {
    const groupValue = String(row[groupByKey] ?? "Unknown");
    const numValue = typeof row[valueKey] === "number"
      ? row[valueKey] as number
      : parseFloat(String(row[valueKey])) || 0;

    if (!groups.has(groupValue)) {
      groups.set(groupValue, []);
    }
    groups.get(groupValue)!.push(numValue);
  }

  return Array.from(groups.entries()).map(([name, values]) => {
    let aggregatedValue: number;

    switch (aggregation) {
      case "sum":
        aggregatedValue = values.reduce((a, b) => a + b, 0);
        break;
      case "avg":
        aggregatedValue = values.reduce((a, b) => a + b, 0) / values.length;
        break;
      case "count":
        aggregatedValue = values.length;
        break;
      case "min":
        aggregatedValue = Math.min(...values);
        break;
      case "max":
        aggregatedValue = Math.max(...values);
        break;
    }

    return { name, value: Math.round(aggregatedValue * 100) / 100 };
  });
}

/**
 * Generate series configuration from column names and optional custom config.
 */
export function generateSeriesConfig(
  columns: string[],
  xKey: string,
  customColors?: string[]
): SeriesConfig[] {
  return columns
    .filter((col) => col !== xKey)
    .map((col, index) => ({
      dataKey: col,
      name: col.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
      color: getChartColor(index, customColors),
    }));
}

/**
 * Calculate percentage distribution for pie/donut charts.
 */
export function calculatePieData(
  rows: Record<string, unknown>[],
  labelKey: string,
  valueKey: string
): Array<{ name: string; value: number; percentage: number }> {
  const total = rows.reduce((sum, row) => {
    const val = typeof row[valueKey] === "number"
      ? row[valueKey] as number
      : parseFloat(String(row[valueKey])) || 0;
    return sum + val;
  }, 0);

  return rows.map((row) => {
    const value = typeof row[valueKey] === "number"
      ? row[valueKey] as number
      : parseFloat(String(row[valueKey])) || 0;
    return {
      name: String(row[labelKey] ?? "Unknown"),
      value,
      percentage: total > 0 ? Math.round((value / total) * 1000) / 10 : 0,
    };
  });
}

/**
 * Format axis tick values based on data scale.
 */
export function formatAxisTick(value: number): string {
  if (Math.abs(value) >= 1e6) return `${(value / 1e6).toFixed(1)}M`;
  if (Math.abs(value) >= 1e3) return `${(value / 1e3).toFixed(1)}K`;
  return value.toLocaleString();
}
