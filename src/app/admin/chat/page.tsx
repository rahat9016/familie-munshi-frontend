import Chat from "@/src/components/admin/Chat/Chat";
import { Suspense } from "react";

export default function page() {
  return (
    <Suspense>
      <Chat />
    </Suspense>
  );
}
