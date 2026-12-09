import { IIssue, ISupplierPo } from "@/src/types/styleWorkspace";
import { newLocalId, nowIso } from "@/src/utils/createLocalStore";
import { IssueFormType } from "../Schema";

export const toFormValues = (item?: IIssue): IssueFormType => ({
  issue: item?.issue ?? "",
  owner: item?.owner ?? "",
  claimSubType: (item?.claimSubType ?? "Claim Folder") as IssueFormType["claimSubType"],
  claimStatus: (item?.claimStatus ?? "") as IssueFormType["claimStatus"],
  productColors: item?.productColors ?? [],
  sizes: item?.sizes ?? [],
  perCombination: false,
});

const base = (d: IssueFormType): Omit<IIssue, "id" | "createdAt" | "productColors" | "sizes"> => ({
  issue: d.issue.trim(),
  owner: d.owner,
  claimSubType: d.claimSubType,
  claimStatus: d.claimStatus,
  pos: [],
  description: "",
  claimDecision: "",
  claimClassification: "",
  comment: "",
  claimedBy: "",
  branch: "Dhaka, BD01",
  supplier: "Texeurop (BD) Ltd.",
  division: "Men",
  season: "2027 Main Collection",
  category: "T-Shirt",
});

/** One issue, or one per color × size when "per combination" is ticked. */
export const toNewIssues = (d: IssueFormType): IIssue[] => {
  if (!d.perCombination) {
    return [{ ...base(d), id: newLocalId("iss"), productColors: d.productColors, sizes: d.sizes, createdAt: nowIso() }];
  }
  return d.productColors.flatMap((c) =>
    d.sizes.map((s) => ({ ...base(d), id: newLocalId("iss"), productColors: [c], sizes: [s], createdAt: nowIso() }))
  );
};

export const toIssuePatch = (d: IssueFormType): Partial<IIssue> => ({
  issue: d.issue.trim(),
  owner: d.owner,
  claimSubType: d.claimSubType,
  claimStatus: d.claimStatus,
  productColors: d.productColors,
  sizes: d.sizes,
});

/** Arrival dates shown for an issue: its POs' dates, else its own date. */
export const actualTaDates = (issue: IIssue, pos: ISupplierPo[]) => {
  const linked = pos.filter((p) => issue.pos.includes(p.po));
  return (
    linked.length ? linked.map((p) => p.actualTa) : [issue.actualTa ?? ""]
  ).filter(Boolean);
};
