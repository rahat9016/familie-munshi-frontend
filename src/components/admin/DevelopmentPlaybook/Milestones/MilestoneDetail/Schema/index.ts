import {
  COLLECTION_TYPES,
  MILESTONE_KEYS,
  MilestoneKey,
  QUARTERS,
} from "@/src/types/playbook";
import * as Yup from "yup";
import { weekdayOf } from "../../../utils/playbookUtils";

const date = () => Yup.string().defined().default("");

const onWeekday = (weekday: number, message: string) =>
  date().test("weekday", message, (v) => !v || weekdayOf(v) === weekday);

const datesShape = Object.fromEntries(
  MILESTONE_KEYS.map((k) => [k, date()])
) as Record<MilestoneKey, ReturnType<typeof date>>;

export const milestoneSchema = Yup.object({
  collectionType: Yup.string()
    .oneOf([...COLLECTION_TYPES], "Select a collection type")
    .required("Collection type is required"),
  quarter: Yup.string().oneOf(["", ...QUARTERS]).default(""),
  description: Yup.string().trim().max(500, "At most 500 characters").default(""),
  dates: Yup.object({
    ...datesShape,
    deliveryFrom: onWeekday(1, "Delivery can only start on a Monday"),
    deliveryTill: onWeekday(5, "Delivery can only end on a Friday").test(
      "after-from",
      "Must be on or after Delivery Time From",
      function (v) {
        const from = this.parent.deliveryFrom as string;
        return !v || !from || v >= from;
      }
    ),
  }).required(),
});

export type MilestoneFormType = Yup.InferType<typeof milestoneSchema>;
