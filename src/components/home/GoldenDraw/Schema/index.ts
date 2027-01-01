import * as Yup from "yup";

export const winnerSchema = Yup.object({
  name: Yup.string().trim().required("Enter your name").min(2, "At least 2 letters").max(60, "At most 60 letters"),
});

export type WinnerFormType = Yup.InferType<typeof winnerSchema>;
