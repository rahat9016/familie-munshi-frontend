import Users from "@/src/components/admin/RBAC/Users/Users";
import { Suspense } from "react";

export default function page() {
  return (
    <Suspense>
      <Users />
    </Suspense>
  );
}
