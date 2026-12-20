import * as Yup from "yup";

export const inspectionSchema = Yup.object({
  style: Yup.string().required("Article is required"),
  date: Yup.string().required("Inspection date is required"),
  inspectedBy: Yup.string().trim().required("Inspector is required").max(60),
  po: Yup.string().required("PO is required"),
  colorway: Yup.string().required("Colorway is required"),
  productType: Yup.string().oneOf(["Final Goods", "Inline", "Pre-Production"]).required(),
  branch: Yup.string().trim().required("Branch is required").max(60),
  supplier: Yup.string().required("Supplier is required"),
  sizes: Yup.string().trim().max(200).default(""),
  state: Yup.string().oneOf(["PENDING", "PASSED", "FAILED"]).required(),
  batch: Yup.string().trim().default("Batch 1"),
  washTest: Yup.string().default(""),
  opticalTest: Yup.string().default(""),
  msmtTest: Yup.string().default(""),
});

export type InspectionFormType = Yup.InferType<typeof inspectionSchema>;
