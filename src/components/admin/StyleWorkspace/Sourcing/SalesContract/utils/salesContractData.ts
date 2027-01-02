import { IStyleProperties } from "@/src/types/styleProperties";
import { ISalesContract, IStyleSku } from "@/src/types/styleWorkspace";
import { ISupplier, ISupplierAccount } from "@/src/types/supplier";

/** Standard texts until a default is saved (Tax / Legal "Default"). */
export const STANDARD_TEXT = {
  tax: "If any domestic company, permanent establishment or subcontractor of the vendor issues an invoice, the taxation regulations of German VAT law (contained in sections 14 paragraph 4 and 14c UStG) or any other mandatory applicable local VAT regulation of a particular country shall apply.",
  legal:
    "The provisions set forth in the Production & License Agreement shall apply. The specific requirements for the goods to be manufactured shall be given not only in the Product & License Agreement, but also on the production worksheet in its latest version. The vendor guarantees the compliance with all provisions of the Production & License Agreement and its Annexes. In particular, the Vendor guarantees that the production of the goods excludes forced labor or child labor as defined in the agreement of the ILO (International Labor Organisation) No. 29, 105, 138 as well as 182, and that the manufactured goods will comply with the Restricted Substances List, REACH, the German BedarfsgegenständeVO and the ChemikalienVO. Please pay attention to our GDPI/QGC. The use of buyer's PLM, in particular the final inspection module with its traffic light system as a basis for shipment decisions, does not acquit the supplier of his legal liability and warranty obligation.",
} as const;

export type DefaultTextKey = keyof typeof STANDARD_TEXT;

export const DEFAULT_CURRENCY = "USD";

/** Account Information rows, in the order of the factory's box. */
export const BANK_FIELDS: [keyof ISupplierAccount, string][] = [
  ["accountHolder", "Account holder"],
  ["accountNumber", "Account number"],
  ["bankNumber", "Bank number"],
  ["bankName", "Name of bank"],
  ["iban", "IBAN"],
  ["swift", "SWIFT"],
];

/** The factory picked in Properties → Supplier (stored by name; older styles by code). */
export const findFactory = (suppliers: ISupplier[], picked: string) =>
  picked ? suppliers.find((s) => s.name === picked || s.code === picked) : undefined;

export const factoryAddress = (f?: ISupplier) =>
  f ? [f.address, f.address1, f.country].map((l) => l?.trim()).filter(Boolean).join("\n") : "";

/** Everything the contract shows, with the page's own edits applied. */
export interface ContractParties {
  branch: string;
  supplierAddress: string;
  /** True when the address differs from the factory's. */
  addressEdited: boolean;
  principal: string;
  tax: string;
  legal: string;
  bank: { label: string; value: string }[];
  paymentTerms: string;
  factoryName: string;
  accountHolder: string;
}

export function contractParties(
  c: ISalesContract,
  p: Pick<IStyleProperties, "assignedBranch" | "address">,
  factory: ISupplier | undefined,
  defaults: Partial<Record<DefaultTextKey, string | null>>
): ContractParties {
  const fromFactory = factoryAddress(factory);
  return {
    branch: p.assignedBranch,
    supplierAddress: c.supplierAddress ?? fromFactory,
    addressEdited: c.supplierAddress !== undefined && c.supplierAddress !== fromFactory,
    principal: p.address,
    tax: c.tax ?? defaults.tax ?? STANDARD_TEXT.tax,
    legal: c.legal ?? defaults.legal ?? STANDARD_TEXT.legal,
    bank: BANK_FIELDS.map(([key, label]) => ({ label, value: factory?.accountInfo?.[key] ?? "" })),
    paymentTerms: c.paymentTerms ?? factory?.paymentTerms ?? "",
    factoryName: factory?.name ?? "",
    accountHolder: factory?.accountInfo?.accountHolder ?? "",
  };
}

export const qtyKey = (colorway: string, size: string) => `${colorway}|${size}`;

export interface VariantRow {
  key: string;
  variant: string;
  colorway: string;
  size: string;
  /** Total Order Qty − Total Store Qty. */
  calculated: number;
  quantity: number;
}

export interface VariantBlock {
  colorway: string;
  rows: VariantRow[];
  qty: number;
  value: number;
}

/**
 * Article variants: active SKUs of active colorways whose Total Order Qty −
 * Total Store Qty is positive (0 or less is left out). `quantities` replace
 * the calculated value (the page's Save).
 */
export function variantBlocks(
  skus: IStyleSku[],
  activeColorways: string[],
  orderQty: (s: IStyleSku) => number,
  storeQty: (s: IStyleSku) => number,
  quantities: Record<string, number>,
  unitPrice: number
): VariantBlock[] {
  return activeColorways
    .map((colorway) => {
      const rows = skus
        .filter((s) => s.active && s.colorway === colorway)
        .map((s) => {
          const key = qtyKey(s.colorway, s.size);
          const calculated = orderQty(s) - storeQty(s);
          return { key, variant: s.variantProduction, colorway, size: s.size, calculated, quantity: quantities[key] ?? calculated };
        })
        .filter((r) => r.calculated > 0);
      const qty = rows.reduce((sum, r) => sum + r.quantity, 0);
      return { colorway, rows, qty, value: qty * unitPrice };
    })
    .filter((b) => b.rows.length > 0);
}

/** Rows in the order they were dragged to; rows new since then keep their place at the end. */
export const orderRows = (blocks: VariantBlock[], order: string[] = []): VariantBlock[] => {
  const at = (key: string) => {
    const i = order.indexOf(key);
    return i < 0 ? Number.MAX_SAFE_INTEGER : i;
  };
  return blocks.map((b) => ({ ...b, rows: [...b.rows].sort((x, y) => at(x.key) - at(y.key)) }));
};

export const totalsOf = (blocks: VariantBlock[]) => ({
  qty: blocks.reduce((s, b) => s + b.qty, 0),
  value: blocks.reduce((s, b) => s + b.value, 0),
});

const pad = (n: number) => String(n).padStart(2, "0");

/** "214002_Singbd_20261231.pdf": article _ first word of the account holder _ date. */
export function contractPdfName(articleId: string, accountHolder: string, factoryName: string, date = new Date()) {
  const word = (accountHolder || factoryName).trim().split(/\s+/)[0]?.replace(/[^\p{L}\p{N}-]/gu, "") || "Contract";
  return `${articleId}_${word}_${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}.pdf`;
}

/** Common codes first when the browser cannot list them. */
const FALLBACK_CURRENCIES = ["USD", "EUR", "GBP", "BDT", "CNY", "INR", "JPY", "PKR", "TRY", "VND", "CHF", "SGD", "HKD", "AED"];

/** Every ISO 4217 currency code the browser knows, USD first. */
export function currencyCodes(): string[] {
  let codes: string[] = FALLBACK_CURRENCIES;
  try {
    const listed = Intl.supportedValuesOf?.("currency");
    if (listed?.length) codes = listed;
  } catch {
    /* older browser: fallback list */
  }
  return [DEFAULT_CURRENCY, ...codes.filter((c) => c !== DEFAULT_CURRENCY)];
}

/** "US Dollar" for "USD" (empty when unknown). */
export function currencyName(code: string): string {
  try {
    const name = new Intl.DisplayNames(["en"], { type: "currency" }).of(code);
    return name && name !== code ? name : "";
  } catch {
    return "";
  }
}

export const money = (v: number) => v.toFixed(2);
