"use client";

import { CalendarClock, ListPlus } from "lucide-react";
import SubTabs from "../shared/SubTabs";
import { OTHERS_ROUTE, PLAYBOOK_ROUTE } from "./utils/playbookUtils";

const isOthers = (pathname: string) =>
  pathname === OTHERS_ROUTE || pathname.startsWith(`${OTHERS_ROUTE}/`);

/** Milestones (list + schedule detail) · Others. */
export default function PlaybookTabs() {
  return (
    <SubTabs
      ariaLabel="Development playbook sections"
      tabs={[
        {
          label: "Milestones",
          href: PLAYBOOK_ROUTE,
          icon: CalendarClock,
          isActive: (p) => p.startsWith(PLAYBOOK_ROUTE) && !isOthers(p),
        },
        { label: "Others", href: OTHERS_ROUTE, icon: ListPlus, isActive: isOthers },
      ]}
    />
  );
}
