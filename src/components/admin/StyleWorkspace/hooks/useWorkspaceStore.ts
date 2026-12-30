"use client";

import {
  IImageDataSheet,
  IIssue,
  ISpecSheet,
  IStyleDocument,
  IStyleBom,
  IInspection,
  ISalesContract,
  ISample,
  IStyleReview,
  IStyleSizeChart,
  IStyleSku,
  ISupplierPo,
  ISupplierQuote,
  ISupplierRequest,
  PromoteStatus,
} from "@/src/types/styleWorkspace";
import { ICellComment } from "@/src/types/common/cellComment";
import { IStyleProperties } from "@/src/types/styleProperties";
import { createLocalStore } from "@/src/utils/createLocalStore";
import {
  seedInspections,
  seedPos,
  seedQuotes,
  seedSalesContract,
  seedSupplierRequests,
} from "../data/mockSourcingData";
import { seedBoms, seedImageSheets, seedSpecSheets } from "../data/mockSpecificationData";
import { seedSizeCharts } from "../data/mockStyleSizeCharts";
import { seedIssues, seedReviews, seedSamples, seedSkus } from "../data/mockWorkspaceData";

/** Everything stored for one article. Sections add their own lists here. */
export interface IStyleWorkspace {
  samples: ISample[];
  reviews: IStyleReview[];
  quotes: ISupplierQuote[];
  pos: ISupplierPo[];
  supplierRequests: ISupplierRequest[];
  salesContract: ISalesContract;
  inspections: IInspection[];
  issues: IIssue[];
  imageSheets: IImageDataSheet[];
  boms: IStyleBom[];
  specSheets: ISpecSheet[];
  documents: IStyleDocument[];
  styleSkus: IStyleSku[];
  sizeCharts: IStyleSizeChart[];
  /** Where the style is in its life (Properties → Promote / Demote). */
  promoteStatus: PromoteStatus;
  /** What was changed on the Properties page; read it with `useStyleProperties`. */
  properties: Partial<IStyleProperties>;
  /** Style → Colorways: cell comments per colorway code, then column key. */
  colorwayComments: Record<string, Record<string, ICellComment>>;
  /** Style → Colorways: row order (colorway codes) set by dragging. */
  colorwayOrder: string[];
}

interface WorkspaceState {
  byArticle: Record<string, IStyleWorkspace>;
  /** "My Uploads" in the canvas — shared by every canvas (downscaled data URLs). */
  uploads: string[];
}

const store = createLocalStore<WorkspaceState>("styleWorkspace.v1", {
  byArticle: {},
  uploads: [],
}, { large: true });

// Seeded defaults are cached so an untouched article keeps a stable reference.
const seeds = new Map<string, IStyleWorkspace>();
const seedFor = (articleId: string): IStyleWorkspace => {
  let ws = seeds.get(articleId);
  if (!ws) {
    ws = {
      samples: seedSamples(articleId),
      reviews: seedReviews(),
      quotes: seedQuotes(articleId),
      pos: seedPos(),
      supplierRequests: seedSupplierRequests(),
      salesContract: seedSalesContract(),
      inspections: seedInspections(articleId),
      issues: seedIssues(articleId),
      imageSheets: seedImageSheets(),
      boms: seedBoms(),
      specSheets: seedSpecSheets(),
      documents: [],
      styleSkus: seedSkus(articleId),
      sizeCharts: seedSizeCharts(articleId),
      promoteStatus: "Concept",
      properties: {},
      colorwayComments: {},
      colorwayOrder: [],
    };
    seeds.set(articleId, ws);
  }
  return ws;
};

// Supplier request renamed in the Costing review (28.12.2026).
const LEGACY_SR = "Production WS_S/S'27";
const RENAMED_SR = "Production Techpack(TP)";
const renameSr = (ws: IStyleWorkspace): IStyleWorkspace =>
  ws.supplierRequests.some((r) => r.name === LEGACY_SR) || ws.quotes.some((q) => q.supplierRequest === LEGACY_SR)
    ? {
        ...ws,
        supplierRequests: ws.supplierRequests.map((r) => (r.name === LEGACY_SR ? { ...r, name: RENAMED_SR } : r)),
        quotes: ws.quotes.map((q) => (q.supplierRequest === LEGACY_SR ? { ...q, supplierRequest: RENAMED_SR } : q)),
      }
    : ws;

// Data package template renamed in the Supplier Request review (29.12.2026).
const LEGACY_TEMPLATE = "Sourcing Worksheet";
const RENAMED_TEMPLATE = "Engineering Blueprint";

/**
 * Supplier requests used to point at mock data sheets ("ds-…"); they now point
 * at the style's own image sheets, specs, BOMs and size charts.
 */
