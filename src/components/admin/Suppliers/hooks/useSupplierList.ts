"use client";

import { createLocalStore, newLocalId } from "@/src/utils/createLocalStore";
import { ISupplier, SEED_SUPPLIERS } from "../data/mockSuppliers";

/**
 * Suppliers added on the Supplier tab. Material "Product Suppliers" can only
 * pick from this list. Local until the Supplier API exists.
 */
const store = createLocalStore<{ suppliers: ISupplier[] }>("suppliers.v1", {
  suppliers: SEED_SUPPLIERS,
});

export const useSupplierList = () => store.useStore().suppliers;

export const supplierActions = {
  add: (data: Omit<ISupplier, "id">) =>
    store.setState((s) => ({ suppliers: [...s.suppliers, { ...data, id: newLocalId("sup") }] })),
  remove: (id: string) =>
    store.setState((s) => ({ suppliers: s.suppliers.filter((x) => x.id !== id) })),
};
