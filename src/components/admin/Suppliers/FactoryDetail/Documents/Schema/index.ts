import * as Yup from "yup";

export const renameDocumentSchema = Yup.object({
  name: Yup.string()
    .trim()
    .required("File name is required")
    .max(120, "At most 120 characters")
    .matches(/^[^\\/:*?"<>|]+$/, 'A file name can\'t contain \\ / : * ? " < > |'),
});

export type RenameDocumentFormType = Yup.InferType<typeof renameDocumentSchema>;
