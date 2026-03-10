/**
 * Formatting utilities for numbers, dates, currencies, percentages, and file sizes.
 */

/**
 * Format a number with locale-aware thousand separators and decimal places.
 */
export function formatNumber(
  value: number,
  options?: { decimals?: number; locale?: string }
): string {
  const { decimals = 0, locale = "en-US" } = options || {};
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

/**
 * Format a number as currency.
 */
export function formatCurrency(
  value: number,
  options?: { currency?: string; locale?: string }
): string {
  const { currency = "USD", locale = "en-US" } = options || {};
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value);
}

/**
 * Format a number as a percentage.
 */
export function formatPercentage(
  value: number,
  options?: { decimals?: number; includeSign?: boolean }
): string {
  const { decimals = 1, includeSign = false } = options || {};
  const formatted = `${value.toFixed(decimals)}%`;
  if (includeSign && value > 0) return `+${formatted}`;
  return formatted;
}

/**
 * Format a number into a compact human-readable form (1.2K, 3.4M, etc.).
 */
export function formatCompact(value: number): string {
  if (Math.abs(value) >= 1e9) return `${(value / 1e9).toFixed(1)}B`;
  if (Math.abs(value) >= 1e6) return `${(value / 1e6).toFixed(1)}M`;
  if (Math.abs(value) >= 1e3) return `${(value / 1e3).toFixed(1)}K`;
  return value.toString();
}

/**
 * Format a file size in bytes to a human-readable string.
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const exponent = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );
  const value = bytes / Math.pow(1024, exponent);
  return `${value.toFixed(exponent === 0 ? 0 : 1)} ${units[exponent]}`;
}

/**
 * Format a duration in milliseconds to a human-readable string.
 */
export function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.round((ms % 60000) / 1000);
  return `${minutes}m ${seconds}s`;
}

/**
 * Format a date string into a relative time string (e.g., "2 hours ago").
 */
export function formatRelativeTime(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSeconds = Math.floor(diffMs / 1000);

  if (diffSeconds < 60) return "just now";
  if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}m ago`;
  if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)}h ago`;
  if (diffSeconds < 604800) return `${Math.floor(diffSeconds / 86400)}d ago`;

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  });
}

/**
 * Format a date string into a standard display format.
 */
export function formatDate(
  dateStr: string,
  options?: { includeTime?: boolean }
): string {
  const { includeTime = false } = options || {};
  const date = new Date(dateStr);

  const dateFormatted = date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  if (!includeTime) return dateFormatted;

  const timeFormatted = date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return `${dateFormatted} at ${timeFormatted}`;
}

/**
 * Get a CSS color class based on alert severity.
 */
export function getSeverityColor(severity: string): string {
  const colors: Record<string, string> = {
    info: "text-blue-600 bg-blue-50",
    warning: "text-yellow-600 bg-yellow-50",
    critical: "text-orange-600 bg-orange-50",
    emergency: "text-red-600 bg-red-50",
  };
  return colors[severity] || "text-gray-600 bg-gray-50";
}

/**
 * Get a CSS color class based on data source status.
 */
export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    active: "text-green-600 bg-green-50",
    inactive: "text-gray-600 bg-gray-50",
    error: "text-red-600 bg-red-50",
    testing: "text-blue-600 bg-blue-50",
    pending: "text-yellow-600 bg-yellow-50",
    processing: "text-blue-600 bg-blue-50",
    completed: "text-green-600 bg-green-50",
    failed: "text-red-600 bg-red-50",
    draft: "text-gray-600 bg-gray-50",
    published: "text-green-600 bg-green-50",
    archived: "text-gray-400 bg-gray-50",
    triggered: "text-red-600 bg-red-50",
    paused: "text-yellow-600 bg-yellow-50",
    resolved: "text-green-600 bg-green-50",
  };
  return colors[status] || "text-gray-600 bg-gray-50";
}
