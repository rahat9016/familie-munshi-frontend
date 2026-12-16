"use client";

import { useState } from "react";
import { IStyleOption, useAllStyles } from "../../hooks/useAllStyles";
import PickerModal from "../../shared/PickerModal";

/** Style numbers picked from every created article. */
export default function LinkedStylesCell({ articleId, label, value, locked, onChange }: { articleId: string; label: string; value: string[]; locked: boolean; onChange: (styles: string[]) => void }) {
  const [open, setOpen] = useState(false);
  const styles = useAllStyles().filter((s) => s.style !== articleId);
  return (
    <>
      <button
        type="button"
        aria-label={`${label}: ${value.join(", ") || "empty"}`}
        disabled={locked}
        onClick={() => setOpen(true)}
        className="min-h-8 w-full rounded px-2 py-1.5 text-left text-xs text-secondary hover:bg-black/5 disabled:cursor-not-allowed disabled:hover:bg-transparent"
      >
        {value.join(", ") || <span className="text-secondary-gary/60">{locked ? "–" : "Select"}</span>}
      </button>
      {open && (
        <PickerModal
          open
          allowEmpty
          title={label}
          description="Tick the styles the website shows together with this one."
          rows={styles}
          rowKey={(s) => s.style}
          searchText={(s) => `${s.style} ${s.category} ${s.fit}`}
          initialSelected={value}
          columns={[
            { header: "Style", render: (s: IStyleOption) => s.style },
            {
              header: "Image",
              // eslint-disable-next-line @next/next/no-img-element
              render: (s: IStyleOption) => (s.image ? <img src={s.image} alt={s.style} className="size-12 rounded object-cover" /> : null),
            },
            { header: "Category", render: (s: IStyleOption) => s.category },
            { header: "Fit", render: (s: IStyleOption) => s.fit },
          ]}
          onSave={(rows) => {
            onChange(rows.map((r) => r.style));
            setOpen(false);
          }}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
