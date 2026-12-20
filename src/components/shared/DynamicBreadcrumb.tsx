"use client";

import Link from "next/link";
import { Fragment } from "react";
import { usePathname } from "next/navigation";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/src/components/ui/breadcrumb";

interface DynamicBreadcrumbProps {
  /** Overrides the label of the last segment — detail routes carry an internal
   *  id in the URL that means nothing to the reader. */
  currentLabel?: string;
  /** Display names for URL segments (e.g. `{ [seasonId]: "AW26" }`) —
   *  drill-down routes carry ids at any depth, not just the last one. */
  segmentLabels?: Record<string, string | undefined>;
}

export default function DynamicBreadcrumb({
  currentLabel,
  segmentLabels,
}: DynamicBreadcrumbProps = {}) {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  const isAdminRoute = segments[0] === "admin";

  return (
    <Breadcrumb>
      <BreadcrumbList className="text-xs md:text-sm text-secondary-gary">
        {!isAdminRoute && (
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/">Home</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
        )}

        {segments.map((segment, index) => {
          const href = "/" + segments.slice(0, index + 1).join("/");
          const isLast = index === segments.length - 1;

          const showSeparator = !isAdminRoute || index !== 0;
          const isAdminSegment = segment === "admin";

          const label =
            isLast && currentLabel
              ? currentLabel
              : (segmentLabels?.[segment] ??
                decodeURIComponent(segment).replace(/-+/g, " "));

          const className = `capitalize ${
            isAdminSegment ? "text-primary font-semibold" : ""
          }`;

          return (
            // Separator and item are sibling <li>s (an <li> can't hold another).
            <Fragment key={href}>
              {showSeparator && <BreadcrumbSeparator />}
              <BreadcrumbItem>
                {isLast ? (
                  <BreadcrumbPage className={className}>{label}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink asChild>
                    <Link href={href} className={className}>
                      {label}
                    </Link>
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
