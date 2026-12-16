"use client";

import { useMaterials } from "@/src/components/admin/Materials/hooks/useMaterials";
import { useSizeChartStore } from "@/src/components/admin/SizeChart/hooks/useSizeChartStore";
import { useSupplierList } from "@/src/components/admin/Suppliers/hooks/useSupplierList";
import { useDebounce } from "@/src/hooks/useDebounce";
import { useInfiniteGet } from "@/src/hooks/useInfiniteGet";
import { useAppSelector } from "@/src/lib/redux/hooks";
import { IDepartment } from "@/src/types/department";
import { ISeason } from "@/src/types/season";
import { useAllStyles } from "../hooks/useAllStyles";
import { useWorkspacesOf } from "../hooks/useWorkspaceStore";
import { ArticleRouteParams } from "../utils/workspaceUtils";
import { SearchHit, SearchScope, SearchType } from "./types";

const BASE = "/admin/product-development";
const MAX_HITS = 50;

/** What the header search finds for one type. */
export function useSearchHits(type: SearchType, text: string, scope: SearchScope, route: ArticleRouteParams) {
  const styles = useAllStyles();
  const workspaces = useWorkspacesOf(scope === "All" ? styles.map((s) => s.style) : [route.articleId]);
  const { templates } = useSizeChartStore();
  const { materials } = useMaterials();
  const suppliers = useSupplierList();
  const colorways = useAppSelector((s) => s.colorway.items);
  const search = useDebounce(text.trim(), 300);
  const seasons = useInfiniteGet<ISeason>("/seasons", ["seasons"], { search }, { enabled: type === "Season" });
  const departments = useInfiniteGet<IDepartment>("/departments", ["departments"], { search }, { enabled: type === "SubDivision" });

  const styleHref = (style: string, tab?: string) => {
    const at = styles.find((s) => s.style === style)?.route ?? route;
    return `${BASE}/${at.seasonId}/${at.departmentId}/${at.categoryId}/${style}${tab ? `?tab=${encodeURIComponent(tab)}` : ""}`;
  };

  const all = (): SearchHit[] => {
    switch (type) {
      case "Style":
        return styles.map((s) => ({ key: s.style, title: s.style, detail: [s.category, s.fit].filter(Boolean).join(" · "), href: styleHref(s.style) }));
      case "Color Specification":
        return Object.values(colorways).map((c) => ({ key: c.code, title: `${c.colorway} ${c.name}`, detail: c.code, href: `${BASE}/color-way/${c.code}` }));
      case "Material":
      case "Print Design":
        return materials
          .filter((m) => type === "Material" || m.materialType === "Artwork")
          .map((m) => ({ key: m.id, title: m.code, detail: [m.material, m.materialDescription].filter(Boolean).join(" · "), href: `${BASE}/material/${m.id}` }));
      case "Size Chart Template":
        return templates.map((t) => ({ key: t.id, title: t.name, detail: t.info.patternCode ?? "", href: `${BASE}/size-chart-template/${t.id}` }));
      case "Supplier":
      case "Factory":
        return suppliers.map((s) => ({ key: s.id, title: s.name, detail: [s.code, s.country].filter(Boolean).join(" · "), href: `${BASE}/supplier/${s.id}` }));
      case "Sample":
        return workspaces.flatMap(({ style, ws }) =>
          ws.samples.map((s) => ({ key: `${style}-${s.id}`, title: s.name, detail: `Style ${style} · ${s.requestStatus}`, href: styleHref(style, "Samples") }))
        );
      case "Inspection":
        return workspaces.flatMap(({ style, ws }) =>
          ws.inspections.map((i) => ({ key: `${style}-${i.id}`, title: i.articlePoColor, detail: `${i.productType} · ${i.state}`, href: styleHref(style, "Inspections") }))
        );
      case "Supplier PO":
        return workspaces.flatMap(({ style, ws }) =>
          ws.pos.map((p) => ({ key: `${style}-${p.id}`, title: p.po, detail: `Style ${style} · ${p.orderQty} pcs`, href: styleHref(style, "Orders") }))
        );
      case "Season":
        return seasons.items.map((s) => ({ key: s.id, title: s.season, detail: "", href: `${BASE}/${s.id}` }));
      case "SubDivision":
        return departments.items.map((d) => ({ key: d.id, title: d.name, detail: "", href: `${BASE}/${route.seasonId}/${d.id}` }));
    }
  };

  const q = text.trim().toLowerCase();
  const hits = all()
    .filter((h) => !q || `${h.title} ${h.detail}`.toLowerCase().includes(q))
    // An exact start ("2126…") comes before a match somewhere in the middle.
    .sort((a, b) => Number(b.title.toLowerCase().startsWith(q)) - Number(a.title.toLowerCase().startsWith(q)));
  const api = type === "Season" ? seasons : type === "SubDivision" ? departments : undefined;
  return { hits: hits.slice(0, MAX_HITS), total: hits.length, isLoading: !!api?.isLoading, isError: !!api?.isError };
}
