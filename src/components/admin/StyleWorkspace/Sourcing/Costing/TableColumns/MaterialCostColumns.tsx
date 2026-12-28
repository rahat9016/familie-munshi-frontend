import MaterialImageCell from "@/src/components/admin/Materials/MaterialGrid/MaterialImageCell";
import { IMaterial } from "@/src/components/admin/Materials/types";
import InlineTextCell from "@/src/components/admin/SizeChart/shared/InlineTextCell";
import { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { IMaterialCost } from "@/src/types/styleWorkspace";
import { ImageIcon, Trash2 } from "lucide-react";
import { materialLineTotal, pricePerUnit, qtyUsage } from "../utils/costingUtils";

export interface MaterialCostColumnActions {
  /** Material of the library behind a BOM line (by material code). */
  materialOf: (code?: string) => IMaterial | undefined;
  /** First active colorway of the style, shown in the header. */
  firstColorway: string;
  readOnly: boolean;
  onPatch: (m: IMaterialCost, patch: Partial<IMaterialCost>) => void;
  onRemove: (m: IMaterialCost) => void;
}

const num = (v: string) => {
  const n = Number(v.replace(",", "."));
  return Number.isFinite(n) ? n : 0;
};

/** Text from the BOM: read-only, wraps so the cell grows with it. */
const bomText = (v?: string) => <span className="block text-xs text-secondary">{v || "—"}</span>;

export const GetMaterialCostColumns = ({
  materialOf,
  firstColorway,
  readOnly,
  onPatch,
  onRemove,
}: MaterialCostColumnActions): CommentGridColumn<IMaterialCost>[] => {
  // BOM lines take these from the TDS; hand-added lines are typed in.
  const text = (key: "keyMaterial" | "materialSource" | "description" | "color", m: IMaterialCost, label: string) =>
    m.placementId ? (
      bomText(key === "materialSource" ? m.materialSource || m.product : m[key])
    ) : (
      <InlineTextCell
        multiline
        ariaLabel={label}
        disabled={readOnly}
        maxLength={key === "description" ? 300 : 120}
        value={(key === "materialSource" ? m.materialSource || m.product : m[key]) ?? ""}
        onCommit={(v) => onPatch(m, { [key]: v })}
        className="text-xs"
      />
    );
  const cost = (key: "unitCost" | "exchangeRate" | "qty" | "wastage", m: IMaterialCost, label: string) =>
    key === "qty" && m.qtyFromBom ? (
      <span className="block text-center text-xs text-secondary">{m.qty}</span>
    ) : (
      <InlineTextCell
        numeric
        align="center"
        ariaLabel={label}
        disabled={readOnly}
        value={String(m[key])}
        onCommit={(v) => onPatch(m, { [key]: num(v) })}
        className="text-xs"
      />
    );

  return [
    { key: "section", header: "BOM Section", minWidth: "min-w-28", filterValue: (m) => m.section, render: (m) => <span className="text-xs text-primary">{m.section}</span> },
    { key: "keyMaterial", header: "Key Material Title", minWidth: "min-w-40", filterValue: (m) => m.keyMaterial, render: (m) => text("keyMaterial", m, `Key Material Title of ${m.keyMaterial || "line"}`) },
    {
      key: "image",
      header: "Image",
      align: "center",
      minWidth: "min-w-24",
      render: (m) => {
        const material = materialOf(m.materialCode);
        return material ? (
          <MaterialImageCell material={material} />
        ) : (
          <span className="mx-auto flex size-20 items-center justify-center rounded-md border border-light-dark bg-light" title="No material on this BOM line">
            <ImageIcon className="size-6 text-secondary-gary/60" />
          </span>
        );
      },
    },
    { key: "materialSource", header: "Material Source", minWidth: "min-w-36", filterValue: (m) => m.materialSource || m.product, render: (m) => text("materialSource", m, `Material Source of ${m.keyMaterial || "line"}`) },
    { key: "description", header: "Material Description", minWidth: "min-w-56", render: (m) => text("description", m, `Material Description of ${m.keyMaterial || "line"}`) },
    {
      key: "color",
      header: firstColorway ? `1st Colorway (${firstColorway})` : "1st Colorway",
      minWidth: "min-w-32",
      filterValue: (m) => m.color,
      render: (m) => text("color", m, `1st Colorway of ${m.keyMaterial || "line"}`),
    },
    { key: "unitCost", header: "Unit Cost", align: "center", minWidth: "min-w-24", render: (m) => cost("unitCost", m, `Unit Cost of ${m.keyMaterial || "line"}`) },
    { key: "exchangeRate", header: "Exchange Rate", align: "center", minWidth: "min-w-24", render: (m) => cost("exchangeRate", m, `Exchange Rate of ${m.keyMaterial || "line"}`) },
    { key: "pricePerUnit", header: "Price per Unit", align: "center", render: (m) => <span className="text-xs">{pricePerUnit(m)}</span> },
    { key: "qty", header: "Qty", align: "center", minWidth: "min-w-20", render: (m) => cost("qty", m, `Qty of ${m.keyMaterial || "line"}`) },
    { key: "wastage", header: "Wastage %", align: "center", minWidth: "min-w-20", render: (m) => cost("wastage", m, `Wastage of ${m.keyMaterial || "line"}`) },
    { key: "qtyUsage", header: "Qty Usage", align: "center", render: (m) => <span className="text-xs">{qtyUsage(m).toFixed(3)}</span> },
    { key: "materialTotal", header: "Material Total", align: "center", render: (m) => <span className="text-xs font-semibold">{materialLineTotal(m).toFixed(3)}</span> },
    {
      key: "actions",
      header: "",
      align: "center",
      commentable: false,
      render: (m) =>
        m.placementId || readOnly ? null : (
          <button type="button" aria-label="Remove line" onClick={() => onRemove(m)} className="text-secondary-gary hover:text-rose-500">
            <Trash2 className="size-3.5" />
          </button>
        ),
    },
  ];
};
