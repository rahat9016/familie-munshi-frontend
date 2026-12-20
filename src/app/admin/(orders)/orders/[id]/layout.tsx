import LargeStorageGate from "@/src/components/admin/shared/LargeStorageGate/LargeStorageGate";
import { ReactNode } from "react";

/** Delivering an order looks its lines up in the styles' SKUs (large storage). */
export default function OrderDetailLayout({ children }: { children: ReactNode }) {
  return <LargeStorageGate>{children}</LargeStorageGate>;
}
