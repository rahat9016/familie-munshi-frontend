import * as Yup from "yup";

export const inspectionSchema = Yup.object({
  date: Yup.string().required("Inspection date is required"),
  inspectedBy: Yup.string().trim().required("Inspector is required").max(60),
  po: Yup.string().required("PO is required"),
  colorway: Yup.string().required("Colorway is required"),
  productType: Yup.string().oneOf(["Final Goods", "Inline", "Pre-Production"]).required(),
  supplier: Yup.string().required("Supplier is required"),
  batch: Yup.string().trim().default("Batch 1"),
});

export type InspectionFormType = Yup.InferType<typeof inspectionSchema>;
