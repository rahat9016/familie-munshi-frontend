"use client";

import { cn } from "@/src/lib/utils";
import { LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export interface SubTab {
  label: string;
  href: string;
  icon?: LucideIcon;
  /** Custom active check; default = exact match or a nested route. */
  isActive?: (pathname: string) => boolean;
}

/** Underlined second-level tab bar (below the product development tabs). */
export default function SubTabs({
  tabs,
  ariaLabel,
  size = "md",
}: {
  tabs: SubTab[];
  ariaLabel: string;
  size?: "md" | "sm";
}) {
  const pathname = usePathname();

  return (
    <nav aria-label={ariaLabel} className="mb-3 w-full overflow-x-auto scrollbar-hide">
      <div className="flex w-max min-w-full items-center gap-1 border-b border-light-dark">
        {tabs.map(({ label, href, icon: Icon, isActive }) => {
          const active = isActive
            ? isActive(pathname)
            : pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "-mb-px flex items-center gap-2 whitespace-nowrap border-b-2 font-semibold transition-colors",
                size === "sm" ? "px-3 py-2 text-xs" : "px-4 py-2.5 text-sm",
                active
                  ? "border-primary text-primary"
                  : "border-transparent text-secondary-gary hover:text-secondary-dark"
              )}
            >
              {Icon && <Icon className="size-4" />}
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
