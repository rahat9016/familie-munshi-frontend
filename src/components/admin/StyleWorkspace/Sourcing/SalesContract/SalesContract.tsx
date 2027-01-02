"use client";

import { useStoreQtyOf } from "@/src/components/admin/BranchBoxes/hooks/useBoxStore";
import { useSupplierList } from "@/src/components/admin/Suppliers/hooks/useSupplierList";
import { commentText } from "@/src/components/shared/CellComment/commentColors";
import CommentModal from "@/src/components/shared/CellComment/CommentModal";
import { ICellComment } from "@/src/types/common/cellComment";
import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import { skuStockKey } from "@/src/types/branchBox";
import { IContractDraft, IContractPdf, ISalesContract, IStyleSku, PoType } from "@/src/types/styleWorkspace";
import { newLocalId } from "@/src/utils/createLocalStore";
import { useState } from "react";
import { toast } from "react-toastify";
import { ACTIVE_COLORWAYS } from "../../data/mockWorkspaceData";
import { useStyleProperties } from "../../hooks/useStyleProperties";
import { updateWorkspace, useWorkspace } from "../../hooks/useWorkspaceStore";
import SectionCard from "../../shared/SectionCard";
import StoredPdfViewer from "../../shared/StoredPdfViewer";
import { moveIds, withComment } from "../../Specification/Bom/utils/bomUtils";
import { useActiveColorways } from "../../Specification/Bom/hooks/useActiveColorways";
import { deletePdf } from "../../utils/pdfUtils";
import { lineKey, poQtyBySku } from "../Orders/utils/poUtils";
import ArticleVariants from "./ArticleVariants";
import ContractDetails from "./ContractDetails";
import ContractPdfPanel from "./ContractPdfPanel";
import { setContractDefault, useContractDefaults } from "./hooks/useContractDefaults";
import PoTypeModal from "./PoTypeModal";
import { ContractPdfAction } from "./types";
import {
  contractParties,
  contractPdfName,
  DEFAULT_CURRENCY,
  findFactory,
  orderRows,
  variantBlocks,
} from "./utils/salesContractData";
import { buildContractPdf } from "./utils/salesContractPdf";

