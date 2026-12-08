import { format, formatDistanceToNowStrict, isToday, isYesterday } from "date-fns";

const safe = <T,>(fn: () => T, fallback: T) => {
  try {
    return fn();
  } catch {
    return fallback;
  }
};

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("") || "?";

/** "now", "5m", "3h", "2d" for the conversation list. */
export const shortAgo = (iso: string) =>
  safe(() => {
    const [n, unit] = formatDistanceToNowStrict(new Date(iso)).split(" ");
    if (unit.startsWith("second")) return "now";
    return `${n}${unit.startsWith("month") ? "mo" : unit[0]}`;
  }, "");

export const timeOf = (iso: string) => safe(() => format(new Date(iso), "HH:mm"), "");

/** Day divider label: Today, Yesterday or "8 Dec 2026". */
export const dayLabel = (iso: string) =>
  safe(() => {
    const d = new Date(iso);
    if (isToday(d)) return "Today";
    if (isYesterday(d)) return "Yesterday";
    return format(d, "d MMM yyyy");
  }, "");
