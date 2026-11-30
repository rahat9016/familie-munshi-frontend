import { HEX_CODE_PATTERN } from "@/src/types/colorway";
import * as Yup from "yup";

/**
 * Create + update form. Create only sends `marketingName` / `name` (the
 * server fills in the rest); update sends every changed field.
 */
export const colorwaySchema = Yup.object({
  marketingName: Yup.string()
    .trim()
    .required("Color marketing name is required")
    .max(150, "Color marketing name must be at most 150 characters"),
  name: Yup.string()
    .trim()
    .required("Colorway is required")
    .max(150, "Colorway must be at most 150 characters"),
  colorSpecification: Yup.string().trim().default(""),
  description: Yup.string().trim().default(""),
  colorStandard: Yup.string().trim().default(""),
  colorReference: Yup.string().trim().default(""),
  hexCode: Yup.string().trim().default("").matches(HEX_CODE_PATTERN, {
    message: "Hex must be in #RRGGBB format",
    excludeEmptyString: true,
  }),
  active: Yup.boolean().default(true),
  inTheme: Yup.boolean().default(false),
  sustainabilityLabel: Yup.boolean().default(false),
  planSms: Yup.boolean().default(false),
  plan3dSms: Yup.boolean().default(false),
  actualSms: Yup.boolean().default(false),
});

export type ColorwayFormType = Yup.InferType<typeof colorwaySchema>;
