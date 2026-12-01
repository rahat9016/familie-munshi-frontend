import { COLLECTION_TYPES } from "@/src/types/playbook";
import * as Yup from "yup";

export const timeScheduleSchema = Yup.object({
  name: Yup.string()
    .trim()
    .required("Time schedule is required")
    .max(60, "Time schedule can be at most 60 characters"),
  collectionType: Yup.string()
    .oneOf([...COLLECTION_TYPES], "Select a collection type")
    .required("Collection type is required"),
});

export type TimeScheduleFormType = Yup.InferType<typeof timeScheduleSchema>;
