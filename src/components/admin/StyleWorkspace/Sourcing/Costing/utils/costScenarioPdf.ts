import { BomSection, IMaterialCost, ISupplierQuote } from "@/src/types/styleWorkspace";
import { createPdf, decorate, NAVY } from "../../../utils/pdfUtils";
import { shortDate } from "../../../utils/workspaceUtils";
import { costTotals, materialLineTotal, pricePerUnit, QUOTE_STATE_LABEL, quoteState, qtyUsage } from "./costingUtils";

type Rgb = [number, number, number];
/** Same colours as the page: blue header boxes (#5098D5), light group rows. */
const HEADER_BLUE: Rgb = [80, 152, 213];
const GROUP_FILL: Rgb = [243, 245, 248];
const LINE: Rgb = [214, 222, 232];
const HEAD = { fillColor: HEADER_BLUE, textColor: 255, fontStyle: "bold" as const, halign: "center" as const, lineColor: [255, 255, 255] as Rgb };

export interface CostScenarioPdfData {
  articleId: string;
  /** Quote with its BOM-filled material lines. */
  quote: ISupplierQuote;
  sections: BomSection[];
  currency: string;
  bomName?: string;
  firstColorway: string;
}

const days = (v: number | undefined, fallback: number) => String(v ?? fallback);

/** Cost Scenario PDF (landscape): summary, operation costs, material costs. */
export async function buildCostScenarioPdf({ articleId, quote, sections, currency, bomName, firstColorway }: CostScenarioPdfData) {
  const { pdf, autoTable } = await createPdf("landscape");
  const t = costTotals(quote);
  const lastY = () => (pdf as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY;

  pdf.setFontSize(15);
  pdf.setTextColor(...NAVY);
  pdf.text(`Cost Scenario · ${quote.name}`, 10, 14);
  pdf.setFontSize(8);
  pdf.setTextColor(110);
  pdf.text(`Style ${articleId} · ${quote.supplierRequest} · State: ${QUOTE_STATE_LABEL[quoteState(quote)]}`, 10, 19);

  // Summary: three label/value pairs per row, like the page.
  const pairs: [string, string][] = [
    ["Quote Status", quote.quoteStatus],
    ["Fabric Prod. Dyeing", days(quote.fabricProdDyeing, 50)],
    ["Operation Total", t.operationTotal.toFixed(2)],
    ["Colors", quote.colors],
    ["Garment Prod.", days(quote.garmentProd, 45)],
    ["Material Total", t.materialTotal.toFixed(2)],
    ["Branch", quote.branch],
    ["Country of Origin", quote.countryOfOrigin],
    ["Calculated Purchase Price", t.calculated.toFixed(2)],
    ["Supplier", quote.supplier],
    ["Shipping Port", quote.shippingPort],
    ["Offered Price", quote.offeredPrice.toFixed(2)],
    ["Factory", quote.factory],
    ["Transit Times", days(quote.transitDays, 0)],
    ["Use Offered Price", quote.useOfferedPrice ? "Yes" : "No"],
    ["Minimum Qty per Color", String(quote.minQtyPerColor)],
    ["Planned Handover Date", shortDate(quote.plannedHandoverDate)],
    ["Purchase Price", t.purchasePrice.toFixed(2)],
    ["Minimum Qty per Order", String(quote.minQtyPerOrder)],
    ["Calc. Block Date Greige", shortDate(quote.calcBlockDateGreige)],
    ["Operation Total %", t.operationPct],
    ["Fabric Transit", days(quote.fabricTransit, 0)],
    ["Calc. Block Date Color", shortDate(quote.calcBlockDateColor)],
    ["Material Total %", t.materialPct],
    ["Purchase Currency", currency],
    ["Price Comment", quote.priceComment],
    ["BOM", bomName ?? ""],
  ];
  const summary: string[][] = [];
  for (let i = 0; i < pairs.length; i += 3)
    summary.push(pairs.slice(i, i + 3).flatMap(([l, v]) => [l, v || "—"]));

  autoTable(pdf, {
    startY: 23,
    margin: { left: 10, right: 10, bottom: 14 },
    theme: "grid",
    styles: { fontSize: 8, cellPadding: 1.6, textColor: [33, 37, 41], valign: "top", lineColor: LINE },
    head: [[{ content: "Summary", colSpan: 6, styles: { ...HEAD, halign: "left" } }]],
    body: summary,
    columnStyles: { 0: { fontStyle: "bold", cellWidth: 38 }, 2: { fontStyle: "bold", cellWidth: 38 }, 4: { fontStyle: "bold", cellWidth: 38 } },
  });

  autoTable(pdf, {
    startY: lastY() + 6,
    margin: { left: 10, right: 10, bottom: 14 },
    theme: "grid",
    styles: { fontSize: 8, cellPadding: 1.6, textColor: [33, 37, 41], valign: "top", lineColor: LINE },
    headStyles: HEAD,
    head: [["Miscellaneous", "Description", "Miscellaneous Cost", "Operation Total"]],
    body: [
      [{ content: "Report", colSpan: 3, styles: { fillColor: GROUP_FILL, fontStyle: "bold" } }, { content: t.operationTotal.toFixed(3), styles: { fillColor: GROUP_FILL, fontStyle: "bold", halign: "right" } }],
      ...quote.operations.map((o) => [o.name || "—", o.description || "—", { content: String(o.cost), styles: { halign: "right" as const } }, { content: o.cost.toFixed(3), styles: { halign: "right" as const } }]),
    ],
  });

  const right = (v: string) => ({ content: v, styles: { halign: "right" as const } });
  const line = (m: IMaterialCost) => [
    m.section,
    m.keyMaterial || "—",
    m.materialSource || m.product || "—",
    m.description || "—",
    m.color || "—",
    right(String(m.unitCost)),
    right(String(m.exchangeRate)),
    right(String(pricePerUnit(m))),
    right(String(m.qty)),
    right(String(m.wastage)),
    right(qtyUsage(m).toFixed(3)),
    right(materialLineTotal(m).toFixed(3)),
  ];
  const group = (label: string, total: number) => [
    { content: label, colSpan: 11, styles: { fillColor: GROUP_FILL, fontStyle: "bold" as const } },
    { content: total.toFixed(3), styles: { fillColor: GROUP_FILL, fontStyle: "bold" as const, halign: "right" as const } },
  ];

  autoTable(pdf, {
    startY: lastY() + 6,
    margin: { left: 10, right: 10, bottom: 14 },
    theme: "grid",
    rowPageBreak: "avoid",
    styles: { fontSize: 7.5, cellPadding: 1.4, textColor: [33, 37, 41], valign: "top", lineColor: LINE },
    headStyles: HEAD,
    head: [[
      "BOM Section", "Key Material Title", "Material Source", "Material Description",
      firstColorway ? `1st Colorway (${firstColorway})` : "1st Colorway",
      "Unit Cost", "Exchange Rate", "Price per Unit", "Qty", "Wastage %", "Qty Usage", "Material Total",
    ]],
    columnStyles: { 3: { cellWidth: 52 } },
    body: [
      group("Report", t.materialTotal),
      ...sections.flatMap((s) => {
        const rows = quote.materials.filter((m) => m.section === s);
        return [group(`${s} (${rows.length})`, rows.reduce((sum, m) => sum + materialLineTotal(m), 0)), ...rows.map(line)];
      }),
    ],
  });

  decorate(pdf, "COST SCENARIO", `Style ${articleId}`);
  return pdf;
}
