import { IGeneratedPdf, ISalesContract, PoType } from "@/src/types/styleWorkspace";
import { createPdf, decorate, NAVY, storePdf } from "../../../utils/pdfUtils";
import { shortDate } from "../../../utils/workspaceUtils";
import { ContractParties, money, totalsOf, VariantBlock } from "./salesContractData";

export interface ContractPdfInput {
  articleId: string;
  contract: ISalesContract;
  parties: ContractParties;
  blocks: VariantBlock[];
  currency: string;
  poNumbers: string[];
  poType: PoType;
  category: string;
  department: string;
  fileName: string;
}

const dash = (v: string) => v.trim() || "—";

/** Builds the Sales Contract PDF and stores it in this browser. */
export async function buildContractPdf(input: ContractPdfInput): Promise<IGeneratedPdf> {
  const { articleId, contract: c, parties, blocks, currency, poNumbers, poType } = input;
  const totals = totalsOf(blocks);
  const po = poNumbers.join(", ");
  const { pdf, autoTable } = await createPdf();

  pdf.setFontSize(16);
  pdf.setTextColor(...NAVY);
  pdf.text("Sales Contract", 105, 18, { align: "center" });
  autoTable(pdf, {
    startY: 26,
    theme: "plain",
    styles: { fontSize: 8.5, cellPadding: 1.2 },
    columnStyles: { 0: { fontStyle: "bold", cellWidth: 38 } },
    body: [
      ["Branch", dash(parties.branch)],
      ["Supplier Address", dash(parties.supplierAddress)],
      ["Principal", dash(parties.principal)],
      ["Tax", dash(parties.tax)],
      ...parties.bank.map((b) => [b.label, dash(b.value)]),
      ["Terms of payment", dash(parties.paymentTerms)],
      ["Special terms", dash(c.specialTerms)],
      ["Style-ID / PO-No.", `${articleId} / ${po || "—"}`],
      ["Handover / Shipment", `${shortDate(c.handoverDate)} · ${c.shipmentMode}`],
      ["Shipping Port", dash(c.shippingPort ?? "")],
      ["Legal/Guarantee", dash(parties.legal)],
    ],
  });

  pdf.addPage();
  autoTable(pdf, {
    startY: 14,
    theme: "plain",
    styles: { fontSize: 9, cellPadding: 1 },
    columnStyles: { 0: { fontStyle: "bold" }, 2: { fontStyle: "bold" } },
    body: [
      ["PO-No.", po || "—", "Category", dash(input.category)],
      ["PO-Type", poType, "Department", dash(input.department)],
      ["PO-Date", shortDate(c.poDate), "Collection", "Main Collection"],
      ["Branch", dash(parties.branch), "Overall Quantity", `${totals.qty.toLocaleString()} pcs · ${currency} ${money(totals.value)}`],
    ],
  });
  if (!blocks.length) {
    autoTable(pdf, { styles: { fontSize: 9 }, body: [["No article variants with an open quantity."]] });
  }
  blocks.forEach((b) => {
    autoTable(pdf, {
      headStyles: { fillColor: NAVY },
      styles: { fontSize: 8.5 },
      head: [["Article Variant", "Color", "Size", "Quantity", `Unit price (${currency})`]],
      body: [
        ...b.rows.map((r) => [r.variant, r.colorway, r.size, r.quantity, money(c.unitPrice)]),
        [
          { content: `Total clr. ${b.colorway} · Handover ${shortDate(c.handoverDate)} · Shipment ${c.shipmentMode}`, colSpan: 3 },
          b.qty,
          `${currency} ${money(b.value)}`,
        ],
      ],
    });
  });
  const y = (pdf as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 30;
  pdf.setFontSize(8);
  pdf.setTextColor(60);
  pdf.line(14, y, 196, y);
  pdf.text("Date/stamp/signature vendor & Supplier", 14, y + 5);
  pdf.text("Date/stamp/signature principal", 196, y + 5, { align: "right" });
  const poShort = po.length > 40 ? `${poNumbers.length} POs` : po;
  decorate(pdf, "Sales Contract", `${articleId} · ${poType}${poShort ? ` · PO ${poShort}` : ""}`);
  return storePdf(pdf, input.fileName);
}
