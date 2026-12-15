"use client";

import { IOtherOption, ITimeSchedule } from "@/src/types/playbook";
import {
  createLocalStore,
  newLocalId,
  nowIso,
  patchById,
} from "@/src/utils/createLocalStore";
import {
  SEED_OTHER_OPTIONS,
  SEED_TIME_SCHEDULES,
} from "../data/mockPlaybookData";

/** Local store for the Development Playbook until the backend exists. */
export interface PlaybookState {
  schedules: ITimeSchedule[];
  options: IOtherOption[];
}

const store = createLocalStore<PlaybookState>("developmentPlaybook.v1", {
  schedules: SEED_TIME_SCHEDULES,
  options: SEED_OTHER_OPTIONS,
}, { large: true });

export const usePlaybookStore = store.useStore;

export const playbookActions = {
  addSchedule: (data: Omit<ITimeSchedule, "id" | "createdAt">) => {
    const item: ITimeSchedule = { ...data, id: newLocalId("ts"), createdAt: nowIso() };
    store.setState((s) => ({ ...s, schedules: [...s.schedules, item] }));
    return item;
  },
  updateSchedule: (id: string, patch: Partial<ITimeSchedule>) =>
    store.setState((s) => ({ ...s, schedules: patchById(s.schedules, id, patch) })),
  deleteSchedule: (id: string) =>
    store.setState((s) => ({
      ...s,
      schedules: s.schedules.filter((x) => x.id !== id),
    })),

  addOption: (data: Omit<IOtherOption, "id" | "createdAt">) => {
    const item: IOtherOption = { ...data, id: newLocalId("oo"), createdAt: nowIso() };
    store.setState((s) => ({ ...s, options: [...s.options, item] }));
    return item;
  },
  updateOption: (id: string, patch: Partial<IOtherOption>) =>
    store.setState((s) => ({ ...s, options: patchById(s.options, id, patch) })),
  deleteOption: (id: string) =>
    store.setState((s) => ({
      ...s,
      options: s.options.filter((x) => x.id !== id),
    })),
};

/** Values of one custom list, e.g. `optionsOfType(options, "Fit")`. */
export const optionsOfType = (options: IOtherOption[], type: string) =>
  options.filter((o) => o.type.toLowerCase() === type.toLowerCase());
