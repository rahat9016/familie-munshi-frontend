import { CARE_PURPOSES, CARE_TYPES } from "@/src/types/careLabel";
import * as Yup from "yup";

export const careInfoSchema = Yup.object({
  name: Yup.string().trim().required("Info is required").max(80, "At most 80 characters"),
  purpose: Yup.string().oneOf([...CARE_PURPOSES]).required("Purpose is required"),
  careType: Yup.string().oneOf([...CARE_TYPES]).required("Type is required"),
  symbol: Yup.string().default(""),
  german: Yup.string().trim().max(120, "At most 120 characters").default(""),
  english: Yup.string().trim().max(120, "At most 120 characters").default(""),
});

export type CareInfoFormType = Yup.InferType<typeof careInfoSchema>;
