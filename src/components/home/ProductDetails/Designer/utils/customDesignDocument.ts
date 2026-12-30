import { getWorkspace, updateWorkspace } from "@/src/components/admin/StyleWorkspace/hooks/useWorkspaceStore";
import { toUploadedDocument } from "@/src/components/admin/StyleWorkspace/StyleDocuments/utils/styleDocumentFormData";
import { sendChatMessage } from "@/src/components/shared/SupportChat/utils/chatEvents";
import { loadLargeStorage } from "@/src/utils/largeStorage";
import { dataUrlToFile } from "./designImage";

interface PriceRequest {
  /** Style number = the admin style the product comes from. */
  article: string;
  colorway: string;
  productTitle: string;
  colorLabel: string;
  /** The product picture with the design on it (PNG data URL). */
  picture: string;
}

/**
 * "Get Price": the design picture goes into the style's Documents as
 * "<Article Number>-<Colorway>-01" (type Custom Design, picture name as revision
 * description) and the same request is posted in the Shopping Consultant chat.
 */
export async function requestDesignPrice({ article, colorway, productTitle, colorLabel, picture }: PriceRequest) {
  await loadLargeStorage();
  const prefix = `${article}-${colorway}-`;
  const taken = getWorkspace(article).documents.filter((d) => d.name.startsWith(prefix)).length;
  const name = `${prefix}${String(taken + 1).padStart(2, "0")}`;
  const file = await dataUrlToFile(picture, `${name}.png`);
  const doc = await toUploadedDocument(file, "Custom Design");
  updateWorkspace(article, (ws) => ({ documents: [...ws.documents, { ...doc, name, revisionDescription: file.name }] }));
  sendChatMessage(`Custom design ${name}: ${productTitle}, colour ${colorLabel}. Please send me the price for this design.`);
  return name;
}
