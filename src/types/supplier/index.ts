import { ICellComment } from "../common/cellComment";
import { IStoredFile } from "../document";

/**
 * Supplier / factory (Product Development → Supplier, spec "Supplier.pdf"
 * 08.12.26). Material "Product Suppliers" picks from these by name.
 * Local until a supplier API exists.
 */
export const SUPPLIER_STATES = ["APPROVED", "PENDING", "INACTIVE"] as const;
export type SupplierState = (typeof SUPPLIER_STATES)[number];

export const BUSINESS_PARTNER_TYPES = ["Vendor", "Manufacturer", "Agent", "Trader"] as const;
export const PAYMENT_TERMS = ["LC at sight", "LC 30 days", "LC 60 days", "LC 90 days", "TT advance", "TT 30 days", "Open account"] as const;
export const CURRENCIES = ["US Dollar", "Euro", "Bangladeshi Taka", "Chinese Yuan", "Indian Rupee", "Pakistani Rupee", "Turkish Lira"] as const;

export interface ISupplierDocument {
  id: string;
  file: IStoredFile;
  addedAt: string;
  addedBy: string;
}

export interface ISupplier {
  id: string;
  /** Factory name — also what Material "Product Suppliers" shows. */
  name: string;
  /** Supplier ID, e.g. "5001215". */
  code: string;
  email: string;
  contactNumber: string;
  address: string;
  address1: string;
  state: SupplierState;
  country: string;
  portOfOrigin: string;
  /** Product / material types, e.g. "Fabric, Garment". */
  typeOfProduct: string;
  businessPartnerType: string;
  hasPlmAccess: boolean;
  isAgent: boolean;
  isSupplier: boolean;
  compliant: boolean;
  branch: string;
  currency: string;
  /** Commission in percent. */
  commission: string;
  minOrderQuantity: string;
  minOrderSurcharge: string;
  paymentTerms: string;
  volumeCapacity: string;
  leadTime: string;
  initialMoq: string;
  reorderMoq: string;
  documents: ISupplierDocument[];
  cellComments: Record<string, ICellComment>;
  createdAt: string;
  modifiedAt: string;
  createdBy: string;
}
