"use client";

import { useCareLabelStore, useCareLanguages } from "@/src/components/admin/CareLabelInfo/hooks/useCareLabelStore";
import { careTextIn } from "@/src/types/careLabel";
import { ICareInLanguage } from "@/src/types/styleProperties";
import { useMemo } from "react";
import { useWorkspace } from "../../hooks/useWorkspaceStore";
import { careInstructionsOf } from "../utils/careInstructions";

export interface IStyleMarketing {
  fabricDescription: string[];
  fabricComposition: string[];
  /** Care label texts in English (one per label). */
  care: string[];
  /**
   * One paragraph per language picked in the BOMs' Care & Composition →
   * Translations, e.g. "English: Do not bleach · Hand wash" (website "Care Instructions").
   */
  careByLanguage: ICareInLanguage[];
}

const unique = (values: string[]) => [...new Set(values.filter(Boolean))];

/** Marketing texts that come from the style's BOMs: key materials and care labels. */
export function useStyleMarketing(articleId: string): IStyleMarketing {
  const { boms } = useWorkspace(articleId);
  const { labels } = useCareLabelStore();
  const languages = useCareLanguages();
  return useMemo(() => {
    // Every BOM row with a Key Material Title — picked from the list or typed
    // (Shell Fabric A, Pocket Lining, …) — in BOM order (review 21.12.2026).
    const fabrics = boms.flatMap((b) => b.placements).filter((row) => row.keyMaterial.trim());
    const line = (title: string, text: string) => (text.trim() ? `${title.trim()}: ${text.trim()}` : "");
    const careLabels = unique(boms.flatMap((b) => b.careLabelIds))
      .map((id) => labels.find((l) => l.id === id))
      .filter((l) => !!l);
    return {
      fabricDescription: unique(fabrics.map((f) => line(f.keyMaterial, f.description))),
      fabricComposition: unique(fabrics.map((f) => line(f.keyMaterial, f.compositionText))),
      care: unique(careLabels.map((l) => careTextIn(l, "English"))),
      careByLanguage: careInstructionsOf(careLabels, boms.flatMap((b) => b.translations), languages),
    };
  }, [boms, labels, languages]);
}
