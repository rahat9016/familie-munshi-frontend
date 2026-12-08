import { IMaterial } from "../types";

/** Columns the list can be sorted by (toolbar "Sort" control). */
export const MATERIAL_SORT_OPTIONS = [
  { value: "code", label: "Code" },
  { value: "material", label: "Material" },
  { value: "materialDescription", label: "Material Description" },
  { value: "defaultSupplierRefCode", label: "Default Supplier Ref Code" },
  { value: "textComposition", label: "Text Composition" },
  { value: "materialClass", label: "Material Class" },
  { value: "materialSubClass", label: "Material Sub Class" },
  { value: "structure", label: "Structure" },
  { value: "productSuppliers", label: "Product Suppliers" },
  { value: "weight", label: "Weight" },
  { value: "yarnCount", label: "Yarn Count" },
  { value: "yarnCountUnit", label: "Yarn Count Unit" },
  { value: "materialStatus", label: "Material Status" },
  { value: "createdAt", label: "Created" },
  { value: "createdBy", label: "Created By" },
] as const satisfies readonly { value: keyof IMaterial; label: string }[];

export type MaterialSortField = (typeof MATERIAL_SORT_OPTIONS)[number]["value"];
