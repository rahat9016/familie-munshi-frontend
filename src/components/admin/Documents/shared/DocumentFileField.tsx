"use client";

import { cn } from "@/src/lib/utils";
import { FileUp, Paperclip, X } from "lucide-react";
import { useRef } from "react";
import { Controller, useFormContext } from "react-hook-form";
import { formatBytes } from "../../SizeChart/utils/sizeChartUtils";
import { DOCUMENT_ACCEPT } from "../utils/documentUtils";

interface DocumentFileFieldProps {
  /** File already stored for the document being edited. */
  currentFileName?: string;
}

/**
 * `file` (File | null) picker. Fills an empty `name` field with the file
 * name so a quick upload needs no typing.
 */
export default function DocumentFileField({ currentFileName }: DocumentFileFieldProps) {
  const { control, getValues, setValue } = useFormContext<{
    file: File | null;
    name: string;
  }>();
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <Controller
      name="file"
      control={control}
      render={({ field, fieldState: { error } }) => {
        const file = field.value;
        return (
          <div>
            <div
              className={cn(
                "flex items-center gap-3 rounded-md border border-dashed bg-light px-3 py-2.5",
                error ? "border-rose-500" : "border-light-dark"
              )}
            >
              <Paperclip className="size-4 shrink-0 text-secondary-gary" />
              <div className="min-w-0 flex-1 text-sm">
                {file ? (
                  <p className="truncate text-secondary">
                    {file.name}{" "}
                    <span className="text-xs text-secondary-gary">
                      ({formatBytes(file.size)})
                    </span>
                  </p>
                ) : currentFileName ? (
                  <p className="truncate text-secondary">
                    {currentFileName}{" "}
                    <span className="text-xs text-secondary-gary">(current)</span>
                  </p>
                ) : (
                  <p className="text-secondary-gary">PDF, Office, image or video · max 50 MB</p>
                )}
              </div>
              {file && (
                <button
                  type="button"
                  aria-label="Remove selected file"
                  onClick={() => field.onChange(null)}
                  className="inline-flex size-7 items-center justify-center rounded-md text-secondary-gary hover:bg-white hover:text-rose-500"
                >
                  <X className="size-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="inline-flex h-8 items-center gap-1.5 rounded-md bg-primary px-3 text-xs font-semibold text-white hover:bg-primary/90"
              >
                <FileUp className="size-3.5" />
                {file || currentFileName ? "Replace" : "Choose"}
              </button>
            </div>
            <input
              ref={inputRef}
              type="file"
              accept={DOCUMENT_ACCEPT}
              className="hidden"
              onChange={(e) => {
                const picked = e.target.files?.[0] ?? null;
                e.target.value = "";
                if (!picked) return;
                field.onChange(picked);
                if (!getValues("name")?.trim()) {
                  setValue("name", picked.name, { shouldValidate: true });
                }
              }}
            />
            {error && <p className="mt-1 pl-2 text-xs text-rose-500">{error.message}</p>}
          </div>
        );
      }}
    />
  );
}
