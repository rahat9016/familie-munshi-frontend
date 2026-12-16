import * as Yup from "yup";

export const propertyStyleTypeOptions = [
  { label: "Apparel", value: "Apparel" },
  { label: "Multiple", value: "Multiple" },
];

export const propertyCollectionTypeOptions = [
  { label: "Main Collection", value: "Main Collection" },
  { label: "NOOS", value: "NOOS" },
];

/** The five steps that make up a style's "Article" number, e.g. 1.5.1.1.1. */
export const CLASSIFICATION_LEVELS = ["Group", "Parent Category", "Segment", "Category", "Sub Category"] as const;

export const stylePropertySchema = Yup.object({
  styleType: Yup.string().required("Style type is required"),
  classification: Yup.array()
    .of(Yup.object({ id: Yup.string().required(), name: Yup.string().required(), position: Yup.number().required() }))
    .length(CLASSIFICATION_LEVELS.length, "Pick all five categories")
    .required(),
  sizeChartTemplate: Yup.string().default(""),
  deliveryMonth: Yup.string().required("Delivery month is required"),
  collectionType: Yup.string().required("Collection type is required"),
  supplierId: Yup.string().default(""),
  assignedBranchName: Yup.string().default(""),
  carryOver: Yup.boolean().default(false),
  autoProtoSr: Yup.boolean().default(false),
  autoSmsSr: Yup.boolean().default(false),
  autoFfpSr: Yup.boolean().default(false),
});

export type StylePropertyFormValues = Yup.InferType<typeof stylePropertySchema>;
