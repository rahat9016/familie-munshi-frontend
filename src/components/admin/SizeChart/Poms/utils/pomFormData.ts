import { IPom } from "@/src/types/sizeChart";
import { PomFormType } from "../Schema";

export const POM_STATUS_OPTIONS = ["Active", "Inactive"] as const;

export const toFormValues = (item?: IPom): PomFormType => ({
  code: item?.code ?? "",
  description: item?.description ?? "",
  image: item?.image ?? "",
  active: item?.active ?? true,
});

export const toPomPayload = (data: PomFormType) => ({
  code: data.code.trim(),
  description: data.description.trim(),
  image: data.image || undefined,
  active: data.active,
});

/** Numeric-aware sort: "0036" < "0112" < "1102". */
export const comparePomCode = (a: IPom, b: IPom) =>
  a.code.localeCompare(b.code, undefined, { numeric: true });
