import { ISpecItem, ISpecSheet } from "@/src/types/styleWorkspace";
import { seamTwistingPct, shrinkage } from "./specUtils";

/** Text columns a spec item can hold (besides Spec Item and Image). */
export type SpecField =
  | "testResult"
  | "before"
  | "after"
  | "requirement"
  | "comment"
  | "compleLength"
  | "seamTwisting"
  | "description";

export interface SpecFieldDef {
  key: string;
  header: string;
  /** Printed / filtered value. */
  value: (item: ISpecItem) => string;
  /** Editable field; absent = calculated (read-only). */
  edit?: { field: SpecField } | { comment: number };
  numeric?: boolean;
}

export const IMAGE_KEY = "image";

const stitchColumns: SpecFieldDef[] = Array.from({ length: 10 }, (_, i) => ({
  key: `comment${i + 1}`,
  header: `Stitch Comment ${i + 1}`,
  value: (item) => item.comments[i] ?? "",
  edit: { comment: i },
}));

const field = (key: SpecField, header: string, numeric = false): SpecFieldDef => ({
  key,
  header,
  value: (item) => item[key] ?? "",
  edit: { field: key },
  numeric,
});

const washColumns: SpecFieldDef[] = [
  field("testResult", "Test Result"),
  field("before", "Before Process", true),
  field("after", "After Process", true),
  { key: "shrinkage", header: "Shrinkage", value: shrinkage },
  field("requirement", "Shrinkage Requirement"),
  field("comment", "Comment"),
  field("compleLength", "Comple length (cm)", true),
  field("seamTwisting", "Seam Twisting", true),
  { key: "seamTwistingPct", header: "Seam Twisting %", value: seamTwistingPct },
  field("description", "Description"),
];

/** Data columns of a sheet, in table order (after Spec Item / Image). */
export const specFieldsOf = (sheet: Pick<ISpecSheet, "specType">) =>
  sheet.specType === "Wash Test" ? washColumns : stitchColumns;

/** Defaults of a new row ("0.0", "0.0%") count as empty. */
const filled = (v: string) => {
  const t = v.trim();
  return t !== "" && !/^0([.,]0+)?%?$/.test(t);
};

/**
 * What a PDF shows of a sheet: only rows with data entered, and only the
 * columns that hold data in those rows (review of Spec 10.12.26).
 */
export const filledSpecTable = (sheet: ISpecSheet) => {
  const fields = specFieldsOf(sheet);
  const sections = sheet.sections
    .map((sec) => ({
      name: sec.name,
      items: sec.items.filter((i) => !!i.image || fields.some((f) => filled(f.value(i)))),
    }))
    .filter((sec) => sec.items.length > 0);
  const items = sections.flatMap((s) => s.items);
  const withImage = items.some((i) => !!i.image);
  const columns = fields.filter((f) => items.some((i) => filled(f.value(i))));
  return { sections, columns, withImage };
};
