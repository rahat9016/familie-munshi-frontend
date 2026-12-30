import * as Yup from "yup";
import { HEIGHT_RANGE_CM } from "../utils/bodySize";

/** Empty input → undefined so `required` shows the right message. */
const optionalNumber = () =>
  Yup.number()
    .transform((value, original) => (original === "" || Number.isNaN(value) ? undefined : value))
    .typeError("Enter a number")
    .optional();

export const heightSchema = Yup.object({
  unit: Yup.string().oneOf(["cm", "ft"] as const).required(),
  cm: optionalNumber().when("unit", {
    is: "cm",
    then: (s) =>
      s
        .required("Enter your height")
        .min(HEIGHT_RANGE_CM.min, `At least ${HEIGHT_RANGE_CM.min} cm`)
        .max(HEIGHT_RANGE_CM.max, `At most ${HEIGHT_RANGE_CM.max} cm`),
  }),
  feet: optionalNumber().when("unit", {
    is: "ft",
    then: (s) => s.required("Feet").integer("Whole feet").min(4, "4–7 ft").max(7, "4–7 ft"),
  }),
  inches: optionalNumber().when("unit", {
    is: "ft",
    then: (s) => s.min(0, "0–11 in").max(11.9, "0–11 in"),
  }),
});

export type HeightFormType = Yup.InferType<typeof heightSchema>;
