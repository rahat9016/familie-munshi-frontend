"use client";

import { ICompanyDocument, IPersonnelDocument } from "@/src/types/document";
import {
  createLocalStore,
  newLocalId,
  nowIso,
  patchById,
} from "@/src/utils/createLocalStore";
import {
  SEED_COMPANY_DOCUMENTS,
  SEED_PERSONNEL_DOCUMENTS,
} from "../data/mockDocumentData";
import { deleteFileBody } from "../utils/documentUtils";

/** Local store for the Document tab until the backend exists. */
export interface DocumentState {
  company: ICompanyDocument[];
  personnel: IPersonnelDocument[];
}

const store = createLocalStore<DocumentState>("documents.v1", {
  company: SEED_COMPANY_DOCUMENTS,
  personnel: SEED_PERSONNEL_DOCUMENTS,
}, { large: true });

export const useDocumentStore = store.useStore;

export type DocumentSection = "company" | "personnel";

export type FoundDocument =
  | { section: "company"; document: ICompanyDocument }
  | { section: "personnel"; document: IPersonnelDocument };

/** Looks a document up in the saved state (viewer tab, outside render). */
export const findDocument = (id: string): FoundDocument | undefined => {
  const { company, personnel } = store.getState();
  const fromCompany = company.find((d) => d.id === id);
  if (fromCompany) return { section: "company", document: fromCompany };
  const fromPersonnel = personnel.find((d) => d.id === id);
  if (fromPersonnel) return { section: "personnel", document: fromPersonnel };
  return undefined;
};

/** Ids are created up front so the file body can be stored under them. */
export const newDocumentId = (prefix: "cd" | "pd") => newLocalId(prefix);

export const documentActions = {
  addCompany: (data: Omit<ICompanyDocument, "createdAt">) =>
    store.setState((s) => ({
      ...s,
      company: [...s.company, { ...data, createdAt: nowIso() }],
    })),
  updateCompany: (id: string, patch: Partial<ICompanyDocument>) =>
    store.setState((s) => ({ ...s, company: patchById(s.company, id, patch) })),
  deleteCompany: (id: string) => {
    void deleteFileBody(id);
    store.setState((s) => ({ ...s, company: s.company.filter((d) => d.id !== id) }));
  },

  addPersonnel: (data: Omit<IPersonnelDocument, "createdAt">) =>
    store.setState((s) => ({
      ...s,
      personnel: [...s.personnel, { ...data, createdAt: nowIso() }],
    })),
  updatePersonnel: (id: string, patch: Partial<IPersonnelDocument>) =>
    store.setState((s) => ({ ...s, personnel: patchById(s.personnel, id, patch) })),
  deletePersonnel: (id: string) => {
    void deleteFileBody(id);
    store.setState((s) => ({
      ...s,
      personnel: s.personnel.filter((d) => d.id !== id),
    }));
  },
};
