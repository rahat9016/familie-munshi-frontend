import * as Yup from "yup";

const pieces = (label: string) =>
  Yup.number()
    .typeError("Enter a number")
    .integer("Whole pieces only")
    .min(1, "At least 1 piece")
    .required(`${label} is required`);

/** Actual TA → + ADD PO. */
export const receivedPoSchema = Yup.object({
  articleId: Yup.string().trim().required("Pick a style"),
  po: Yup.string().trim().required("Pick a Supplier PO"),
  qty: pieces("Received Quantity"),
});

export type ReceivedPoFormType = Yup.InferType<typeof receivedPoSchema>;

/** Actual TA → ⋮ Edit. */
export const receivedQtySchema = Yup.object({ qty: pieces("Received Quantity") });

export type ReceivedQtyFormType = Yup.InferType<typeof receivedQtySchema>;

/** AWB → ⋮ Tracking Number. */
export const trackingSchema = Yup.object({
  trackingNumber: Yup.string().trim().required("Tracking number is required").max(60, "At most 60 characters"),
});

export type TrackingFormType = Yup.InferType<typeof trackingSchema>;
