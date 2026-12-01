import * as Yup from "yup";

export const newFromStyleSchema = Yup.object({
  template: Yup.string().required("Template is required"),
  colorways: Yup.array(Yup.string().required()).default([]),
  sizeChartTemplate: Yup.string().default(""),
  deliveryMonth: Yup.string().required("Delivery month is required"),
  collectionType: Yup.string().required("Collection type is required"),
  styleSubClass: Yup.string().default(""),
  carryOver: Yup.boolean().default(false),
  autoProtoSr: Yup.boolean().default(true),
  autoSmsSr: Yup.boolean().default(true),
  autoFfpSr: Yup.boolean().default(true),
  supplier: Yup.string().default(""),
  assignedAgent: Yup.string().default(""),
  revisionBehavior: Yup.string().default("Copy Phase Current Revisions"),
  generalData: Yup.array(Yup.string().required()).default([]),
  styleData: Yup.array(Yup.string().required()).default([]),
  dataSheets: Yup.array(Yup.string().required()).default([]),
});

export type NewFromStyleFormType = Yup.InferType<typeof newFromStyleSchema>;
