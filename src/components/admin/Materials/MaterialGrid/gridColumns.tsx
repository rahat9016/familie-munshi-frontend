import { cn } from "@/src/lib/utils";
import Link from "next/link";
import { ReactNode } from "react";
import { IMaterial } from "../types";

export type MaterialFilterableField =
  | "code"
  | "material"
  | "materialDescription"
  | "defaultSupplierRefCode"
  | "textComposition"
  | "materialClass"
  | "materialSubClass"
  | "materialType"
  | "structure"
  | "productSuppliers"
  | "weight"
  | "yarnCount"
  | "yarnCountUnit"
  | "okForColorSpecification"
  | "materialStatus"
  | "isActive"
  | "isSustainable"
  | "createdBy";

export interface MaterialGridColumn {
  key: string;
  header: string;
  /** Default width in px; the user can drag it wider or narrower. */
  width: number;
  align?: "left" | "center" | "right";
  filterField?: MaterialFilterableField;
  /** Value used when sorting by clicking the header. */
  sortValue?: (m: IMaterial) => string;
  /** False for cells that can't carry a comment (image, actions). */
  commentable?: boolean;
  render: (m: IMaterial) => ReactNode;
}

const statusStyles: Record<string, string> = {
  Draft: "bg-slate-100 text-slate-700 border-slate-200",
  "In Development": "bg-amber-100 text-amber-800 border-amber-200",
  Approved: "bg-emerald-100 text-emerald-800 border-emerald-200",
  Rejected: "bg-red-100 text-red-700 border-red-200",
};

const yesNo = (v: boolean) => (v ? "Yes" : "No");

const text = (
  key: keyof IMaterial & string,
  header: string,
  width: number,
  extra: Partial<MaterialGridColumn> = {}
): MaterialGridColumn => ({
  key,
  header,
  width,
  filterField: key as MaterialFilterableField,
  sortValue: (m) => String(m[key] ?? ""),
  render: (m) => String(m[key] ?? "") || <span className="text-secondary-gary/50">—</span>,
  ...extra,
});

const flag = (key: "okForColorSpecification" | "isActive" | "isSustainable", header: string): MaterialGridColumn => ({
  key,
  header,
  width: 110,
  align: "center",
  filterField: key,
  sortValue: (m) => yesNo(m[key]),
  render: (m) => (
    <span className={cn("rounded px-2 py-0.5 text-xs font-medium", m[key] ? "bg-emerald-50 text-emerald-700" : "bg-light text-secondary-gary")}>
      {yesNo(m[key])}
    </span>
  ),
});

/**
 * Read-only Material list columns (PDF "Material Review" 08.12.26): values
 * are only edited on the detail page, opened from the Code.
 */
export const MATERIAL_GRID_COLUMNS: MaterialGridColumn[] = [
  text("code", "Code", 140, {
    render: (m) => (
      <Link
        href={`/admin/product-development/material/${m.id}`}
        className="font-medium text-primary underline-offset-2 hover:underline"
        title="Open to edit"
      >
        {m.code}
      </Link>
    ),
  }),
  text("material", "Material", 200, {
    render: (m) => <span className="font-medium text-secondary-dark">{m.material || "—"}</span>,
  }),
  { key: "image", header: "Image", width: 120, align: "center", commentable: false, render: () => null },
  text("materialDescription", "Material Description", 260),
  text("defaultSupplierRefCode", "Default Supplier Ref Code", 160),
  text("textComposition", "Text Composition", 170),
  text("materialClass", "Material Class", 140),
  text("materialSubClass", "Material Sub Class", 150),
  text("materialType", "Material Type", 120),
  text("structure", "Structure", 120),
  text("productSuppliers", "Product Suppliers", 200),
  text("weight", "Weight", 90, { align: "right" }),
  text("yarnCount", "Yarn Count", 100, { align: "right" }),
  text("yarnCountUnit", "Yarn Count Unit", 120),
  flag("okForColorSpecification", "OK for Color Specification"),
  text("materialStatus", "Material Status", 130, {
    render: (m) => (
      <span className={cn("inline-block rounded-md border px-2 py-0.5 text-xs font-medium", statusStyles[m.materialStatus] ?? statusStyles.Draft)}>
        {m.materialStatus || "Draft"}
      </span>
    ),
  }),
  flag("isActive", "Active"),
  flag("isSustainable", "Sustainable"),
  {
    key: "createdAt",
    header: "Created",
    width: 120,
    sortValue: (m) => m.createdAt,
    render: (m) =>
      new Date(m.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
  },
  text("createdBy", "Created By", 120),
  { key: "actions", header: "Actions", width: 90, align: "center", commentable: false, render: () => null },
];
