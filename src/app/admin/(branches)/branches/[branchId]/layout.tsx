import LargeStorageGate from "@/src/components/admin/shared/LargeStorageGate/LargeStorageGate";
import { ReactNode } from "react";

/** Boxes read the styles' SKUs, which live in this browser's large storage. */
export default function BranchDetailLayout({ children }: { children: ReactNode }) {
  return <LargeStorageGate>{children}</LargeStorageGate>;
}
