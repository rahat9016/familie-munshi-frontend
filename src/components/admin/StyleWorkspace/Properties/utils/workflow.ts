import { IStyleProperties } from "@/src/types/styleProperties";
import { ISample, ISupplierRequest, PROMOTE_STATUSES, PromoteStatus } from "@/src/types/styleWorkspace";
import { newLocalId, nowIso } from "@/src/utils/createLocalStore";
import { workspaceDataSheets } from "../../Sourcing/SupplierRequest/utils/supplierRequestFormData";
import { IStyleWorkspace } from "../../hooks/useWorkspaceStore";
import { sampleName } from "../../Samples/utils/sampleFormData";
import { toSupplierRequest } from "../../Sourcing/SupplierRequest/utils/supplierRequestFormData";
import { joinList } from "../../utils/workspaceUtils";
import { amountOf } from "./money";

export type WorkflowAction = "Promote" | "Demote" | "Cancel" | "Re-activate" | "Transfer" | "Approve";
export const WORKFLOW_ACTIONS: WorkflowAction[] = ["Promote", "Demote", "Cancel", "Re-activate", "Transfer", "Approve"];

type Flags = Pick<IStyleProperties, "approved" | "transferring" | "cancelled" | "dataLocked">;

const rank = (status: PromoteStatus) => PROMOTE_STATUSES.indexOf(status);

/**
 * Where the website shows the style (client review 27.12.2026):
 * - "bulk": "Catalogue Published" until "Free For Production", only in
 *   Custom-Teamwear → "Bulk order for wholesale Business", where team orders
 *   become Supplier POs;
 * - "launched": "Product Launched", the normal shop;
 * - null: not on the website.
 */
export const websiteStage = (status: PromoteStatus, active: boolean): "bulk" | "launched" | null => {
  if (!active) return null;
  if (status === "Product Launched") return "launched";
  return rank(status) >= rank("Catalogue Published") && rank(status) < rank("Free For Production") ? "bulk" : null;
};

/** From "Free For Production" on, customers' team orders of the style can't be cancelled or reduced. */
export const isInProduction = (status: PromoteStatus) => rank(status) >= rank("Free For Production");

/** Why a button does nothing right now; undefined = it works. */
export const blockedReason = (action: WorkflowAction, p: Flags, status: PromoteStatus): string | undefined => {
  if (p.approved) return action === "Approve" ? undefined : "The style is approved. Click Approve again to unlock it.";
  if (p.dataLocked) return "Data Locked is on. Set Data Locked to No to make changes.";
  if (p.transferring) return action === "Transfer" ? undefined : "Click Transfer again to finish the transfer first.";
  switch (action) {
    case "Promote":
      if (p.cancelled) return "The style is cancelled. Re-activate it first.";
      return rank(status) === PROMOTE_STATUSES.length - 1 ? "The product is already launched." : undefined;
    case "Demote":
      if (p.cancelled) return "The style is cancelled. Re-activate it first.";
      return rank(status) === 0 ? "The style is still a concept." : undefined;
    case "Cancel":
      if (p.cancelled) return "The style is already cancelled.";
      return rank(status) >= rank("Box Ex") ? "A style can't be cancelled any more once it reached Box Ex." : undefined;
    case "Re-activate":
      return p.cancelled ? undefined : "The style is not cancelled.";
    default:
      return undefined;
  }
};

interface AutoRequest {
  key: "proto" | "sms";
  srType: "Proto" | "SMS";
  name: string;
  template: string;
  sampleType: ISample["type"];
  quantity: number;
}

const autoRequestFor = (status: PromoteStatus, p: IStyleProperties): AutoRequest | undefined => {
  if (status === "Tech Pack(TP) Published" && p.autoProtoRequest)
    return {
      key: "proto",
      srType: "Proto",
      name: "Master WS with Proto Sample",
      template: "Master W.S. with Proto",
      sampleType: "Proto Sample",
      quantity: Number(p.protoQuantity) || 0,
    };
  if (status === "Proto Comment Published" && p.autoSmsRequest)
    return {
      key: "sms",
      srType: "SMS",
      name: "Proto cmnt WS with SMS",
      template: "Proto Comment W.S. with SMS",
      sampleType: "Salesman Sample",
      quantity: Number(p.smsQuantity) || 0,
    };
  return undefined;
};

const freeName = (name: string, taken: ISupplierRequest[]) => {
  const used = new Set(taken.map((r) => r.name.toLowerCase()));
  let candidate = name;
  for (let n = 2; used.has(candidate.toLowerCase()); n++) candidate = `${name} (${n})`;
  return candidate;
};

export interface PromoteContext {
  articleId: string;
  colorways: string[];
  baseSize: string;
  supplierId: string;
}

/** Workspace after moving one status up or down, incl. automatic sample requests. */
export const moveStatus = (
  ws: IStyleWorkspace,
  p: IStyleProperties,
  step: 1 | -1,
  ctx: PromoteContext
): { patch: Partial<IStyleWorkspace>; status: PromoteStatus; created?: string } => {
  const status = PROMOTE_STATUSES[rank(ws.promoteStatus) + step] ?? ws.promoteStatus;
  const properties = { ...ws.properties };
  if (step === 1 && status === "Free For Production") properties.dataLocked = true;
  if (step === -1 && ws.promoteStatus === "Free For Production") properties.dataLocked = false;

  const auto = step === 1 ? autoRequestFor(status, p) : undefined;
  const exists = auto && ws.supplierRequests.some((r) => r.id === p.autoRequests[auto.key]);
  if (!auto || exists || auto.quantity <= 0) return { patch: { promoteStatus: status, properties }, status };

  const name = freeName(auto.name, ws.supplierRequests);
  const colorway = joinList(ctx.colorways);
  const sample: ISample = {
    id: newLocalId("smp"),
    name: sampleName(auto.sampleType, ctx.articleId, p.supplier, colorway),
    supplier: p.supplier,
    supplierId: ctx.supplierId,
    type: auto.sampleType,
    requestStatus: "Requested",
    supplierRequest: name,
    colorway,
    size: ctx.baseSize,
    quantity: auto.quantity,
    specialInstructions: "",
    supplierPo: "",
    planHandoverDate: "",
    approvalStatus: "",
    receivedDate: "",
    reviewDate: "",
    responsibleUsers: "",
    createdAt: nowIso(),
  };
  const request: ISupplierRequest = {
    ...toSupplierRequest(
      {
        srType: auto.srType,
        template: auto.template as Parameters<typeof toSupplierRequest>[0]["template"],
        supplier: p.supplier,
        name,
        dueDate: "",
        dataPackageTemplate: "Engineering Blueprint",
      },
      workspaceDataSheets(ws),
      // Status before this promote: the promote itself then brings in the comment sheets.
      ws.promoteStatus
    ),
    sampleIds: [sample.id],
  };
  properties.autoRequests = { ...p.autoRequests, [auto.key]: request.id };
  return {
    patch: {
      promoteStatus: status,
      properties,
      samples: [...ws.samples, sample],
      supplierRequests: [...ws.supplierRequests, request],
    },
    status,
    created: name,
  };
};

/** Why a style can't go live yet. */
export const launchProblem = (p: IStyleProperties) => {
  if (amountOf(p.retailPrice) <= 0) return "Fill in the Retail Price before launching the product.";
  return p.imageSets.some((s) => s.media.some((m) => m.kind === "image")) ? undefined : "Add a picture before launching the product.";
};
