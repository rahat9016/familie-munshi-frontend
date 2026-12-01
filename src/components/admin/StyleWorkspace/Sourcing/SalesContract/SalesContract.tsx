"use client";

import InlineTextCell from "@/src/components/admin/SizeChart/shared/InlineTextCell";
import { Button } from "@/src/components/ui/button";
import { ISalesContract } from "@/src/types/styleWorkspace";
import { FileText, Loader2, Mail } from "lucide-react";
import { useState } from "react";
import { toast } from "react-toastify";
import { ACTIVE_COLORWAYS, SELECTED_SIZES } from "../../data/mockWorkspaceData";
import { updateWorkspace, useWorkspace } from "../../hooks/useWorkspaceStore";
import SectionCard from "../../shared/SectionCard";
import { createPdf, decorate, downloadPdf, mailtoFor, NAVY, storePdf } from "../../utils/pdfUtils";
import { dateTime, shortDate } from "../../utils/workspaceUtils";

const PARTY = {
  branch: "Dhaka, BD 01",
  supplier: ["Square", "Valuka", "1402 Mymensing", "Bangladesh"],
  principal: ["FAMILIE MUNSHI UG", "Robert Doßmann Straße 10", "65936 Frankfurt", "Germany"],
  tax:
    "If any domestic company, permanent establishment or subcontractor of the vendor issues an invoice, the taxation regulations of German VAT law (contained in sections 14 paragraph 4 and 14c UStG) or any other mandatory applicable local VAT regulation of a particular country shall apply.",
  bank: [
    ["Account holder", "Singbd Pte Ltd."],
    ["Account number", "01-0-387885-811"],
    ["Bank number", "SCBLSG22XXX"],
    ["Name of bank", "STANDARD CHARTERED BANK (SINGAPORE) LIMITED"],
    ["IBAN", ""],
    ["SWIFT", "SCBLSG22XXX"],
  ],
  payment: "LC 90 days after date of invoice",
  legal:
    "The provisions set forth in the Production & License Agreement shall apply. The specific requirements for the goods to be manufactured shall be given not only in the Product & License Agreement, but also on the production worksheet in its latest version. The vendor guarantees the compliance with all provisions of the Production & License Agreement and its Annexes. In particular, the Vendor guarantees that the production of the goods excludes forced labor or child labor as defined in the agreement of the ILO (International Labor Organisation) No. 29, 105, 138 as well as 182, and that the manufactured goods will comply with the Restricted Substances List, REACH, the German BedarfsgegenständeVO and the ChemikalienVO. Please pay attention to our GDPI/QGC. The use of buyer's PLM, in particular the final inspection module with its traffic light system as a basis for shipment decisions, does not acquit the supplier of his legal liability and warranty obligation.",
};

/** Deterministic demo quantities per color × size. */
const qtyFor = (ci: number, si: number) => [108, 474, 729, 639, 336, 48][si] + ci * 37 - si * 5;

