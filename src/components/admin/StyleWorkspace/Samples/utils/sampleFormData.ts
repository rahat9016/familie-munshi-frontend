import { ISample, SampleType } from "@/src/types/styleWorkspace";
import { newLocalId, nowIso } from "@/src/utils/createLocalStore";
import { SUPPLIERS } from "../../data/mockWorkspaceData";
import { joinList, splitList } from "../../utils/workspaceUtils";
import { SampleFormType } from "../Schema";

export const SUPPLIER_OPTIONS = SUPPLIERS.map((s) => ({ label: s.name, value: s.name }));
export const COLORS_SIZES_OPTIONS = [
  { label: "Colors and Sizes", value: "Colors and Sizes" },
  { label: "Colors only", value: "Colors only" },
];

export const toFormValues = (item?: ISample): SampleFormType => ({
  supplier: item?.supplier ?? SUPPLIERS[0].name,
  type: item?.type ?? "Development Sample",
  alternateSizeRange: "",
  colorsSizesMode: item && !item.size ? "Colors only" : "Colors and Sizes",
  colors: splitList(item?.colorway ?? ""),
  sizes: splitList(item?.size ?? ""),
  quantity: item?.quantity ?? 1,
});

export const sampleName = (type: string, articleId: string, supplier: string, color: string) =>
  `${type} - ${articleId} - ${supplier} - ${color}`;

/** One sample per color × size (or per color when sizes are not used). */
export const toNewSamples = (data: SampleFormType, articleId: string): ISample[] => {
  const supplier = SUPPLIERS.find((s) => s.name === data.supplier);
  const sizes = data.colorsSizesMode === "Colors only" || !data.sizes.length ? [""] : data.sizes;
  return data.colors.flatMap((color) =>
    sizes.map((size) => ({
      id: newLocalId("smp"),
      name: sampleName(data.type, articleId, data.supplier, color),
      supplier: data.supplier,
      supplierId: supplier?.id ?? "",
      type: data.type as SampleType,
      requestStatus: "Requested" as const,
      supplierRequest: "",
      colorway: color,
      size,
      quantity: data.quantity,
      specialInstructions: "",
      supplierPo: "",
      planHandoverDate: "",
      approvalStatus: "" as const,
      receivedDate: "",
      reviewDate: "",
      responsibleUsers: "",
      createdAt: nowIso(),
    }))
  );
};

export const toSamplePatch = (data: SampleFormType, articleId: string, item: ISample): Partial<ISample> => {
  const supplier = SUPPLIERS.find((s) => s.name === data.supplier);
  const color = joinList(data.colors) || item.colorway;
  return {
    supplier: data.supplier,
    supplierId: supplier?.id ?? item.supplierId,
    type: data.type as SampleType,
    colorway: color,
    size: data.colorsSizesMode === "Colors only" ? "" : (joinList(data.sizes) || item.size),
    quantity: data.quantity,
    name: sampleName(data.type, articleId, data.supplier, color),
  };
};

/** Overview panel numbers. */
export const sampleOverview = (data: Partial<SampleFormType>) => {
  const colors = data.colors?.length ?? 0;
  const sizes = data.colorsSizesMode === "Colors only" ? 1 : (data.sizes?.length ?? 0);
  return {
    suppliers: data.supplier ? 1 : 0,
    colorways: colors,
    sizes: data.colorsSizesMode === "Colors only" ? 0 : sizes,
    samples: colors * sizes,
  };
};
