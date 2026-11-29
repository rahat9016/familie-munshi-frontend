"use client";

import { cn } from "@/src/lib/utils";
import { LayoutTemplate, Ruler, Shapes, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  POMS_ROUTE,
  SIZE_CHART_ROUTE,
  SIZE_RANGE_ROUTE,
  SIZES_ROUTE,
} from "./utils/sizeChartUtils";

const TABS = [
  {
    label: "Size Chart Template",
    href: SIZE_CHART_ROUTE,
    icon: LayoutTemplate,
  },
  { label: "POMs", href: POMS_ROUTE, icon: Shapes },
  { label: "Size Range", href: SIZE_RANGE_ROUTE, icon: SlidersHorizontal },
  { label: "Sizes", href: SIZES_ROUTE, icon: Ruler },
];

const SUB_ROUTES = [POMS_ROUTE, SIZE_RANGE_ROUTE, SIZES_ROUTE];

const isActive = (href: string, pathname: string) => {
  if (href !== SIZE_CHART_ROUTE)
    return pathname === href || pathname.startsWith(`${href}/`);
  // Template list + template detail (/size-chart-template/<id>).
  return !SUB_ROUTES.some(
    (r) => pathname === r || pathname.startsWith(`${r}/`)
  );
};

/** Second-level tabs: Template · POMs · Size Range · Sizes. */
export default function SizeChartTabs() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Size chart sections"
      className="mb-3 w-full overflow-x-auto scrollbar-hide"
    >
      <div className="flex w-max min-w-full items-center gap-1 border-b border-light-dark">
        {TABS.map(({ label, href, icon: Icon }) => {
          const active = isActive(href, pathname);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "-mb-px flex items-center gap-2 whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors",
                active
                  ? "border-primary text-primary"
                  : "border-transparent text-secondary-gary hover:text-secondary-dark"
              )}
            >
              <Icon className="size-4" />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
