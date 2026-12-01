import { CLAIM_STATUSES, CLAIM_SUBTYPES } from "@/src/types/styleWorkspace";
import * as Yup from "yup";

export const issueSchema = Yup.object({
  issue: Yup.string().trim().required("Issue is required").max(120, "At most 120 characters"),
  owner: Yup.string().required("Owner is required"),
  claimSubType: Yup.string().oneOf([...CLAIM_SUBTYPES]).required("Claim sub type is required"),
  claimStatus: Yup.string().oneOf(["", ...CLAIM_STATUSES]).default(""),
  productColors: Yup.array(Yup.string().required()).min(1, "Pick at least one color").required(),
  sizes: Yup.array(Yup.string().required()).min(1, "Pick at least one size").required(),
  perCombination: Yup.boolean().default(false),
});

export type IssueFormType = Yup.InferType<typeof issueSchema>;
