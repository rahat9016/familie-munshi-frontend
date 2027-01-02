"use client";

import { useAllStyles } from "@/src/components/admin/StyleWorkspace/hooks/useAllStyles";
import { useWorkspacesOf } from "@/src/components/admin/StyleWorkspace/hooks/useWorkspaceStore";
import ControlledSearchableSelectField from "@/src/components/shared/FromController/ControlledSearchableSelectField";
import InputLabel from "@/src/components/shared/InputLabel";
import { useEffect, useRef } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { ReceivedPoFormType } from "../Schema";

/** Style*, then Supplier PO*: the PO numbers of the style's Sourcing → Orders (Supplier POs). */
export default function ReceivedPoSupplierField() {
  const { control, setValue } = useFormContext<ReceivedPoFormType>();
  const articleId = String(useWatch({ control, name: "articleId" }) ?? "");
  const styles = useAllStyles();
  const [selected] = useWorkspacesOf(articleId ? [articleId] : []);
  const pos = [...new Set((selected?.ws.pos ?? []).map((p) => p.po).filter(Boolean))];

  // Another style: its POs are different.
  const prev = useRef(articleId);
  useEffect(() => {
    if (prev.current !== articleId) setValue("po", "");
    prev.current = articleId;
  }, [articleId, setValue]);

  return (
    <>
      <div className="grid grid-cols-[10rem_1fr] items-center gap-3">
        <InputLabel label="Style" required />
        <ControlledSearchableSelectField
          name="articleId"
          options={styles.map((s) => s.style)}
          placeholder="Pick a style"
          searchPlaceholder="Search style number…"
          emptyMessage="No style found"
        />
      </div>
      <div className="grid grid-cols-[10rem_1fr] items-center gap-3">
        <InputLabel label="Supplier PO" required />
        <ControlledSearchableSelectField
          name="po"
          options={pos}
          disabled={!articleId}
          placeholder={articleId && !pos.length ? "This style has no Supplier PO" : "Pick a PO"}
          searchPlaceholder="Search PO…"
          emptyMessage="No PO found"
        />
      </div>
    </>
  );
}
