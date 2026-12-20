"use client";

import DynamicBreadcrumb from "@/src/components/shared/DynamicBreadcrumb";
import { Input } from "@/src/components/ui/input";
import { clearFilters } from "@/src/lib/redux/features/filter/filterSlice";
import { useAppDispatch } from "@/src/lib/redux/hooks";
import { cn } from "@/src/lib/utils";
import { Layers, Plus, Search } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode } from "react";
import { MATERIAL_TABS } from "../data/materialTabs";

interface MaterialTabHeaderProps {
  title: string;
  createLabel: string;
  onCreate: () => void;
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
  /** Extra controls right of the search box (e.g. Re-arrange: Columns). */
  right?: ReactNode;
  /** Rounds only the tab bar's top corners when a grid sits right under it. */
  attached?: boolean;
}

/**
 * Slim title bar + Material / Class / Sub Class tabs with search
 * (client review 20.12.26: much thinner bars, less space around search).
 */
export default function MaterialTabHeader({
  title,
  createLabel,
  onCreate,
  search,
  onSearchChange,
  searchPlaceholder,
  right,
  attached = false,
}: MaterialTabHeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useAppDispatch();

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-light-dark bg-white px-3 py-1.5">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
          <Layers className="size-4" />
        </span>
        <h1 className="text-base font-bold text-secondary-dark">{title}</h1>
        <DynamicBreadcrumb />
        <button
          type="button"
          className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-md bg-primary px-4 text-sm font-medium text-white shadow-sm hover:bg-primary/90"
          onClick={onCreate}
        >
          <Plus className="size-4" /> {createLabel}
        </button>
      </div>

      <div
        className={cn(
          "flex flex-col gap-2 border border-light-dark bg-white px-3 py-1.5 lg:flex-row lg:items-center lg:justify-between",
          attached ? "rounded-t-lg" : "rounded-lg"
        )}
      >
        <div className="flex h-9 overflow-hidden rounded-sm border border-light-dark">
          {MATERIAL_TABS.map((tab) => (
            <button
              key={tab.name}
              type="button"
              onClick={() => {
                router.push(tab.route);
                dispatch(clearFilters());
              }}
              className={cn(
                "px-4 text-sm font-medium",
                pathname === tab.route ? "bg-primary text-white" : "text-secondary-dark hover:bg-light"
              )}
            >
              {tab.name}
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="flex h-9 w-full items-center rounded-[6px] border border-light-dark px-3 lg:w-[26rem]">
            <Search className="size-4 text-[#BDBDBD]" />
            <Input
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              className="h-8 border-none bg-transparent shadow-none placeholder:text-[#BDBDBD] focus-visible:ring-0"
            />
          </div>
          {right}
        </div>
      </div>
    </div>
  );
}
