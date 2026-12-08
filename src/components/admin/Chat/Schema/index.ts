import * as Yup from "yup";

export const replySchema = Yup.object({
  text: Yup.string().trim().required("Type a reply").max(2000, "At most 2000 characters"),
});

export type ReplyFormType = Yup.InferType<typeof replySchema>;
