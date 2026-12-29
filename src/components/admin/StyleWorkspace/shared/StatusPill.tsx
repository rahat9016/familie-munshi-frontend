import { cn } from "@/src/lib/utils";

const TONES: Record<string, string> = {
  APPROVED: "bg-emerald-100 text-emerald-700",
  APPROVE: "bg-emerald-100 text-emerald-700",
  COMPLETED: "bg-emerald-100 text-emerald-700",
  COMPLETE: "bg-emerald-100 text-emerald-700",
  PASSED: "bg-emerald-100 text-emerald-700",
  ISSUED: "bg-sky-100 text-sky-700",
  REQUESTED: "bg-sky-100 text-sky-700",
  DRAFT: "bg-amber-100 text-amber-700",
  PENDING: "bg-amber-100 text-amber-700",
  MARGINAL: "bg-amber-100 text-amber-700",
  FREEZED: "bg-rose-100 text-rose-700",
  BANNED: "bg-rose-100 text-rose-700",
  CANCELLED: "bg-rose-100 text-rose-700",
  FAILED: "bg-rose-100 text-rose-700",
  "REJECTED & RESUBMITTED": "bg-orange-100 text-orange-700",
  REJECTED: "bg-rose-100 text-rose-700",
};

/** Small uppercase state badge: Draft (gold), Approved (green), Freezed (red)… */
export default function StatusPill({ value, className }: { value?: string; className?: string }) {
  if (!value) return null;
  return (
    <span
      className={cn(
        "inline-flex rounded px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide",
        TONES[value.toUpperCase()] ?? "bg-light text-secondary",
        className
      )}
    >
      {value}
    </span>
  );
}

/** Big centered banner used on BOM / Size Chart / Material headers. */
export function StateBanner({ value }: { value: "Approved" | "Freezed" | "Draft" | "Banned" }) {
  const tone =
    value === "Approved"
      ? "bg-emerald-500"
      : value === "Draft"
        ? "bg-amber-400"
        : "bg-rose-600";
  return (
    <span
      className={cn(
        "inline-flex min-w-44 justify-center rounded-md px-6 py-1.5 text-lg font-semibold text-white shadow-sm",
        tone
      )}
    >
      {value}
    </span>
  );
}
