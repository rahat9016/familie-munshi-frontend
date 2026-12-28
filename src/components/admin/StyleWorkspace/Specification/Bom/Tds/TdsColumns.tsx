import { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import InlineTextCell from "@/src/components/admin/SizeChart/shared/InlineTextCell";
import MaterialImageCell from "@/src/components/admin/Materials/MaterialGrid/MaterialImageCell";
import { IMaterial } from "@/src/components/admin/Materials/types";
import { Checkbox } from "@/src/components/ui/checkbox";
import { IBomPlacement, KEY_MATERIAL_TITLES } from "@/src/types/styleWorkspace";
import { Copy, ImageIcon, ListChecks, Palette, Pencil, Ruler, X } from "lucide-react";
import { productColorsOf, REQUIRED_FIELDS, sourceOf, supplierOfSource, suppliersOf } from "../utils/bomUtils";
import { ColorOption, MaterialCodeCell, MaterialSourceCell, PickerSpec, PickTextCell, ProductColorsCell } from "./TdsCells";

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
  /** The style's active colorways: one color column each. */
  colorways: string[];
  /** Every colorway of the Color Way library ("Pick from Colorways"). */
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

const KEY_TITLE_OPTIONS = KEY_MATERIAL_TITLES.map((k) => ({ value: k, label: k }));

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

  // "Pick from Colorways" (Color Way library) and, via the pencil, the
  // row material's Colored Materials (review 21.12.2026).
  /** Listed while a colour cell is edited: the row material's Colored Materials. */
  const coloredSuggestions = (r: IBomPlacement) => ({
    title: "Colored Materials",
    options: (materialOf(r.materialCode)?.coloredMaterials ?? []).map((c) => ({
      value: c.name,
      label: [c.name, c.pantone].filter(Boolean).join(" · "),
    })),
  });

  const colorPickers = (r: IBomPlacement): PickerSpec[] => {
    const m = materialOf(r.materialCode);
    return [
      { title: "Pick from Colorways", icon: Palette, options: colorOptions, empty: "No colorways in the Color Way library yet." },
      {
        title: "Pick from Colored Materials",
        icon: Pencil,
        options: (m?.coloredMaterials ?? []).map((c) => ({
          value: c.name,
          label: [c.name, c.pantone].filter(Boolean).join(" · "),
        })),
        empty: m ? `No colored materials on ${m.code} yet.` : "Pick a material from the library first.",
      },
    ];
  };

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
    keyMaterial: {
      label: "Key Material Title",
      columns: [
        {
          key: "keyMaterial",
          header: "Key Material Title",
          minWidth: "min-w-40",
          filterValue: (r) => r.keyMaterial,
          render: (r) => (
            <PickTextCell
              value={r.keyMaterial}
              label="Key Material Title"
              disabled={locked}
              pickers={[{ title: "Pick a Key Material Title", icon: ListChecks, options: KEY_TITLE_OPTIONS, empty: "" }]}
              onCommit={(keyMaterial) => onPatch(r, { keyMaterial })}
            />
          ),
        },
      ],
    },
    qty: text("qty", "Qty", "min-w-16", { multiline: false }),
    commonSize: {
      label: "Common Size",
      columns: [
        {
          key: "commonSize",
          header: "Common Size",
          minWidth: "min-w-28",
          filterValue: (r) => r.commonSize,
          render: (r) => {
            const m = materialOf(r.materialCode);
            // Material → Sizes tab (sort order), then the older "Sizes" text list.
            const sizes = [
              ...new Set([
                ...[...(m?.materialSizes ?? [])].sort((a, b) => a.sortOrder - b.sortOrder).map((z) => z.size),
                ...(m?.sizes ?? "").split(/[,;]/).map((z) => z.trim()),
              ]),
            ].filter(Boolean);
            const options = sizes.map((z) => ({ value: z, label: z }));
            return (
              <PickTextCell
                value={r.commonSize}
                label="Common Size"
                disabled={locked}
                maxLength={60}
                // Type freely, or pick one of the product's sizes while editing (review 29.12.2026).
                suggestions={{ title: m ? `Sizes of ${m.code}` : "Sizes", options }}
                pickers={[
                  {
                    title: "Pick from the material's Sizes",
                    icon: Ruler,
                    options,
                    empty: m ? `No sizes on ${m.code} yet (material → Sizes tab).` : "Pick a material from the library first.",
                  },
                ]}
                onCommit={(commonSize) => onPatch(r, { commonSize })}
              />
            );
          },
        },
      ],
    },
    sizeUnit: {
      label: "Size Unit of Measure",
      columns: [
        {
          key: "sizeUnit",
          header: "Size Unit of Measure",
          minWidth: "min-w-24",
          noPadding: true,
          filterValue: (r) => r.sizeUnit || materialOf(r.materialCode)?.sizeUnitOfMeasure || "",
          // Comes from the product code; a value typed here is kept for this
          // style only and never changes the material (review 21.12.2026).
          render: (r) => {
            const fromMaterial = materialOf(r.materialCode)?.sizeUnitOfMeasure ?? "";
            return (
              <div className="px-1 py-1" title={r.sizeUnit ? "Set for this style" : fromMaterial ? "From the product code" : undefined}>
                <InlineTextCell
                  value={r.sizeUnit || fromMaterial}
                  disabled={locked}
                  placeholder=""
                  maxLength={40}
                  className="text-xs"
                  ariaLabel="Size Unit of Measure"
                  onCommit={(v) => onPatch(r, { sizeUnit: v === fromMaterial ? "" : v })}
                />
              </div>
            );
          },
        },
      ],
    },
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
            <PickTextCell
              value={r.commonColor ?? ""}
              label="Common color"
              pickers={colorPickers(r)}
              suggestions={coloredSuggestions(r)}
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
              <PickTextCell
                value={r.colors[cw] ?? ""}
                label={`Color for ${cw}`}
                pickers={colorPickers(r)}
              suggestions={coloredSuggestions(r)}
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
