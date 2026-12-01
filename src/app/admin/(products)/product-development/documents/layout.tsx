import DocumentTabs from "@/src/components/admin/Documents/DocumentTabs";
import { ReactNode } from "react";

export default function DocumentsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="w-full">
      <DocumentTabs />
      {children}
    </div>
  );
}
