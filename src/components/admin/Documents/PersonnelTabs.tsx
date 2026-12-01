"use client";

import { Award, FolderOpen } from "lucide-react";
import SubTabs from "../shared/SubTabs";
import { GENERATE_CERTIFICATE_ROUTE, PERSONNEL_ROUTE } from "./utils/documentUtils";

/** Personnel → Portal · Generate Certificate. */
export default function PersonnelTabs() {
  return (
    <SubTabs
      ariaLabel="Personnel sections"
      size="sm"
      tabs={[
        {
          label: "Portal",
          href: PERSONNEL_ROUTE,
          icon: FolderOpen,
          isActive: (p) => p === PERSONNEL_ROUTE,
        },
        {
          label: "Generate Certificate",
          href: GENERATE_CERTIFICATE_ROUTE,
          icon: Award,
        },
      ]}
    />
  );
}
