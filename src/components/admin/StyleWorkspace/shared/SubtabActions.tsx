"use client";

import { ReactNode, useEffect, useState } from "react";
import { createPortal } from "react-dom";

/** Right end of the workspace sub-tab bar (Costing · Orders · …). */
export const SUBTAB_ACTIONS_ID = "workspace-subtab-actions";

/** Shows `children` at the right of the sub-tab bar, e.g. the Cost Scenario's PDF / Print. */
export default function SubtabActions({ children }: { children: ReactNode }) {
  const [target, setTarget] = useState<HTMLElement | null>(null);
  // The bar is a sibling higher up: it is only in the DOM after mount.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTarget(document.getElementById(SUBTAB_ACTIONS_ID));
  }, []);
  return target ? createPortal(children, target) : null;
}
