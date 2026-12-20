"use client";

import { CARE_LANGUAGES, ICareLabel, IGeneralInfo } from "@/src/types/careLabel";
import { ICellComment } from "@/src/types/common/cellComment";
import { createLocalStore, newLocalId, nowIso, patchById } from "@/src/utils/createLocalStore";
import { moveIds, withComment } from "../../StyleWorkspace/Specification/Bom/utils/bomUtils";
import { SEED_CARE_LABELS, SEED_GENERAL_INFO } from "../data/mockCareLabels";

/** Local store for the care label catalog until the backend exists. */
interface CareLabelState {
  labels: ICareLabel[];
  general: IGeneralInfo[];
  /** Languages added with "+" in the Care Info form (beyond CARE_LANGUAGES). */
  customLanguages?: string[];
}

const store = createLocalStore<CareLabelState>("careLabels.v1", {
  labels: SEED_CARE_LABELS,
  general: SEED_GENERAL_INFO,
  customLanguages: [],
}, { large: true });

export const useCareLabelStore = store.useStore;

/** Chip languages + every language added with "+", in that order. */
export const careLanguagesOf = (s: Pick<CareLabelState, "customLanguages">): string[] => [
  ...CARE_LANGUAGES,
  ...(s.customLanguages ?? []).filter((l) => !CARE_LANGUAGES.some((c) => c.toLowerCase() === l.toLowerCase())),
];

export const useCareLanguages = () => careLanguagesOf(store.useStore());

/** Next free numeric code across both lists. */
const nextCode = (s: CareLabelState) =>
  String(Math.max(0, ...s.labels.map((l) => Number(l.code) || 0)) + 1);

const commentOn = <T extends { id: string; cellComments?: Record<string, ICellComment> }>(
  list: T[],
  id: string,
  key: string,
  comment: ICellComment | null
) => list.map((x) => (x.id === id ? { ...x, cellComments: withComment(x.cellComments, key, comment) } : x));

export const careLabelActions = {
  addLabel: (data: Omit<ICareLabel, "id" | "code">) =>
    store.setState((s) => ({
      ...s,
      labels: [...s.labels, { ...data, id: newLocalId("cl"), code: nextCode(s), modifiedAt: nowIso() }],
    })),
  updateLabel: (id: string, patch: Partial<ICareLabel>) =>
    store.setState((s) => ({ ...s, labels: patchById(s.labels, id, { ...patch, modifiedAt: nowIso() }) })),
  deleteLabel: (id: string) => store.setState((s) => ({ ...s, labels: s.labels.filter((l) => l.id !== id) })),
  moveLabels: (ids: string[], targetId: string, after: boolean) =>
    store.setState((s) => ({ ...s, labels: moveIds(s.labels, ids, targetId, after) })),
  setLabelComment: (id: string, key: string, comment: ICellComment | null) =>
    store.setState((s) => ({ ...s, labels: commentOn(s.labels, id, key, comment) })),
  /** "+" in the form: offer this language as a chip from now on. */
  addLanguage: (language: string) =>
    store.setState((s) => {
      const name = language.trim();
      if (!name || careLanguagesOf(s).some((l) => l.toLowerCase() === name.toLowerCase())) return s;
      return { ...s, customLanguages: [...(s.customLanguages ?? []), name] };
    }),

  addGeneral: (data: Omit<IGeneralInfo, "id" | "code">) =>
    store.setState((s) => ({
      ...s,
      general: [
        ...s.general,
        { ...data, id: newLocalId("gi"), code: `G${String(s.general.length + 1).padStart(2, "0")}`, modifiedAt: nowIso() },
      ],
    })),
  updateGeneral: (id: string, patch: Partial<IGeneralInfo>) =>
    store.setState((s) => ({ ...s, general: patchById(s.general, id, { ...patch, modifiedAt: nowIso() }) })),
  deleteGeneral: (id: string) => store.setState((s) => ({ ...s, general: s.general.filter((g) => g.id !== id) })),
  moveGeneral: (ids: string[], targetId: string, after: boolean) =>
    store.setState((s) => ({ ...s, general: moveIds(s.general, ids, targetId, after) })),
  setGeneralComment: (id: string, key: string, comment: ICellComment | null) =>
    store.setState((s) => ({ ...s, general: commentOn(s.general, id, key, comment) })),
};
