"use client";

import { Building2, UserRound } from "lucide-react";
import SubTabs from "../shared/SubTabs";
import { DOCUMENTS_ROUTE, PERSONNEL_ROUTE } from "./utils/documentUtils";

const isPersonnel = (p: string) => p === PERSONNEL_ROUTE || p.startsWith(`${PERSONNEL_ROUTE}/`);

/** Company · Personnel. */
export default function DocumentTabs() {
  return (
    <SubTabs
      ariaLabel="Document sections"
      tabs={[
        {
          label: "Company",
          href: DOCUMENTS_ROUTE,
          icon: Building2,
          isActive: (p) => p.startsWith(DOCUMENTS_ROUTE) && !isPersonnel(p),
        },
        { label: "Personnel", href: PERSONNEL_ROUTE, icon: UserRound, isActive: isPersonnel },
      ]}
    />
  );
}
