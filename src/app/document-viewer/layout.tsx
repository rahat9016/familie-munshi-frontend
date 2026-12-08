import AdminAccessGuard from "@/src/components/admin/AdminAccessGuard";
import { ReactNode } from "react";

/** Full-screen document reader — signed-in admins only, no admin chrome. */
export default function DocumentViewerLayout({ children }: { children: ReactNode }) {
  return <AdminAccessGuard>{children}</AdminAccessGuard>;
}
