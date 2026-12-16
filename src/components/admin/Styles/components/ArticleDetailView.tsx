"use client";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/src/components/ui/breadcrumb";
import { Shirt } from "lucide-react";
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

/** Page of one style number: header with search, tabs and the active tab. */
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
    <div className="w-full space-y-4">
      <div className="rounded-lg border border-light-dark bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Shirt className="size-5" />
            </div>
            <div className="text-lg font-bold tracking-wide text-secondary-dark">FAMILIE MUNSHI</div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <GlobalSearch key={articleId} route={{ seasonId, departmentId, categoryId, articleId }} />
            <span className="inline-block rounded-md bg-primary/10 px-3 py-1.5 text-sm font-semibold text-primary">Product Development</span>
          </div>
        </div>

        <div className="border-t border-light-dark bg-light/60 px-5 py-2.5">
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
      </div>

      <WorkspaceTabs tab={tab} onTab={setTab} />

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
