import * as Yup from "yup";

export const chatMessageSchema = Yup.object({
  message: Yup.string()
    .trim()
    .required("Type a message")
    .max(2000, "At most 2000 characters"),
});

export type ChatMessageFormType = Yup.InferType<typeof chatMessageSchema>;
