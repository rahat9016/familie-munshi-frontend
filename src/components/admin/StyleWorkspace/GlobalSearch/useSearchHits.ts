"use client";

import { COLORWAYS_ENDPOINT, COLORWAYS_QUERY_KEY, colorwayRoute } from "@/src/components/admin/Colorways/utils/colorwayFormData";
import { useMaterials } from "@/src/components/admin/Materials/hooks/useMaterials";
import { useSizeChartStore } from "@/src/components/admin/SizeChart/hooks/useSizeChartStore";
import { useSupplierList } from "@/src/components/admin/Suppliers/hooks/useSupplierList";
import { useDebounce } from "@/src/hooks/useDebounce";
import { useInfiniteGet } from "@/src/hooks/useInfiniteGet";
import { IColorway } from "@/src/types/colorway";
import { IDepartment } from "@/src/types/department";
import { ISeason } from "@/src/types/season";
import { useAllStyles } from "../hooks/useAllStyles";
import { useWorkspacesOf } from "../hooks/useWorkspaceStore";
import { ArticleRouteParams } from "../utils/workspaceUtils";
import { SearchHit, SearchScope, SearchType } from "./types";

const BASE = "/admin/product-development";
const MAX_HITS = 50;

/** Search words, lower case. Commas always separate; colorway numbers may also be split by spaces. */
const splitTerms = (text: string, spaces: boolean) =>
  text
    .toLowerCase()
    .split(spaces ? /[,;\s]+/ : /[,;]+/)
    .map((t) => t.trim())
    .filter(Boolean);

/** What the header search finds for one type. */
export function useSearchHits(type: SearchType, text: string, scope: SearchScope, route: ArticleRouteParams) {
  const styles = useAllStyles();
  const workspaces = useWorkspacesOf(scope === "All" ? styles.map((s) => s.style) : [route.articleId]);
  const { templates } = useSizeChartStore();
  const { materials } = useMaterials();
  const suppliers = useSupplierList();
  const search = useDebounce(text.trim(), 300);
  // "1015, 5978" → every colorway written; one word goes to the server search.
  const terms = splitTerms(text, type === "Color Specification");
  const colorways = useInfiniteGet<IColorway>(
    COLORWAYS_ENDPOINT,
    [COLORWAYS_QUERY_KEY, "search"],
    { search: splitTerms(search, true).length > 1 ? "" : search },
    { enabled: type === "Color Specification", size: 100 }
  );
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
        // The Color Way list (API) — opens that colorway's page.
        return colorways.items.map((c) => ({
          key: c.id,
          title: [c.name, c.marketingName].filter(Boolean).join(" "),
          detail: [c.colorSpecification, c.colorReference, c.code].filter(Boolean).join(" · "),
          href: colorwayRoute(c.id),
          swatch: c.hexCode ?? "",
        }));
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

  const starts = (h: SearchHit) => terms.some((t) => h.title.toLowerCase().startsWith(t));
  const hits = all()
    .filter((h) => !terms.length || terms.some((t) => `${h.title} ${h.detail}`.toLowerCase().includes(t)))
    // An exact start ("2126…") comes before a match somewhere in the middle.
    .sort((a, b) => Number(starts(b)) - Number(starts(a)));
  const api = type === "Season" ? seasons : type === "SubDivision" ? departments : type === "Color Specification" ? colorways : undefined;
  return { hits: hits.slice(0, MAX_HITS), total: hits.length, isLoading: !!api?.isLoading, isError: !!api?.isError };
}
