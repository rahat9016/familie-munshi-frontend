import * as Yup from "yup";

/** Empty number box → undefined (the item quantity is optional). */
const optionalPieces = Yup.number()
  .transform((value, original) => (original === "" || original === null ? undefined : value))
  .typeError("Enter a number")
  .integer("Whole pieces only")
  .min(1, "At least 1")
  .optional();

/** My Orders → RETURN: the items sent back, why, and how many pieces in all. */
export const returnSchema = Yup.object({
  items: Yup.array(
    Yup.object({
      lineIndex: Yup.number().required(),
      qty: optionalPieces,
    })
  )
    .min(1, "Pick the item(s) you return")
    .required(),
  reasons: Yup.string().trim().required("Tell us why you return it").max(1000, "At most 1000 characters"),
  rentADressBack: Yup.boolean().default(false),
  qty: Yup.number().typeError("Enter a number").integer("Whole pieces only").min(1, "At least 1 piece").required("Quantity is required"),
});

export type ReturnFormType = Yup.InferType<typeof returnSchema>;
