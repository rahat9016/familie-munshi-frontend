"use client";

import { ICellComment } from "@/src/types/common/cellComment";
import { ISupplier, ISupplierDocument } from "@/src/types/supplier";
import { createLocalStore, newLocalId, nowIso, patchById } from "@/src/utils/createLocalStore";
import { moveIds, withComment } from "../../StyleWorkspace/Specification/Bom/utils/bomUtils";
import { SEED_SUPPLIERS } from "../data/mockSuppliers";

/**
 * Suppliers / factories of the Supplier tab. Material "Product Suppliers"
 * picks from this list by name. Local until the Supplier API exists.
 */
const store = createLocalStore<{ suppliers: ISupplier[] }>("suppliers.v2", {
  suppliers: SEED_SUPPLIERS,
}, { large: true });

export const useSupplierList = () => store.useStore().suppliers;

/** Next free 7-digit supplier ID. */
const nextCode = (list: ISupplier[]) =>
  String(Math.max(5000000, ...list.map((s) => Number(s.code) || 0)) + 1);

const touch = (patch: Partial<ISupplier>): Partial<ISupplier> => ({ ...patch, modifiedAt: nowIso() });

export const supplierActions = {
  create: (data: Pick<ISupplier, "name" | "email">, createdBy: string) => {
    const created: ISupplier = {
      ...SEED_SUPPLIERS[0],
      ...{
        address: "",
        address1: "",
        contactNumber: "",
        country: "",
        portOfOrigin: "",
        typeOfProduct: "",
        state: "PENDING",
        hasPlmAccess: false,
        branch: "",
        paymentTerms: "",
        leadTime: "",
        commission: "0.00",
        minOrderQuantity: "0",
        minOrderSurcharge: "0",
        volumeCapacity: "0",
        initialMoq: "0",
        reorderMoq: "0",
      },
      ...data,
      id: newLocalId("sup"),
      code: nextCode(store.getState().suppliers),
      accountInfo: undefined,
      documents: [],
      cellComments: {},
      createdAt: nowIso(),
      modifiedAt: nowIso(),
      createdBy,
    };
    store.setState((s) => ({ suppliers: [created, ...s.suppliers] }));
    return created;
  },
  update: (id: string, patch: Partial<ISupplier>) =>
    store.setState((s) => ({ suppliers: patchById(s.suppliers, id, touch(patch)) })),
  remove: (id: string) => store.setState((s) => ({ suppliers: s.suppliers.filter((x) => x.id !== id) })),
  /** New row order after drag & drop. */
  reorder: (ids: string[]) =>
    store.setState((s) => ({
      suppliers: ids.map((id) => s.suppliers.find((x) => x.id === id)).filter((x): x is ISupplier => !!x),
    })),
  setComment: (id: string, key: string, comment: ICellComment | null) =>
    store.setState((s) => ({
      suppliers: s.suppliers.map((x) => {
        if (x.id !== id) return x;
        const next = { ...x.cellComments };
        if (comment) next[key] = comment;
        else delete next[key];
        return { ...x, cellComments: next };
      }),
    })),
  addDocument: (id: string, doc: ISupplierDocument) =>
    store.setState((s) => ({
      suppliers: s.suppliers.map((x) => (x.id === id ? { ...x, documents: [...x.documents, doc] } : x)),
    })),
  renameDocument: (id: string, docId: string, name: string) =>
    store.setState((s) => ({
      suppliers: s.suppliers.map((x) =>
        x.id === id
          ? {
              ...x,
              documents: x.documents.map((d) => (d.id === docId ? { ...d, file: { ...d.file, name } } : d)),
            }
          : x
      ),
    })),
  /** Drag & drop: move documents `ids` before / after `targetId`. */
  moveDocuments: (id: string, ids: string[], targetId: string, after: boolean) =>
    store.setState((s) => ({
      suppliers: s.suppliers.map((x) => (x.id === id ? { ...x, documents: moveIds(x.documents, ids, targetId, after) } : x)),
    })),
  setDocumentComment: (id: string, docId: string, key: string, comment: ICellComment | null) =>
    store.setState((s) => ({
      suppliers: s.suppliers.map((x) =>
        x.id === id
          ? {
              ...x,
              documents: x.documents.map((d) =>
                d.id === docId ? { ...d, cellComments: withComment(d.cellComments, key, comment) } : d
              ),
            }
          : x
      ),
    })),
  removeDocument: (id: string, docId: string) =>
    store.setState((s) => ({
      suppliers: s.suppliers.map((x) => (x.id === id ? { ...x, documents: x.documents.filter((d) => d.id !== docId) } : x)),
    })),
};
