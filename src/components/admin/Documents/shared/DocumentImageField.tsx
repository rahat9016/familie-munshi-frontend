"use client";

import { ImagePlus, X } from "lucide-react";
import { useRef, useState } from "react";
import { Controller, useFormContext } from "react-hook-form";
import { toast } from "react-toastify";
import Thumb from "../../SizeChart/shared/Thumb";
import { toFullImage } from "../utils/documentUtils";

/** Optional `image` preview (full-size data URL until saved). Image files get one automatically. */
export default function DocumentImageField() {
  const { control } = useFormContext<{ image: string }>();
  const inputRef = useRef<HTMLInputElement>(null);
  const [reading, setReading] = useState(false);

  return (
    <Controller
      name="image"
      control={control}
      render={({ field }) => (
        <div className="flex items-center gap-3">
          <Thumb src={field.value || undefined} alt="Document preview" className="size-16" />
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              disabled={reading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-light-dark px-3 text-xs font-semibold text-secondary hover:border-primary hover:text-primary"
            >
              <ImagePlus className="size-3.5" />
              {field.value ? "Change image" : "Add preview image"}
            </button>
            {field.value && (
              <button
                type="button"
                onClick={() => field.onChange("")}
                className="inline-flex items-center gap-1 text-xs text-secondary-gary hover:text-rose-500"
              >
                <X className="size-3" /> Remove
              </button>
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
                field.onChange(await toFullImage(file));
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
