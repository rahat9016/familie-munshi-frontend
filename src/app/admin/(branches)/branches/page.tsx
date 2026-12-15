import Branches from "@/src/components/admin/Branches/Branches";
import { Suspense } from "react";

export default function page() {
  return (
    <Suspense>
      <Branches />
    </Suspense>
  );
}
