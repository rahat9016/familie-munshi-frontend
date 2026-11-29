import SizeChartTabs from "@/src/components/admin/SizeChart/SizeChartTabs";
import { ReactNode } from "react";

export default function SizeChartLayout({ children }: { children: ReactNode }) {
  return (
    <div className="w-full">
      <SizeChartTabs />
      {children}
    </div>
  );
}