/** Sourcing → Sales Contract (PDF p.29–30; review 31.12.2026). */
export default function SalesContractPage({ articleId }: { articleId: string }) {
  const { salesContract: c, styleSkus, pos } = useWorkspace(articleId);
  const { p } = useStyleProperties(articleId);
  const suppliers = useSupplierList();
  const defaults = useContractDefaults();
  const colorways = useActiveColorways(articleId, ACTIVE_COLORWAYS);
  const stored = useStoreQtyOf(articleId);

  const [busy, setBusy] = useState(false);
  const [edits, setEdits] = useState<Record<string, number>>({});
  const [viewing, setViewing] = useState<IContractDraft>();
  const [reissuing, setReissuing] = useState<IContractPdf>();
  const [deleting, setDeleting] = useState<IContractPdf>();
  const [commenting, setCommenting] = useState<{ id: string; key: string; header: string }>();
  const [variantCommenting, setVariantCommenting] = useState<{ row: string; key: string; header: string }>();

  const setVariantComment = (row: string, key: string, comment: ICellComment | null) =>
    updateWorkspace(articleId, (ws) => {
      const all = { ...ws.salesContract.variantComments };
      const cells = withComment(all[row], key, comment);
      if (Object.keys(cells).length) all[row] = cells;
      else delete all[row];
      return { salesContract: { ...ws.salesContract, variantComments: all } };
    });

  const set = (patch: Partial<ISalesContract>) =>
    updateWorkspace(articleId, (ws) => ({ salesContract: { ...ws.salesContract, ...patch } }));

  const factory = findFactory(suppliers, p.supplier);
  const parties = contractParties(c, p, factory, defaults);
  const currency = c.currency ?? DEFAULT_CURRENCY;
  const poOptions = [...new Set(pos.map((po) => po.po).filter(Boolean))];
  const poNumbers = (c.poNumbers ?? []).filter((n) => poOptions.includes(n));
  const history = c.history ?? [];
  const draft = c.draftPdf ?? null;

  const poQty = poQtyBySku(pos);
  const blocks = orderRows(variantBlocks(
    styleSkus,
    colorways,
    (s: IStyleSku) => s.totalOrderQty + (poQty[lineKey(s.colorway, s.size)] ?? 0),
    (s: IStyleSku) => stored[skuStockKey({ articleId, colorway: s.colorway, size: s.size })] ?? 0,
    c.quantities ?? {},
    c.unitPrice
  ), c.variantOrder);
  /** Blocks as the PDF prints them: unsaved edits are not part of the contract. */
  const makePdf = (poType: PoType) =>
    buildContractPdf({
      articleId,
      contract: c,
      parties,
      blocks,
      currency,
      poNumbers,
      poType,
      category: p.category,
      department: p.department,
      fileName: contractPdfName(articleId, parties.accountHolder, parties.factoryName),
    });

  const generate = async () => {
    if (Object.keys(edits).length) toast.info("Unsaved quantity changes are not in the PDF — Save them first.");
    setBusy(true);
    try {
      const pdf = await makePdf("Standard");
      if (draft) void deletePdf(draft.pdf);
      set({ draftPdf: { id: newLocalId("sc"), pdf, poType: "Standard", poNumbers } });
      toast.success(`${pdf.name} generated`);
    } catch {
      toast.error("Could not generate the PDF");
    } finally {
      setBusy(false);
    }
  };

  const setHistory = (next: (list: IContractPdf[]) => IContractPdf[]) =>
    updateWorkspace(articleId, (ws) => ({
      salesContract: { ...ws.salesContract, history: next(ws.salesContract.history ?? []) },
    }));

  const onDraftAction = (action: ContractPdfAction) => {
    if (!draft) return;
    if (action === "DELETE") {
      void deletePdf(draft.pdf);
      set({ draftPdf: null });
      toast.success("PDF deleted");
      return;
    }
    updateWorkspace(articleId, (ws) => ({
      salesContract: {
        ...ws.salesContract,
        draftPdf: null,
        history: [{ ...draft, status: action }, ...(ws.salesContract.history ?? [])],
      },
    }));
    toast.success(action === "APPROVED" ? "Approved · added to History" : "Issued · added to History");
  };

  const onHistoryAction = (item: IContractPdf, action: ContractPdfAction) => {
    if (action === "DELETE") return setDeleting(item);
    // An approved contract issued again asks for the PO-Type first.
    if (action === "ISSUED" && item.status === "APPROVED") return setReissuing(item);
    setHistory((list) => list.map((h) => (h.id === item.id ? { ...h, status: action } : h)));
  };

  const reissue = async (poType: PoType) => {
    if (!reissuing) return;
    setBusy(true);
    try {
      const pdf = await makePdf(poType);
      void deletePdf(reissuing.pdf);
      setHistory((list) =>
        list.map((h) => (h.id === reissuing.id ? { ...h, pdf, poType, poNumbers, status: "ISSUED" } : h))
      );
      toast.success(`Issued as ${poType}`);
      setReissuing(undefined);
    } catch {
      toast.error("Could not generate the PDF");
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = () => {
    if (!deleting) return;
    void deletePdf(deleting.pdf);
    setHistory((list) => list.filter((h) => h.id !== deleting.id));
    toast.success("Removed from History");
    setDeleting(undefined);
  };

  const saveQuantities = () => {
    const next = { ...(c.quantities ?? {}) };
    blocks.forEach((b) =>
      b.rows.forEach((r) => {
        if (!(r.key in edits)) return;
        if (edits[r.key] === r.calculated) delete next[r.key];
        else next[r.key] = edits[r.key];
      })
    );
    set({ quantities: next });
    setEdits({});
    toast.success("Quantities saved");
  };

  const resetQuantities = () => {
    set({ quantities: {} });
    setEdits({});
  };

  const commented = history.find((h) => h.id === commenting?.id);

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_24rem]">
      <SectionCard title="Sales Contract" bodyClassName="space-y-1 p-5">
        <ContractDetails
          articleId={articleId}
          contract={{ ...c, poNumbers }}
          parties={parties}
          noFactory={!factory}
          defaults={defaults}
          poOptions={poOptions}
          currency={currency}
          onPatch={set}
          onDefault={(key, text) => {
            setContractDefault(key, text);
            toast.success(text === null ? "Default cancelled · new contracts show the standard text" : "Saved as default for new contracts");
          }}
        />
        <ArticleVariants
          blocks={blocks}
          currency={currency}
          unitPrice={c.unitPrice}
          edits={edits}
          onEdit={(key, qty) => setEdits((e) => ({ ...e, [key]: qty }))}
          onCurrency={(code) => set({ currency: code })}
          onSave={saveQuantities}
          onReset={resetQuantities}
          hasSaved={Object.keys(c.quantities ?? {}).length > 0}
          comments={c.variantComments ?? {}}
          onMoveRows={(all, ids, target, after) =>
            set({ variantOrder: moveIds(all.map((id) => ({ id })), ids, target, after).map((r) => r.id) })
          }
          onEditComment={(row, key, header) => setVariantCommenting({ row, key, header })}
          onResetComment={(row, key) => setVariantComment(row, key, null)}
        />
      </SectionCard>

      <ContractPdfPanel
        draft={draft}
        history={history}
        busy={busy}
        mailSubject={`Sales Contract ${articleId}${poNumbers.length ? ` PO ${poNumbers.join(", ")}` : ""}`}
        onGenerate={() => void generate()}
        onView={setViewing}
        onDraftAction={onDraftAction}
        onHistoryAction={onHistoryAction}
        onMove={(ids, targetId, after) => setHistory((list) => moveIds(list, ids, targetId, after))}
        onEditComment={(item, key, header) => setCommenting({ id: item.id, key, header })}
        onResetComment={(item, key) =>
          setHistory((list) => list.map((h) => (h.id === item.id ? { ...h, cellComments: withComment(h.cellComments, key, null) } : h)))
        }
      />

      {viewing && <StoredPdfViewer pdf={viewing.pdf} backLabel="Sales Contract" onBack={() => setViewing(undefined)} />}

      <PoTypeModal key={reissuing?.id} item={reissuing} busy={busy} onConfirm={(t) => void reissue(t)} onClose={() => setReissuing(undefined)} />

      <DeleteConfirmDialog
        isOpen={!!deleting}
        onClose={() => setDeleting(undefined)}
        onConfirm={confirmDelete}
        title="Delete contract PDF?"
        description={`${deleting?.pdf.name ?? ""} will be removed from the History.`}
        confirmLabel="Delete"
      />

      {variantCommenting && (
        <CommentModal
          key={`${variantCommenting.row}-${variantCommenting.key}`}
          context={`${variantCommenting.header} · ${variantCommenting.row.replace("|", " / ")}`}
          initial={c.variantComments?.[variantCommenting.row]?.[variantCommenting.key]}
          onSave={(comment) => {
            setVariantComment(variantCommenting.row, variantCommenting.key, commentText(comment.html) || comment.color ? comment : null);
            setVariantCommenting(undefined);
          }}
          onClose={() => setVariantCommenting(undefined)}
        />
      )}

      {commenting && commented && (
        <CommentModal
          key={`${commenting.id}-${commenting.key}`}
          context={`${commenting.header} · ${commented.pdf.name}`}
          initial={commented.cellComments?.[commenting.key]}
          onSave={(comment) => {
            setHistory((list) =>
              list.map((h) =>
                h.id === commenting.id
                  ? { ...h, cellComments: withComment(h.cellComments, commenting.key, commentText(comment.html) || comment.color ? comment : null) }
                  : h
              )
            );
            setCommenting(undefined);
          }}
          onClose={() => setCommenting(undefined)}
        />
      )}
    </div>
  );
}
