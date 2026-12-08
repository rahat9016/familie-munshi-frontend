import { SUPPLIER_STATES } from "@/src/types/supplier";
import * as Yup from "yup";

const number = (label: string) =>
  Yup.string()
    .trim()
    .default("")
    .test("number", `${label} must be a number`, (v) => !v || !Number.isNaN(Number(v)));

/** Create needs only name + email (PDF p.3); edit adds the list columns. */
export const factorySchema = Yup.object({
  name: Yup.string().trim().required("Factory name is required").max(120, "At most 120 characters"),
  email: Yup.string().trim().required("Email is required").email("Enter a valid email"),
  isEdit: Yup.boolean().default(false),
  contactNumber: Yup.string().trim().max(40).default(""),
  address: Yup.string().trim().max(200).default(""),
  state: Yup.string().oneOf([...SUPPLIER_STATES]).default("PENDING"),
  country: Yup.string().trim().max(60).default(""),
  portOfOrigin: Yup.string().trim().max(60).default(""),
  typeOfProduct: Yup.string().trim().max(120).default(""),
  compliant: Yup.boolean().default(true),
  commission: number("Commission %").test("range", "Between 0 and 100", (v) => !v || (Number(v) >= 0 && Number(v) <= 100)),
  minOrderQuantity: number("Min order quantity"),
  minOrderSurcharge: number("Min order surcharge"),
  paymentTerms: Yup.string().default(""),
  volumeCapacity: number("Volume capacity"),
  leadTime: Yup.string().trim().max(40).default(""),
  initialMoq: number("Initial MOQ"),
  reorderMoq: number("Re-order MOQ"),
});

export type FactoryFormType = Yup.InferType<typeof factorySchema>;
