import { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { IStyleSku } from "@/src/types/styleWorkspace";
import { buildGridPdf } from "../../utils/gridPdf";

/** The SKU table as shown (same rows and column order) on landscape A4. */
export const buildSkuPdf = (skus: IStyleSku[], columns: CommentGridColumn<IStyleSku>[], articleId: string) =>
  buildGridPdf(skus, columns, "SKUs", articleId);
