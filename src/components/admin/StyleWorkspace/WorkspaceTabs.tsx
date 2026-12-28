"use client";

import { SUBTAB_ACTIONS_ID } from "./shared/SubtabActions";
import { cn } from "@/src/lib/utils";
import { ReactNode } from "react";

export const WORKSPACE_GROUPS = {
  Style: ["Properties", "Colorways", "Samples", "SKUs", "Documents", "Issues"],
  Sourcing: ["Costing", "Orders", "Supplier Request", "Sales Contract", "Inspections"],
  Specification: ["Image", "BOM", "Size Chart", "Spec"],
} as const;
export type WorkspaceGroup = keyof typeof WORKSPACE_GROUPS;

/** What the tabs say; the keys stay as they are (client review 27.12.2026). */
export const WORKSPACE_GROUP_LABEL: Record<WorkspaceGroup, string> = {
  Style: "Design",
  Sourcing: "Sourcing",
  Specification: "Engineering",
};

export const groupOf = (tab: string): WorkspaceGroup =>
  (Object.keys(WORKSPACE_GROUPS) as WorkspaceGroup[]).find((g) =>
    (WORKSPACE_GROUPS[g] as readonly string[]).includes(tab)
  ) ?? "Style";

/** Design · Sourcing · Engineering (+ `actions` on the far right), then the active group's sub tabs. */
export default function WorkspaceTabs({ tab, onTab, actions }: { tab: string; onTab: (tab: string) => void; actions?: ReactNode }) {
  const group = groupOf(tab);
  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-end gap-x-1 gap-y-1.5 border-b border-light-dark">
        {(Object.keys(WORKSPACE_GROUPS) as WorkspaceGroup[]).map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => onTab(WORKSPACE_GROUPS[g][0])}
            className={cn(
              "-mb-px border-b-2 px-4 py-2 text-sm font-bold transition-colors",
              g === group ? "border-primary text-primary" : "border-transparent text-emerald-700 hover:text-primary"
            )}
          >
            {WORKSPACE_GROUP_LABEL[g]}
          </button>
        ))}
        {actions && <div className="mb-1 ml-auto flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      <div className="flex w-full max-w-full items-center gap-1 overflow-x-auto rounded-lg border border-light-dark bg-white p-1.5 shadow-sm scrollbar-hide">
        {WORKSPACE_GROUPS[group].map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => onTab(t)}
            className={cn(
              "whitespace-nowrap rounded-md px-4 py-2 text-sm font-semibold transition-colors",
              tab === t ? "bg-primary text-white shadow-sm" : "text-secondary-dark hover:bg-light hover:text-primary"
            )}
          >
            {t}
          </button>
        ))}
        {/* Filled by the open page (see SubtabActions). */}
        <div id={SUBTAB_ACTIONS_ID} className="ml-auto flex shrink-0 items-center gap-2 empty:hidden" />
      </div>
    </div>
  );
}
