"use client";

import { useCareLabelStore } from "@/src/components/admin/CareLabelInfo/hooks/useCareLabelStore";
import { useMemo } from "react";
import { useWorkspace } from "../../hooks/useWorkspaceStore";

export interface IStyleMarketing {
  fabricDescription: string[];
  fabricComposition: string[];
  care: string[];
}

const unique = (values: string[]) => [...new Set(values.filter(Boolean))];

/** Marketing texts that come from the style's BOMs: shell fabrics and care labels. */
export function useStyleMarketing(articleId: string): IStyleMarketing {
  const { boms } = useWorkspace(articleId);
  const { labels } = useCareLabelStore();
  return useMemo(() => {
    const fabrics = boms.flatMap((b) => b.placements).filter((row) => /^shell fabric/i.test(row.keyMaterial));
    const line = (title: string, text: string) => (text ? `${title}: ${text}` : "");
    return {
      fabricDescription: unique(fabrics.map((f) => line(f.keyMaterial, f.description))),
      fabricComposition: unique(fabrics.map((f) => line(f.keyMaterial, f.compositionText))),
      care: unique(
        boms.flatMap((b) => b.careLabelIds).map((id) => {
          const label = labels.find((l) => l.id === id);
          return label ? label.english || label.name : "";
        })
      ),
    };
  }, [boms, labels]);
}
