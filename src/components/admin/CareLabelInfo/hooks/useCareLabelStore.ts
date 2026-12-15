"use client";

import { ICareLabel, IGeneralInfo } from "@/src/types/careLabel";
import { createLocalStore, newLocalId, patchById } from "@/src/utils/createLocalStore";
import { SEED_CARE_LABELS, SEED_GENERAL_INFO } from "../data/mockCareLabels";

/** Local store for the care label catalog until the backend exists. */
interface CareLabelState {
  labels: ICareLabel[];
  general: IGeneralInfo[];
}

const store = createLocalStore<CareLabelState>("careLabels.v1", {
  labels: SEED_CARE_LABELS,
  general: SEED_GENERAL_INFO,
}, { large: true });

export const useCareLabelStore = store.useStore;

/** Next free numeric code across both lists. */
const nextCode = (s: CareLabelState) =>
  String(Math.max(0, ...s.labels.map((l) => Number(l.code) || 0)) + 1);

export const careLabelActions = {
  addLabel: (data: Omit<ICareLabel, "id" | "code">) =>
    store.setState((s) => ({ ...s, labels: [...s.labels, { ...data, id: newLocalId("cl"), code: nextCode(s) }] })),
  updateLabel: (id: string, patch: Partial<ICareLabel>) =>
    store.setState((s) => ({ ...s, labels: patchById(s.labels, id, patch) })),
  deleteLabel: (id: string) => store.setState((s) => ({ ...s, labels: s.labels.filter((l) => l.id !== id) })),
  addGeneral: (data: Omit<IGeneralInfo, "id" | "code">) =>
    store.setState((s) => ({
      ...s,
      general: [...s.general, { ...data, id: newLocalId("gi"), code: `G${String(s.general.length + 1).padStart(2, "0")}` }],
    })),
  updateGeneral: (id: string, patch: Partial<IGeneralInfo>) =>
    store.setState((s) => ({ ...s, general: patchById(s.general, id, patch) })),
  deleteGeneral: (id: string) => store.setState((s) => ({ ...s, general: s.general.filter((g) => g.id !== id) })),
};