const LEGACY_SHEETS: Record<string, (ws: IStyleWorkspace) => string | undefined> = {
  "ds-img": (ws) => ws.imageSheets[0]?.id,
  "ds-stitch": (ws) => (ws.specSheets.find((s) => s.specType === "Stitching Item") ?? ws.specSheets[0])?.id,
  "ds-bom-s": (ws) => (ws.boms.find((b) => b.phase === "Sample") ?? ws.boms[0])?.id,
  "ds-bom-p": (ws) => (ws.boms.find((b) => b.phase === "Production") ?? ws.boms[0])?.id,
  "ds-sc-1": (ws) => ws.sizeCharts[0]?.id,
  "ds-sc-2": (ws) => ws.sizeCharts[1]?.id,
};

const migrateRequests = (ws: IStyleWorkspace): IStyleWorkspace => {
  const stale = (r: ISupplierRequest) => r.dataPackageTemplate === LEGACY_TEMPLATE || r.dataSheetIds.some((id) => id in LEGACY_SHEETS);
  if (!ws.supplierRequests.some(stale)) return ws;
  return {
    ...ws,
    supplierRequests: ws.supplierRequests.map((r) =>
      stale(r)
        ? {
            ...r,
            dataPackageTemplate: r.dataPackageTemplate === LEGACY_TEMPLATE ? RENAMED_TEMPLATE : r.dataPackageTemplate,
            dataSheetIds: [
              ...new Set(r.dataSheetIds.flatMap((id) => (id in LEGACY_SHEETS ? (LEGACY_SHEETS[id](ws) ?? []) : [id]))),
            ],
          }
        : r
    ),
  };
};

const resolve = (state: WorkspaceState, articleId: string): IStyleWorkspace =>
  migrateRequests(
    renameSr({
      ...seedFor(articleId),
      ...state.byArticle[articleId],
    })
  );

export function useWorkspace(articleId: string): IStyleWorkspace {
  const state = store.useStore();
  const stored = state.byArticle[articleId];
  return stored ? resolve(state, articleId) : seedFor(articleId);
}

/** Saved state outside render (e.g. right after an inline edit commits). */
export const getWorkspace = (articleId: string) => resolve(store.getState(), articleId);

/** Size charts of `styles` and of every style that has saved data. */
export function useSizeChartsOfStyles(styles: string[]) {
  const state = store.useStore();
  return [...new Set([...styles, ...Object.keys(state.byArticle)])].flatMap((style) =>
    resolve(state, style).sizeCharts.map((chart) => ({ style, chart }))
  );
}

/** Workspaces of `styles`, demo data included. */
export function useWorkspacesOf(styles: string[]) {
  const state = store.useStore();
  return styles.map((style) => ({ style, ws: resolve(state, style) }));
}

/** Saved data per style (styles nobody opened yet are missing). */
export const useStoredWorkspaces = () => store.useStore().byArticle;

/**
 * Style SKU by its Variant # Production, Variant # Sample or Style SKU code
 * (e.g. an order line), searched in every style with saved data.
 */
export const findStyleSku = (code: string): { articleId: string; sku: IStyleSku } | undefined => {
  if (!code) return;
  for (const articleId of Object.keys(store.getState().byArticle)) {
    const sku = getWorkspace(articleId).styleSkus.find(
      (s) => s.variantProduction === code || s.variantSample === code || s.styleSku === code
    );
    if (sku) return { articleId, sku };
  }
};

/** Looks a style document up in the saved state (viewer tab, outside render). */
export const findStyleDocument = (id: string): IStyleDocument | undefined => {
  for (const ws of Object.values(store.getState().byArticle)) {
    const doc = ws.documents?.find((d) => d.id === id);
    if (doc) return doc;
  }
  return undefined;
};

export const useCanvasUploads = () => store.useStore().uploads;

/** Apply `updater` to one article's workspace and persist it. */
export const updateWorkspace = (
  articleId: string,
  updater: (ws: IStyleWorkspace) => Partial<IStyleWorkspace>
) =>
  store.setState((s) => {
    const current = resolve(s, articleId);
    return {
      ...s,
      byArticle: { ...s.byArticle, [articleId]: { ...current, ...updater(current) } },
    };
  });

/** Drops everything stored for a deleted style. */
export const removeWorkspace = (articleId: string) =>
  store.setState((s) => {
    const byArticle = { ...s.byArticle };
    delete byArticle[articleId];
    return { ...s, byArticle };
  });

export const addCanvasUpload = (dataUrl: string) =>
  store.setState((s) => ({ ...s, uploads: [dataUrl, ...s.uploads].slice(0, 40) }));

export const removeCanvasUpload = (dataUrl: string) =>
  store.setState((s) => ({ ...s, uploads: s.uploads.filter((u) => u !== dataUrl) }));
