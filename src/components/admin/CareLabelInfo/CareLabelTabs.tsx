"use client";

import { Info, Shirt } from "lucide-react";
import SubTabs from "../shared/SubTabs";

export const CARE_LABEL_ROUTE = "/admin/product-development/care-label-info";
export const GENERAL_INFO_ROUTE = `${CARE_LABEL_ROUTE}/general-info`;

/** Care Info · General Info. */
export default function CareLabelTabs() {
  return (
    <SubTabs
      ariaLabel="Care label info sections"
      tabs={[
        { label: "Care Info", href: CARE_LABEL_ROUTE, icon: Shirt, isActive: (p) => p === CARE_LABEL_ROUTE },
        { label: "General Info", href: GENERAL_INFO_ROUTE, icon: Info },
      ]}
    />
  );
}
