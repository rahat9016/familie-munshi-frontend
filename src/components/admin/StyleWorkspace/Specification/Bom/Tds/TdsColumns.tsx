import { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import InlineTextCell from "@/src/components/admin/SizeChart/shared/InlineTextCell";
import MaterialImageCell from "@/src/components/admin/Materials/MaterialGrid/MaterialImageCell";
import { IMaterial } from "@/src/components/admin/Materials/types";
import { Checkbox } from "@/src/components/ui/checkbox";
import { IBomPlacement } from "@/src/types/styleWorkspace";
import { Copy, ImageIcon, X } from "lucide-react";
import { productColorsOf, REQUIRED_FIELDS, sourceOf, supplierOfSource, suppliersOf } from "../utils/bomUtils";
import { ColorCell, ColorOption, MaterialCodeCell, MaterialSourceCell, ProductColorsCell } from "./TdsCells";

type Column = CommentGridColumn<IBomPlacement>;

type TextKey =
  | "materialClass"
  | "keyMaterial"
  | "materialSource"
  | "supplierRefCode"
  | "description"
  | "compositionText"
  | "weight"
  | "weightUnit"
  | "qty"
  | "commonSize"
  | "sizeUnit"
  | "usage"
  | "trackingComments";

/** The colorway columns move together under this key. */
export const COLORS_KEY = "colors";
export const colorKey = (cw: string) => `color:${cw}`;

export interface TdsColumnActions {
  colorways: string[];
  colorOptions: ColorOption[];
  locked: boolean;
  materialOf: (code: string) => IMaterial | undefined;
  /** Where the material page's back arrow returns to (this BOM). */
  backHref: string;
  onPatch: (row: IBomPlacement, patch: Partial<IBomPlacement>) => void;
  onMaterialCode: (row: IBomPlacement, code: string) => void;
  onCopy: (row: IBomPlacement) => void;
  onDelete: (row: IBomPlacement) => void;
}

const missing = (row: IBomPlacement, key: keyof IBomPlacement) =>
  REQUIRED_FIELDS.includes(key) && !String(row[key] ?? "") && "bg-red-400/70";

/** TDS placements table columns (review 10.12.26). Keyed by movable column key. */
export const GetTdsColumns = ({
  colorways,
  colorOptions,
  locked,
  materialOf,
  backHref,
  onPatch,
  onMaterialCode,
}: Omit<TdsColumnActions, "onCopy" | "onDelete">): Record<string, { label: string; columns: Column[] }> => {
  const text = (key: TextKey, header: string, minWidth: string, opts: { multiline?: boolean; list?: string } = {}) => ({
    label: header,
    columns: [
      {
        key,
        header,
        minWidth,
        noPadding: true,
        filterValue: (r: IBomPlacement) => String(r[key] ?? ""),
        cellClassName: (r: IBomPlacement) => missing(r, key),
        render: (r: IBomPlacement) => (
          <div className="px-1 py-1">
            <InlineTextCell
              multiline={opts.multiline ?? true}
              list={opts.list}
              value={String(r[key] ?? "")}
              disabled={locked}
              placeholder={REQUIRED_FIELDS.includes(key) ? "required" : ""}
              maxLength={1000}
              className="text-xs"
              ariaLabel={header}
              onCommit={(v) => onPatch(r, { [key]: v })}
            />
          </div>
        ),
      } satisfies Column,
    ],
  });

  return {
    materialClass: text("materialClass", "Material Class", "min-w-28"),
    materialCode: {
      label: "Product (Material Code)",
      columns: [
        {
          key: "materialCode",
          header: "Product",
          minWidth: "min-w-36",
          filterValue: (r) => r.materialCode,
          cellClassName: (r) => missing(r, "materialCode"),
          render: (r) => {
            const m = materialOf(r.materialCode);
            return (
              <MaterialCodeCell
                key={r.materialCode}
                value={r.materialCode}
                href={m ? `/admin/product-development/material/${m.id}?back=${encodeURIComponent(backHref)}` : undefined}
                disabled={locked}
                onCommit={(code) => onMaterialCode(r, code)}
              />
            );
          },
        },
      ],
    },
    image: {
      label: "Image",
      columns: [
        {
          key: "image",
          header: "Image",
          align: "center",
          minWidth: "min-w-28",
          render: (r) => {
            const m = materialOf(r.materialCode);
            return m ? (
              <MaterialImageCell material={m} />
            ) : (
              <span className="mx-auto flex size-20 items-center justify-center rounded-md border border-light-dark bg-light" title="No material picked">
                <ImageIcon className="size-6 text-secondary-gary/60" />
              </span>
            );
          },
        },
      ],
    },
    keyMaterial: text("keyMaterial", "Key Material Title", "min-w-40", { multiline: false, list: "key-material-titles" }),
    qty: text("qty", "Qty", "min-w-16", { multiline: false }),
    commonSize: text("commonSize", "Common Size", "min-w-24", { multiline: false }),
    sizeUnit: text("sizeUnit", "Size Unit of Measure", "min-w-24", { multiline: false }),
    usage: text("usage", "Usage", "min-w-56"),
    commonColor: {
      label: "Common Color",
      columns: [
        {
          key: "commonColor",
          header: "Common Color",
          minWidth: "min-w-36",
          filterValue: (r) => r.commonColor ?? "",
          render: (r) => (
            <ColorCell
              value={r.commonColor ?? ""}
              label="Common color"
              options={colorOptions}
              disabled={locked}
              onCommit={(v) => {
                // Shows in every product color of the row.
                const colors = { ...r.colors };
                if (v) productColorsOf(r, colorways).forEach((cw) => (colors[cw] = v));
                onPatch(r, { commonColor: v, colors });
              }}
            />
          ),
        },
      ],
    },
    [COLORS_KEY]: {
      label: "Colorway colors",
      columns: colorways.map(
        (cw): Column => ({
          key: colorKey(cw),
          header: cw,
          minWidth: "min-w-36",
          filterValue: (r) => r.colors[cw] ?? "",
          // Deselected in "Only for Product Colors" → locked.
          cellClassName: (r) =>
            productColorsOf(r, colorways).includes(cw) ? "bg-sky-50/40" : "bg-slate-200/80 cursor-not-allowed",
          render: (r) =>
            productColorsOf(r, colorways).includes(cw) ? (
              <ColorCell
                value={r.colors[cw] ?? ""}
                label={`Color for ${cw}`}
                options={colorOptions}
                disabled={locked}
                onCommit={(v) => onPatch(r, { colors: { ...r.colors, [cw]: v } })}
              />
            ) : (
              <span className="block text-xs text-secondary-gary" title={`Not used for ${cw}`}>
                —
              </span>
            ),
        })
      ),
    },
    onlyForProductColors: {
      label: "Only for Product Colors",
      columns: [
        {
          key: "onlyForProductColors",
          header: "Only for Product Colors",
          minWidth: "min-w-40",
          filterValue: (r) => productColorsOf(r, colorways),
          render: (r) => (
            <ProductColorsCell
              colorways={colorways}
              selected={productColorsOf(r, colorways)}
              disabled={locked}
              onChange={(sel) =>
                onPatch(r, { onlyForProductColors: sel.length === colorways.length ? "" : sel.join(", ") })
              }
            />
          ),
        },
      ],
    },
    trackingChange: {
      label: "Tracking Change",
      columns: [
        {
          key: "trackingChange",
          header: "Tracking Change",
          align: "center",
          minWidth: "min-w-24",
          filterValue: (r) => (r.trackingChange ? "Yes" : "No"),
          render: (r) => (
            <Checkbox
              checked={r.trackingChange}
              disabled={locked}
              aria-label="Tracking change"
              onCheckedChange={(v) => onPatch(r, { trackingChange: v === true })}
              className="mx-auto"
            />
          ),
        },
      ],
    },
    trackingComments: text("trackingComments", "Tracking Comments", "min-w-48"),
    materialSource: {
      label: "Material Source",
      columns: [
        {
          key: "materialSource",
          header: "Material Source",
          minWidth: "min-w-44",
          filterValue: (r) => r.materialSource,
          cellClassName: (r) => missing(r, "materialSource"),
          render: (r) => {
            const m = materialOf(r.materialCode);
            return (
              <MaterialSourceCell
                code={m?.code ?? r.materialCode}
                supplier={supplierOfSource(r.materialSource)}
                suppliers={m ? suppliersOf(m) : []}
                disabled={locked}
                onPick={(s) => onPatch(r, { materialSource: sourceOf(m?.code ?? r.materialCode, s) })}
              />
            );
          },
        },
      ],
    },
    supplierRefCode: text("supplierRefCode", "Supplier Ref Code", "min-w-32"),
    description: text("description", "Material Description", "min-w-60"),
    compositionText: text("compositionText", "Composition Text", "min-w-40"),
    weight: text("weight", "Weight", "min-w-20", { multiline: false }),
    weightUnit: text("weightUnit", "Weight Unit", "min-w-24", { multiline: false }),
  };
};

export const tdsActionsColumn = ({ locked, onCopy, onDelete }: Pick<TdsColumnActions, "locked" | "onCopy" | "onDelete">): Column => ({
  key: "actions",
  header: "Actions",
  align: "center",
  commentable: false,
  render: (r) =>
    locked ? null : (
      <div className="flex justify-center gap-1">
        <button type="button" title="Copy row" aria-label="Copy row" onClick={() => onCopy(r)} className="inline-flex size-7 items-center justify-center rounded text-secondary-gary hover:bg-light hover:text-primary">
          <Copy className="size-3.5" />
        </button>
        <button type="button" title="Delete row" aria-label="Delete row" onClick={() => onDelete(r)} className="inline-flex size-7 items-center justify-center rounded text-secondary-gary hover:bg-rose-50 hover:text-rose-600">
          <X className="size-4" />
        </button>
      </div>
    ),
});
