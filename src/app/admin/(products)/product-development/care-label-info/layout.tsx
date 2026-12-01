import CareLabelTabs from "@/src/components/admin/CareLabelInfo/CareLabelTabs";
import { ReactNode } from "react";

export default function CareLabelInfoLayout({ children }: { children: ReactNode }) {
  return (
    <div className="w-full">
      <CareLabelTabs />
      {children}
    </div>
  );
}
