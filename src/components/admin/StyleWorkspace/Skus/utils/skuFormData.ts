import { IStyleSku } from "@/src/types/styleWorkspace";
import { newLocalId, nowIso } from "@/src/utils/createLocalStore";
import { SkuCreateFormType, SkuFormType } from "../Schema";

export interface SkuPair {
  colorway: string;
  size: string;
}

export const cellKey = (p: SkuPair) => `${p.colorway}|${p.size}`;

export const skuName = (articleId: string, p: SkuPair) => `${articleId}-${p.colorway}-${p.size}`;

export const emptyCreateForm = (): SkuCreateFormType => ({
  useMatrix: false,
  sizes: [],
  colorways: [],
  cells: [],
});

export const toFormValues = (sku?: IStyleSku): SkuFormType => ({
  styleSku: sku?.styleSku ?? "",
  colorway: sku?.colorway ?? "",
  size: sku?.size ?? "",
  totalOrderQty: sku?.totalOrderQty ?? 0,
});

/** Every colorway × size, colorway by colorway. */
export const allPairs = (colorways: string[], sizes: string[]): SkuPair[] =>
  colorways.flatMap((colorway) => sizes.map((size) => ({ colorway, size })));

/** What the New Style SKU form currently selects (an empty list means all). */
export const selectedPairs = (
  form: Partial<SkuCreateFormType>,
  colorways: string[],
  sizes: string[]
): SkuPair[] => {
  if (form.useMatrix)
    return allPairs(colorways, sizes).filter((p) => form.cells?.includes(cellKey(p)));
  return allPairs(
    form.colorways?.length ? colorways.filter((c) => form.colorways!.includes(c)) : colorways,
    form.sizes?.length ? sizes.filter((s) => form.sizes!.includes(s)) : sizes
  );
};

export const withoutExisting = (pairs: SkuPair[], existing: string[]) =>
  pairs.filter((p) => !existing.includes(cellKey(p)));

/**
 * Mass Create: a SKU is active exactly when its colorway is active on the
 * Colorways tab. Returns the SKUs whose Active box has to flip.
 */
export const activeMismatches = (skus: IStyleSku[], activeColorways: string[]) =>
  skus.filter((s) => s.active !== activeColorways.includes(s.colorway));

/** New SKUs; variant numbers continue after the highest one in use. */
export const toNewSkus = (
  pairs: SkuPair[],
  articleId: string,
  current: IStyleSku[],
  user: string
): IStyleSku[] => {
  const used = current.map((s) => Number(s.variantProduction.slice(articleId.length)) || 0);
  const start = Math.max(0, ...used) + 1;
  const now = nowIso();
  return pairs.map((p, i) => {
    const variant = `${articleId}${String(start + i).padStart(3, "0")}`;
    return {
      id: newLocalId("sku"),
      active: true,
      styleSku: skuName(articleId, p),
      ...p,
      totalOrderQty: 0,
      variantSample: `S${variant}`,
      variantProduction: variant,
      createdAt: now,
      createdBy: user,
      modifiedAt: now,
      modifiedBy: user,
    };
  });
};
