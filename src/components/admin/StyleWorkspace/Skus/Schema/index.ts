import * as Yup from "yup";

const list = () => Yup.array().of(Yup.string().required()).required().default([]);

/** New Style SKU: pick sizes/colorways, or tick single cells in the matrix. */
export const skuCreateSchema = Yup.object({
  useMatrix: Yup.boolean().required().default(false),
  /** Empty = all. */
  sizes: list(),
  /** Empty = all active colorways. */
  colorways: list(),
  /** Ticked matrix cells, see `cellKey`. */
  cells: list().when("useMatrix", {
    is: true,
    then: (s) => s.min(1, "Tick at least one size / colorway"),
  }),
});

export type SkuCreateFormType = Yup.InferType<typeof skuCreateSchema>;

export const skuSchema = Yup.object({
  styleSku: Yup.string().trim().required("Style SKU is required").max(60),
  colorway: Yup.string().required("Colorway is required"),
  size: Yup.string().required("Size is required"),
  totalOrderQty: Yup.number()
    .typeError("Enter a number")
    .integer("Whole numbers only")
    .min(0, "Can't be negative")
    .required("Total order qty is required"),
});

export type SkuFormType = Yup.InferType<typeof skuSchema>;
