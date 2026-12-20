"use client";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/src/components/ui/breadcrumb";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Fragment } from "react";
import StyleColorways from "../../StyleWorkspace/Colorways/Colorways";
import GlobalSearch from "../../StyleWorkspace/GlobalSearch/GlobalSearch";
import { useStyleRouteNames } from "../../StyleWorkspace/hooks/useStyleRouteNames";
import StylePropertiesPage from "../../StyleWorkspace/Properties/Properties";
import { ArticleRouteParams } from "../../StyleWorkspace/utils/workspaceUtils";
import WorkspaceSections from "../../StyleWorkspace/WorkspaceSections";
import WorkspaceTabs from "../../StyleWorkspace/WorkspaceTabs";

const BASE = "/admin/product-development";

/** Page of one style number: breadcrumb, tabs (search on the right) and the active tab. */
export default function ArticleDetailView(route: ArticleRouteParams) {
  const { seasonId, departmentId, categoryId, articleId } = route;
  const { seasonName, deptName, categoryName } = useStyleRouteNames(route);

  const router = useRouter();
  const pathname = usePathname();
  const tab = useSearchParams().get("tab") ?? "Properties";
  const setTab = (next: string) => router.replace(`${pathname}?tab=${encodeURIComponent(next)}`, { scroll: false });

  const crumbs = [
    { label: "Style", href: BASE },
    { label: seasonName, href: `${BASE}/${seasonId}` },
    { label: deptName, href: `${BASE}/${seasonId}/${departmentId}` },
    { label: categoryName, href: `${BASE}/${seasonId}/${departmentId}/${categoryId}` },
  ];

  return (
    <div className="w-full space-y-1.5">
      {/* Right under the Style · Material · … bar (client review 20.12.2026). */}
      <div className="rounded-lg border border-light-dark bg-white px-4 py-1.5 shadow-sm">
        <Breadcrumb>
          <BreadcrumbList className="text-xs text-secondary-gary md:text-sm">
            {crumbs.map((c) => (
              <Fragment key={c.href}>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link href={c.href}>{c.label}</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
              </Fragment>
            ))}
            <BreadcrumbItem>
              <BreadcrumbPage className="font-semibold">{articleId}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <WorkspaceTabs
        tab={tab}
        onTab={setTab}
        actions={
          <>
            <GlobalSearch key={articleId} route={{ seasonId, departmentId, categoryId, articleId }} />
            <span className="inline-flex h-9 items-center rounded-md bg-primary/10 px-3 text-sm font-semibold text-primary">Product Development</span>
          </>
        }
      />

      {tab === "Properties" ? (
        <StylePropertiesPage key={articleId} route={route} />
      ) : tab === "Colorways" ? (
        <StyleColorways route={route} />
      ) : (
        <WorkspaceSections tab={tab} route={route} />
      )}
    </div>
  );
}
