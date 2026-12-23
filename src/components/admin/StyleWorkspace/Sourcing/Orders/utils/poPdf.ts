import { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { ISupplierPo } from "@/src/types/styleWorkspace";
import { createPdf, decorate, NAVY } from "../../../utils/pdfUtils";
import { shortDate } from "../../../utils/workspaceUtils";
import { PoSkuRow } from "../types";
import { orderQtyOf, qtyByColorway } from "./poUtils";

const HEAD: [number, number, number] = [80, 152, 213];
const LABEL = { fontStyle: "bold" as const, fillColor: [245, 241, 236] as [number, number, number] };

/** One Supplier PO as shown on its page: details, Order Qty per colorway, the SKU table. */
export const buildPoPdf = async (
  po: ISupplierPo,
  rows: PoSkuRow[],
  columns: CommentGridColumn<PoSkuRow>[],
  articleId: string,
  marketingName: (colorway: string) => string
) => {
  const { pdf, autoTable } = await createPdf("portrait");
  const finalY = () => (pdf as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY;
  const pageW = pdf.internal.pageSize.getWidth();
  const half = (pageW - 24) / 2;

  pdf.setFontSize(15);
  pdf.setTextColor(...NAVY);
  pdf.text(`Supplier PO ${po.po} · Style ${articleId}${po.cancelled ? " · CANCELLED" : ""}`, 10, 14);

  autoTable(pdf, {
    startY: 19,
    margin: { left: 10, right: 10 + half + 4 },
    theme: "grid",
    styles: { fontSize: 8, cellPadding: 1.6, textColor: [33, 37, 41] },
    columnStyles: { 0: { ...LABEL, cellWidth: 34 } },
    body: [
      ["Supplier PO", po.po],
      ["Customer Number", po.customerNumber ?? ""],
      ["Customer Name", po.customerName ?? ""],
      ["Recipient Address", po.recipientAddress ?? ""],
      ["Warehouse Location", po.warehouseLocation ?? ""],
      ["Contact Number", po.contactNumber ?? ""],
      ["Email", po.email ?? ""],
      ["Target Date", shortDate(po.targetDate)],
      ["Confirmed Date", shortDate(po.confirmedDate)],
      ["Actual TA", shortDate(po.actualTa)],
    ],
  });
  const leftEnd = finalY();

  autoTable(pdf, {
    startY: 19,
    margin: { left: 10 + half + 4, right: 10 },
    theme: "grid",
    styles: { fontSize: 9, cellPadding: 1.8, textColor: [33, 37, 41] },
    headStyles: { fillColor: HEAD, textColor: 255, fontStyle: "bold" },
    columnStyles: { 1: { halign: "right", fontStyle: "bold" } },
    head: [["Order Qty", String(orderQtyOf(po))]],
    body: Object.entries(qtyByColorway(po)).map(([colorway, qty]) => [marketingName(colorway), String(qty)]),
  });

  const printed = columns.filter((c) => c.filterValue);
  autoTable(pdf, {
    startY: Math.max(leftEnd, finalY()) + 6,
    margin: { left: 10, right: 10, bottom: 14 },
    theme: "grid",
    rowPageBreak: "avoid",
    styles: { fontSize: 7.5, cellPadding: 1.6, textColor: [33, 37, 41] },
    headStyles: { fillColor: HEAD, textColor: 255, fontStyle: "bold" },
    columnStyles: Object.fromEntries(printed.map((c, i) => [i, { halign: c.align ?? "left" }])),
    head: [printed.map((c) => c.header)],
    body: rows.map((r) => printed.map((c) => [c.filterValue!(r)].flat().join(", "))),
  });

  decorate(pdf, "SUPPLIER PO", `Style ${articleId} · PO ${po.po}`);
  return pdf;
};
