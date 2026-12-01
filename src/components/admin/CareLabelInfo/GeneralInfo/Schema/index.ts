import { CARE_PURPOSES } from "@/src/types/careLabel";
import * as Yup from "yup";

export const generalInfoSchema = Yup.object({
  name: Yup.string().trim().required("Info is required").max(160, "At most 160 characters"),
  purpose: Yup.string().oneOf([...CARE_PURPOSES]).required("Purpose is required"),
  infoType: Yup.string().trim().required("Type is required").max(40, "At most 40 characters"),
});

export type GeneralInfoFormType = Yup.InferType<typeof generalInfoSchema>;
