import PlaybookTabs from "@/src/components/admin/DevelopmentPlaybook/PlaybookTabs";
import { ReactNode } from "react";

export default function DevelopmentPlaybookLayout({ children }: { children: ReactNode }) {
  return (
    <div className="w-full">
      <PlaybookTabs />
      {children}
    </div>
  );
}
