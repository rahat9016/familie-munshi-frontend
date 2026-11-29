"use client";

import ErrorMessage from "@/src/components/shared/Errors/ErrorMessage";
import SubmitButton from "@/src/components/shared/SubmitButton";
import { Button } from "@/src/components/ui/button";
import { Checkbox } from "@/src/components/ui/checkbox";
import { Input } from "@/src/components/ui/input";
import { Skeleton } from "@/src/components/ui/skeleton";
import { cn } from "@/src/lib/utils";
import {
  ChevronDown,
  ChevronsDownUp,
  ChevronsUpDown,
  Search,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Controller, useFormContext } from "react-hook-form";
import { RolePermissionsFormType } from "../Schema";
import { RolePermissionsFormProps } from "../types";
import { formatModule } from "../utils/rolePermissionsData";

const EMPTY = new Set<string>();

export default function RolePermissionsForm({
  onSubmit,
  onCancel,
  groups,
  isGroupsLoading = false,
  assignedCodes,
  error,
  isPending = false,
}: RolePermissionsFormProps) {
  const methods = useFormContext<RolePermissionsFormType>();
  const [query, setQuery] = useState("");
  const assigned = assignedCodes ?? EMPTY;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return groups;
    return groups
      .map((g) => ({
        ...g,
        permissions: g.permissions.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.description?.toLowerCase().includes(q) ||
            g.module.toLowerCase().includes(q)
        ),
      }))
      .filter((g) => g.permissions.length > 0);
  }, [groups, query]);

  // ── Expand / collapse (collapsed by default; search shows all matches) ──
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
  const searching = query.trim().length > 0;
  const isExpanded = (module: string) => searching || expanded.has(module);
  const allExpanded =
    searching ||
    (filtered.length > 0 && filtered.every((g) => expanded.has(g.module)));
  const toggleModule = (module: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(module)) next.delete(module);
      else next.add(module);
      return next;
    });
  const expandAll = () => setExpanded(new Set(groups.map((g) => g.module)));
  const collapseAll = () => setExpanded(new Set());

  return (
    <form
      onSubmit={methods.handleSubmit(onSubmit)}
      className="flex min-h-0 flex-1 flex-col"
    >
      <Controller
        name="permissionCodes"
        control={methods.control}
        render={({ field, fieldState }) => {
          const selected = new Set(field.value ?? []);
          const set = (codes: string[], on: boolean) => {
            const next = new Set(selected);
            codes.forEach((c) => (on ? next.add(c) : next.delete(c)));
            field.onChange(Array.from(next));
          };
          const added = Array.from(selected).filter((c) => !assigned.has(c));
          const removed = Array.from(assigned).filter((c) => !selected.has(c));
          const dirty = added.length > 0 || removed.length > 0;

          return (
            <>
              {/* Toolbar — pinned */}
              <div className="space-y-3 border-b border-light-dark px-6 py-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-secondary-gary" />
                  <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search permissions or modules..."
                    className="h-10 bg-light pl-9"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-light px-2.5 py-1 font-medium text-secondary">
                      {selected.size} selected
                    </span>
                    {added.length > 0 && (
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 font-medium text-emerald-700">
                        +{added.length} to add
                      </span>
                    )}
                    {removed.length > 0 && (
                      <span className="rounded-full bg-rose-50 px-2.5 py-1 font-medium text-rose-600">
                        −{removed.length} to remove
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={searching || filtered.length === 0}
                      onClick={allExpanded ? collapseAll : expandAll}
                      className="h-7 gap-1 px-2 text-xs text-secondary-gary"
                    >
                      {allExpanded ? (
                        <ChevronsDownUp className="size-3.5" />
                      ) : (
                        <ChevronsUpDown className="size-3.5" />
                      )}
                      {allExpanded ? "Collapse all" : "Expand all"}
                    </Button>
                    <span className="mx-1 h-4 w-px bg-light-dark" />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={!dirty}
                      onClick={() => field.onChange(Array.from(assigned))}
                      className="h-7 px-2 text-xs text-secondary-gary"
                    >
                      Reset
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={selected.size === 0}
                      onClick={() => field.onChange([])}
                      className="h-7 px-2 text-xs text-secondary-gary"
                    >
                      Clear all
                    </Button>
                  </div>
                </div>
              </div>

              {/* List — the only scroll area */}
              <div className="min-h-0 flex-1 overflow-y-auto">
                {isGroupsLoading ? (
                  <div className="space-y-6 p-6">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="space-y-3">
                        <Skeleton className="h-5 w-40" />
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          {Array.from({ length: 4 }).map((__, j) => (
                            <Skeleton key={j} className="h-12 w-full" />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : filtered.length === 0 ? (
                  <p className="p-10 text-center text-sm text-secondary-gary">
                    No permissions match “{query}”.
                  </p>
                ) : (
                  filtered.map((group) => {
                    const codes = group.permissions.map((p) => p.name);
                    const count = codes.filter((c) => selected.has(c)).length;
                    const all = count === codes.length;
                    const open = isExpanded(group.module);
                    // Pending add/remove in this module → dot on header.
                    const changed = codes.filter(
                      (c) => selected.has(c) !== assigned.has(c)
                    ).length;
                    return (
                      <section key={group.module}>
                        {/* Sticky module header — checkbox selects, rest toggles open */}
                        <div className="sticky top-0 z-10 flex items-center gap-3 border-b border-light-dark bg-white/95 px-6 py-3 backdrop-blur">
                          <Checkbox
                            checked={
                              all ? true : count > 0 ? "indeterminate" : false
                            }
                            onCheckedChange={() => set(codes, !all)}
                            aria-label={`Select all ${group.module}`}
                          />
                          <button
                            type="button"
                            onClick={() => toggleModule(group.module)}
                            aria-expanded={open}
                            aria-controls={`perm-${group.module}`}
                            className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
                          >
                            <span className="truncate text-sm font-semibold text-secondary">
                              {formatModule(group.module)}
                            </span>
                            {changed > 0 && (
                              <span className="size-1.5 shrink-0 rounded-full bg-primary" />
                            )}
                            <span
                              className={cn(
                                "ml-auto rounded-full px-2 py-0.5 text-[11px] font-medium",
                                count > 0
                                  ? "bg-primary/10 text-primary"
                                  : "bg-light text-secondary-gary"
                              )}
                            >
                              {count}/{codes.length}
                            </span>
                            <ChevronDown
                              className={cn(
                                "size-4 shrink-0 text-secondary-gary transition-transform duration-200",
                                open && "rotate-180"
                              )}
                            />
                          </button>
                        </div>

                        {open && (
                          <div
                            id={`perm-${group.module}`}
                            className="grid grid-cols-1 gap-2 border-b border-light-dark px-6 py-3 sm:grid-cols-2"
                          >
                            {group.permissions.map((p) => {
                              const wasAssigned = assigned.has(p.name);
                              const isOn = selected.has(p.name);
                              const state =
                                wasAssigned && !isOn
                                  ? "remove"
                                  : !wasAssigned && isOn
                                    ? "new"
                                    : null;
                              return (
                                <label
                                  key={p.id}
                                  className={cn(
                                    "flex cursor-pointer items-start gap-3 rounded-lg border px-3 py-2.5 transition-colors",
                                    state === "new" &&
                                      "border-emerald-200 bg-emerald-50/50",
                                    state === "remove" &&
                                      "border-rose-200 bg-rose-50/50",
                                    !state &&
                                      isOn &&
                                      "border-primary/30 bg-primary/5",
                                    !state &&
                                      !isOn &&
                                      "border-light-dark hover:bg-light"
                                  )}
                                >
                                  <Checkbox
                                    className="mt-0.5"
                                    checked={isOn}
                                    onCheckedChange={(v) =>
                                      set([p.name], v === true)
                                    }
                                  />
                                  <span className="min-w-0 flex-1">
                                    <span className="flex items-center gap-2">
                                      <span
                                        className={cn(
                                          "truncate font-mono text-xs text-secondary",
                                          state === "remove" &&
                                            "line-through opacity-60"
                                        )}
                                      >
                                        {p.name}
                                      </span>
                                      {state === "new" && (
                                        <span className="shrink-0 text-[10px] font-semibold uppercase text-emerald-600">
                                          New
                                        </span>
                                      )}
                                      {state === "remove" && (
                                        <span className="shrink-0 text-[10px] font-semibold uppercase text-rose-500">
                                          Remove
                                        </span>
                                      )}
                                    </span>
                                    {p.description && (
                                      <span className="block truncate text-xs text-secondary-gary">
                                        {p.description}
                                      </span>
                                    )}
                                  </span>
                                </label>
                              );
                            })}
                          </div>
                        )}
                      </section>
                    );
                  })
                )}
              </div>

              {fieldState.error && (
                <p className="border-t border-light-dark px-6 pt-3 text-xs text-rose-500">
                  {fieldState.error.message}
                </p>
              )}
            </>
          );
        }}
      />

      {/* Footer — pinned */}
      <div className="space-y-3 border-t border-light-dark px-6 py-4">
        <ErrorMessage error={error} />
        <div className="flex items-center justify-end gap-3">
          <Button
            type="button"
            onClick={onCancel}
            disabled={isPending}
            className="h-11 cursor-pointer border bg-transparent text-secondary-foreground shadow-none hover:bg-transparent"
          >
            Cancel
          </Button>
          <SubmitButton isLoading={isPending} label="Save changes" />
        </div>
      </div>
    </form>
  );
}
