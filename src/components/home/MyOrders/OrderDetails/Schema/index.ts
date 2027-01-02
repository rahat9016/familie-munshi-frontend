import * as Yup from "yup";

/** My Orders → RETURN: why, and how many pieces come back. */
export const returnSchema = Yup.object({
  reasons: Yup.string().trim().required("Tell us why you return it").max(1000, "At most 1000 characters"),
  rentADressBack: Yup.boolean().default(false),
  qty: Yup.number().typeError("Enter a number").integer("Whole pieces only").min(1, "At least 1 piece").required("Quantity is required"),
});

export type ReturnFormType = Yup.InferType<typeof returnSchema>;
