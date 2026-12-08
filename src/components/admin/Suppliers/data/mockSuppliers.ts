/** Seed supplier list until the Supplier tab and its API exist. */
export interface ISupplier {
  id: string;
  name: string;
  code: string;
  country: string;
}

export const SEED_SUPPLIERS: ISupplier[] = [
  { id: "sup-1", name: "Texeurop (BD) Ltd.", code: "5003483", country: "Bangladesh" },
  { id: "sup-2", name: "Soorty Enterprises (Pvt.) Ltd.", code: "5003501", country: "Pakistan" },
  { id: "sup-3", name: "Square", code: "5003412", country: "Bangladesh" },
  { id: "sup-4", name: "KS Fashion Co., Ltd.", code: "5005279", country: "China" },
  { id: "sup-5", name: "Nishat Mills", code: "5003620", country: "Pakistan" },
  { id: "sup-6", name: "Cathay Accessories Limited", code: "5004118", country: "China" },
  { id: "sup-7", name: "SML (Hong Kong) Limited", code: "5004390", country: "Hong Kong" },
  { id: "sup-8", name: "Freudenberg Performance Materials", code: "5004533", country: "Germany" },
];
