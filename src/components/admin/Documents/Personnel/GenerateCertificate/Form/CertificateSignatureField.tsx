"use client";

import { PenLine, X } from "lucide-react";
import { useRef, useState } from "react";
import { Controller, useFormContext } from "react-hook-form";
import { toast } from "react-toastify";
import { readImageFile } from "../../../../SizeChart/utils/sizeChartUtils";
import { CertificateFormType } from "../Schema";

/** Optional signature image drawn above the signature line. */
export default function CertificateSignatureField() {
  const { control } = useFormContext<CertificateFormType>();
  const inputRef = useRef<HTMLInputElement>(null);
  const [reading, setReading] = useState(false);

  return (
    <Controller
      name="signature"
      control={control}
      render={({ field }) => (
        <div className="flex items-center gap-3">
          <span className="inline-flex h-14 w-32 shrink-0 items-center justify-center overflow-hidden rounded-md border border-dashed border-light-dark bg-light">
            {field.value ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={field.value} alt="Signature" className="size-full object-contain" />
            ) : (
              <PenLine className="size-5 text-secondary-gary/60" />
            )}
          </span>
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              disabled={reading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-light-dark px-3 text-xs font-semibold text-secondary hover:border-primary hover:text-primary"
            >
              <PenLine className="size-3.5" />
              {field.value ? "Change signature" : "Add signature image"}
            </button>
            {field.value ? (
              <button
                type="button"
                onClick={() => field.onChange("")}
                className="inline-flex items-center gap-1 text-xs text-secondary-gary hover:text-rose-500"
              >
                <X className="size-3" /> Remove
              </button>
            ) : (
              <span className="text-[11px] text-secondary-gary">
                Optional · PNG with transparent background works best
              </span>
            )}
          </div>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              setReading(true);
              try {
                field.onChange(await readImageFile(file, 800));
              } catch (err) {
                toast.error((err as Error).message);
              } finally {
                setReading(false);
              }
            }}
          />
        </div>
      )}
    />
  );
}
