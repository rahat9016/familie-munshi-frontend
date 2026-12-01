import { ISpecItem, ISpecSheet, SpecType } from "@/src/types/styleWorkspace";
import { newLocalId, nowIso } from "@/src/utils/createLocalStore";
import { SpecSheetFormType } from "../Schema";

export const emptyItem = (specItem = "", code = "", description = ""): ISpecItem => ({
  id: newLocalId("si"),
  specItem,
  code,
  description,
  comments: Array.from({ length: 10 }, () => ""),
  testResult: "",
  before: "0.0",
  after: "0.0",
  requirement: "",
  comment: "",
  compleLength: "0.0",
  seamTwisting: "0.0",
});

export const newSpecSheet = (d: SpecSheetFormType): ISpecSheet => ({
  id: newLocalId("spec"),
  name: d.name.trim() || (d.specType === "Wash Test" ? "Wash Test" : "Stitching Item"),
  specType: d.specType as SpecType,
  description: d.description.trim(),
  state: "DRAFT",
  inspectionRelevant: false,
  sections: [],
  modifiedAt: nowIso(),
  modifiedBy: "Md Shah Miran Munshi",
});

const n = (v: string) => Number(v.replace(",", ".")) || 0;

/** Shrinkage % from before → after process. */
export const shrinkage = (i: ISpecItem) => {
  const b = n(i.before);
  return b ? `${(((n(i.after) - b) / b) * 100).toFixed(1)}%` : "0.0%";
};

/** Seam twisting % relative to the measured length. */
export const seamTwistingPct = (i: ISpecItem) => {
  const len = n(i.compleLength);
  return len ? `${((n(i.seamTwisting) / len) * 100).toFixed(1)}%` : "0.0%";
};
