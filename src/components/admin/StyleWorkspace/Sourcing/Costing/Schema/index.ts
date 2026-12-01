import { QUOTE_STATUSES } from "@/src/types/styleWorkspace";
import * as Yup from "yup";

const num = (label: string) =>
  Yup.number().typeError(`${label} must be a number`).min(0, `${label} can't be negative`).required(`${label} is required`);

export const quoteSchema = Yup.object({
  supplierRequest: Yup.string().required("Supplier request is required"),
  supplier: Yup.string().required("Supplier is required"),
  quoteStatus: Yup.string().oneOf([...QUOTE_STATUSES]).required("Quote status is required"),
  offeredPrice: num("Offered price"),
  colors: Yup.array(Yup.string().required()).default([]),
  minQtyPerColor: num("Minimum qty per color").integer("Whole numbers only"),
  minQtyPerOrder: num("Minimum qty per order").integer("Whole numbers only"),
  transportMode: Yup.string().default("L"),
  plannedHandoverDate: Yup.string().default(""),
});

export type QuoteFormType = Yup.InferType<typeof quoteSchema>;