/** Sourcing → Sales Contract: contract preview + Generate PDF to email (PDF p.29–30). */
export default function SalesContractPage({ articleId }: { articleId: string }) {
  const { salesContract: c } = useWorkspace(articleId);
  const [busy, setBusy] = useState(false);
  const set = (p: Partial<ISalesContract>) =>
    updateWorkspace(articleId, (ws) => ({ salesContract: { ...ws.salesContract, ...p } }));

  const colors = ACTIVE_COLORWAYS.slice(0, 3);
  const blocks = colors.map((color, ci) => {
    const rows = SELECTED_SIZES.map((size, si) => ({
      variant: `${articleId}${String(ci * SELECTED_SIZES.length + si + 1).padStart(3, "0")}`,
      color,
      size,
      qty: qtyFor(ci, si),
    }));
    const qty = rows.reduce((s, r) => s + r.qty, 0);
    return { color, rows, qty, value: qty * c.unitPrice };
  });
  const totalQty = blocks.reduce((s, b) => s + b.qty, 0);
  const totalValue = blocks.reduce((s, b) => s + b.value, 0);

  const generate = async () => {
    setBusy(true);
    try {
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
          ["Branch", PARTY.branch],
          ["Supplier Address", PARTY.supplier.join("\n")],
          ["Principal", PARTY.principal.join("\n")],
          ["Tax", PARTY.tax],
          ...PARTY.bank,
          ["Terms of payment", PARTY.payment],
          ["Special terms", c.specialTerms || "—"],
          ["Style-ID / PO-No.", `${articleId} / ${c.poNumber}`],
          ["Legal/Guarantee", PARTY.legal],
        ],
      });
      pdf.addPage();
      autoTable(pdf, {
        startY: 14,
        theme: "plain",
        styles: { fontSize: 9, cellPadding: 1 },
        body: [
          ["PO-No.", c.poNumber, "Category", "T Shirt"],
          ["PO-Type", "Purchase Order Hold", "Department", "Men"],
          ["PO-Date", shortDate(c.poDate), "Collection", "Main Collection"],
          ["Branch", "BD 01", "Overall Quantity", `${totalQty.toLocaleString()} · USD ${totalValue.toFixed(2)}`],
        ],
      });
      blocks.forEach((b) => {
        autoTable(pdf, {
          headStyles: { fillColor: NAVY },
          styles: { fontSize: 8.5 },
          head: [["Article Variant", "Color", "Size", "Quantity", "Unit price"]],
          body: [
            ...b.rows.map((r) => [r.variant, r.color, r.size, r.qty, c.unitPrice.toFixed(2)]),
            [{ content: `Terms of delivery: FOB Chittagong · Handover ${shortDate(c.handoverDate)} · Shipment ${c.shipmentMode}`, colSpan: 3 }, b.qty, b.value.toFixed(2)],
          ],
        });
      });
      const y = (pdf as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 30;
      pdf.setFontSize(8);
      pdf.line(14, y, 196, y);
      pdf.text("Date/stamp/signature vendor & Supplier", 14, y + 5);
      pdf.text("Date/stamp/signature principal", 196, y + 5, { align: "right" });
      decorate(pdf, "Sales Contract", `${articleId} · PO ${c.poNumber}`);
      const meta = await storePdf(pdf, `Sales Contract ${articleId} PO ${c.poNumber}.pdf`);
      set({ pdf: meta });
      void downloadPdf(meta);
      toast.success("Sales contract PDF generated");
    } catch {
      toast.error("Could not generate the PDF");
    } finally {
      setBusy(false);
    }
  };

  const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div className="grid grid-cols-[10rem_minmax(0,1fr)] gap-3 py-1.5 text-sm">
      <span className="font-medium text-secondary">{label}</span>
      <div className="text-secondary-gary">{children}</div>
    </div>
  );

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_18rem]">
      <SectionCard title="Sales Contract" bodyClassName="space-y-1 p-5">
        <Row label="Branch">{PARTY.branch}</Row>
        <Row label="Supplier Address">{PARTY.supplier.map((l) => <p key={l}>{l}</p>)}</Row>
        <Row label="Principal">{PARTY.principal.map((l) => <p key={l}>{l}</p>)}</Row>
        <Row label="Tax"><p className="text-xs">{PARTY.tax}</p></Row>
        {PARTY.bank.map(([k, v]) => <Row key={k} label={k}>{v || "—"}</Row>)}
        <Row label="Terms of payment">{PARTY.payment}</Row>
        <Row label="Special terms">
          <InlineTextCell value={c.specialTerms} placeholder="Add special terms" maxLength={300} onCommit={(specialTerms) => set({ specialTerms })} />
        </Row>
        <Row label="Style-ID / PO-No.">
          <div className="flex items-center gap-2">
            {articleId} /
            <InlineTextCell value={c.poNumber} className="w-32" onCommit={(poNumber) => set({ poNumber })} />
          </div>
        </Row>
        <Row label="PO-Date">
          <input type="date" value={c.poDate} onChange={(e) => set({ poDate: e.target.value })} className="h-8 rounded border border-light-dark px-2 text-xs" />
        </Row>
        <Row label="Unit price (USD)">
          <InlineTextCell numeric value={String(c.unitPrice)} className="w-24" onCommit={(v) => set({ unitPrice: Number(v) || 0 })} />
        </Row>
        <Row label="Handover / Shipment">
          <div className="flex gap-2">
            <input type="date" value={c.handoverDate} onChange={(e) => set({ handoverDate: e.target.value })} className="h-8 rounded border border-light-dark px-2 text-xs" />
            <select value={c.shipmentMode} onChange={(e) => set({ shipmentMode: e.target.value })} className="h-8 rounded border border-light-dark px-2 text-xs">
              {["SEA", "AIR", "SEA-AIR", "ROAD"].map((m) => <option key={m}>{m}</option>)}
            </select>
          </div>
        </Row>
        <Row label="Legal/Guarantee"><p className="text-xs leading-relaxed">{PARTY.legal}</p></Row>

        <div className="pt-3">
          <p className="mb-2 text-sm font-semibold text-secondary">
            Article variants · {totalQty.toLocaleString()} pcs · USD {totalValue.toFixed(2)}
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[34rem] border-collapse text-xs">
              <thead className="bg-[#E3E8F2] text-left">
                <tr>{["Article Variant", "Color", "Size", "Quantity", "Unit price"].map((h) => <th key={h} className="px-2 py-1.5">{h}</th>)}</tr>
              </thead>
              <tbody>
                {blocks.map((b) => [
                  ...b.rows.map((r) => (
                    <tr key={r.variant} className="border-b border-light-dark/60">
                      <td className="px-2 py-1">{r.variant}</td>
                      <td className="px-2 py-1">{r.color}</td>
                      <td className="px-2 py-1">{r.size}</td>
                      <td className="px-2 py-1">{r.qty}</td>
                      <td className="px-2 py-1">{c.unitPrice.toFixed(2)}</td>
                    </tr>
                  )),
                  <tr key={`${b.color}-total`} className="bg-light font-semibold">
                    <td className="px-2 py-1" colSpan={3}>Total clr. {b.color}</td>
                    <td className="px-2 py-1">{b.qty}</td>
                    <td className="px-2 py-1">{b.value.toFixed(2)}</td>
                  </tr>,
                ])}
              </tbody>
            </table>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="PDF" className="h-fit" bodyClassName="space-y-3 p-4">
        <Button type="button" disabled={busy} onClick={() => void generate()} className="h-11 w-full bg-primary text-white hover:bg-primary/90">
          {busy ? <Loader2 className="size-4 animate-spin" /> : <FileText className="size-4" />}
          Generate
        </Button>
        {c.pdf ? (
          <div className="space-y-2 rounded-md border border-light-dark p-3 text-xs">
            <button type="button" onClick={() => void downloadPdf(c.pdf!)} className="flex items-center gap-2 text-left text-primary hover:underline">
              <FileText className="size-4 shrink-0" /> {c.pdf.name}
            </button>
            <p className="text-secondary-gary">{dateTime(c.pdf.createdAt)}</p>
            <a
              href={mailtoFor(`Sales Contract ${articleId} PO ${c.poNumber}`, "Dear Supplier,\n\nplease find the sales contract attached.\n\nBest regards\nFamilie Munshi")}
              className="inline-flex items-center gap-1 font-medium text-secondary hover:text-primary"
            >
              <Mail className="size-3.5" /> pls share it by official Email
            </a>
          </div>
        ) : (
          <p className="text-xs text-secondary-gary">No PDF yet. Generate it, then attach it to an official email.</p>
        )}
      </SectionCard>
    </div>
  );
}
