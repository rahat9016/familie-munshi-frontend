import * as Yup from "yup";

const compact = (v: string) => v.replace(/\s+/g, "").toUpperCase();

const text = (label: string) => Yup.string().trim().max(80, `${label}: at most 80 characters`).default("");

export const accountInfoSchema = Yup.object({
  accountHolder: text("Account holder"),
  accountNumber: text("Account number"),
  bankNumber: text("Bank number"),
  bankName: text("Name of bank"),
  iban: Yup.string()
    .trim()
    .default("")
    .test("iban", "IBAN looks wrong — 2 letters, 2 digits, then 10–30 letters/digits", (v) =>
      !v || /^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(compact(v))
    ),
  swift: Yup.string()
    .trim()
    .default("")
    .test("swift", "SWIFT/BIC is 8 or 11 letters/digits", (v) =>
      !v || /^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$/.test(compact(v))
    ),
});

export type AccountInfoFormType = Yup.InferType<typeof accountInfoSchema>;
