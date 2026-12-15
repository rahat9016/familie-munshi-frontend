import AdminAccessGuard from "@/src/components/admin/AdminAccessGuard";
import LargeStorageGate from "@/src/components/admin/shared/LargeStorageGate/LargeStorageGate";
import { ReactNode } from "react";

/** Full-screen document reader — signed-in admins only, no admin chrome. */
export default function DocumentViewerLayout({ children }: { children: ReactNode }) {
  return (
    <AdminAccessGuard>
      <LargeStorageGate>{children}</LargeStorageGate>
    </AdminAccessGuard>
  );
}
