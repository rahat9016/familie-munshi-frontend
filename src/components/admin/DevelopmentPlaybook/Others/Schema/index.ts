import { APPLICATION_AREAS } from "@/src/types/playbook";
import * as Yup from "yup";

/** Pictures one option can carry. */
export const MAX_OPTION_IMAGES = 10;

export const otherOptionSchema = Yup.object({
  name: Yup.string()
    .trim()
    .required("Option name is required")
    .max(60, "At most 60 characters"),
  type: Yup.string()
    .trim()
    .required("Others type is required")
    .max(60, "At most 60 characters"),
  applicationArea: Yup.string()
    .oneOf([...APPLICATION_AREAS], "Select an application area")
    .required("Application area is required"),
  description: Yup.string().trim().max(300, "At most 300 characters").default(""),
  images: Yup.array(Yup.string().required())
    .max(MAX_OPTION_IMAGES, `At most ${MAX_OPTION_IMAGES} pictures`)
    .default([]),
});

export type OtherOptionFormType = Yup.InferType<typeof otherOptionSchema>;
