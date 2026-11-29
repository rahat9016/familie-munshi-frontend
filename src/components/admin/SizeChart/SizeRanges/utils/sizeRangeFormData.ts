import { ISize, ISizeRange } from "@/src/types/sizeChart";
import { SizeRangeFormType } from "../Schema";
import { emptySelection } from "../../utils/sizeChartUtils";

export const toFormValues = (item?: ISizeRange): SizeRangeFormType => ({
  name: item?.name ?? "",
  defaultSize: item?.defaultSize ?? "",
  image: item?.image ?? "",
});

/** New range: default size is pre-selected as its first size. */
export const toNewRange = (
  data: SizeRangeFormType
): Omit<ISizeRange, "id" | "createdAt"> => ({
  name: data.name.trim(),
  defaultSize: data.defaultSize,
  image: data.image || undefined,
  grading: true,
  dimensional: 1,
  aiPlug: false,
  selection: { ...emptySelection(), Size: [data.defaultSize] },
  enabledCells: [data.defaultSize],
  approvedSizes: [],
  rows: [],
});

/** Edit: keep the default inside the Size selection. */
export const toRangePatch = (
  item: ISizeRange,
  data: SizeRangeFormType
): Partial<ISizeRange> => ({
  name: data.name.trim(),
  defaultSize: data.defaultSize,
  image: data.image || undefined,
  selection: item.selection.Size.includes(data.defaultSize)
    ? item.selection
    : { ...item.selection, Size: [...item.selection.Size, data.defaultSize] },
});

export const sizeOptionsOf = (sizes: ISize[]) =>
  sizes.filter((s) => s.dimensionType === "Size").map((s) => s.name);
