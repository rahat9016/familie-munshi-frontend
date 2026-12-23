import { ISupplierPo, IStyleSku } from "@/src/types/styleWorkspace";

export interface CommentTarget {
  id: string;
  key: string;
  header: string;
}

export interface PoDetailProps {
  articleId: string;
  po: ISupplierPo;
  /** Colorway number → marketing name. */
  marketingName: (colorway: string) => string;
  onBack: () => void;
}

/** A Style SKU as one row of a PO: its Total Order Qty is this PO's line. */
export interface PoSkuRow extends IStyleSku {
  poQty: number;
  storeQty: number;
  marketingName: string;
  colorwayActive: boolean;
}
