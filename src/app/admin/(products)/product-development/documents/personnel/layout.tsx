import PersonnelTabs from "@/src/components/admin/Documents/PersonnelTabs";
import { ReactNode } from "react";

export default function PersonnelLayout({ children }: { children: ReactNode }) {
  return (
    <div className="w-full">
      <PersonnelTabs />
      {children}
    </div>
  );
}
