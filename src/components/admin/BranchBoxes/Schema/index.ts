import { STOCK_MOVE_REASONS } from "@/src/types/branchBox";
import * as Yup from "yup";

export const boxSchema = Yup.object({
  code: Yup.string().trim().required("Box code is required").max(30, "Box code must be at most 30 characters"),
  name: Yup.string().trim().default("").max(80, "Name must be at most 80 characters"),
  note: Yup.string().trim().default("").max(300, "Note must be at most 300 characters"),
});

export type BoxFormType = Yup.InferType<typeof boxSchema>;

export const stockMoveSchema = Yup.object({
  reason: Yup.mixed<(typeof STOCK_MOVE_REASONS)[number]>().oneOf([...STOCK_MOVE_REASONS]).required(),
  articleId: Yup.string().trim().required("Pick a style"),
  colorway: Yup.string().trim().required("Pick a colorway"),
  size: Yup.string().trim().required("Pick a size"),
  qty: Yup.number()
    .typeError("Enter a number")
    .integer("Whole pieces only")
    .min(1, "At least 1 piece")
    .required("Quantity is required"),
  reference: Yup.string().trim().default("").max(60, "Reference must be at most 60 characters"),
});

export type StockMoveFormType = Yup.InferType<typeof stockMoveSchema>;
