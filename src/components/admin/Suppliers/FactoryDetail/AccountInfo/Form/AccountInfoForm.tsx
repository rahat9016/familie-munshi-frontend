"use client";

import { cn } from "@/src/lib/utils";
import { useFormContext, useWatch } from "react-hook-form";
import { AccountInfoFormType } from "../Schema";
import { AccountInfoFormProps } from "../types";
import { ACCOUNT_ROWS } from "../utils/accountInfoFormData";

/** Label / value rows; inputs while editing, plain text otherwise. */
export default function AccountInfoForm({ editing, onSubmit, onEdit, onCancel }: AccountInfoFormProps) {
  const { register, handleSubmit, control, formState } = useFormContext<AccountInfoFormType>();
  const values = useWatch({ control });

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <dl className="text-sm">
        {ACCOUNT_ROWS.map(({ field, label, placeholder }) => {
          const error = formState.errors[field]?.message;
          return (
            <div key={field} className="grid grid-cols-[9rem_minmax(0,1fr)] items-start gap-3 border-b border-light-dark/60 px-4 py-2 last:border-b-0">
              <dt className="pt-1.5 font-semibold text-secondary">
                <label htmlFor={`account-${field}`}>{label}</label>
              </dt>
              <dd className="min-w-0">
                {editing ? (
                  <>
                    <input
                      id={`account-${field}`}
                      {...register(field)}
                      placeholder={placeholder}
                      autoComplete="off"
                      className={cn(
                        "h-9 w-full rounded-md border bg-white px-2 text-sm text-secondary outline-none focus:border-primary focus:ring-2 focus:ring-primary/15",
                        error ? "border-rose-500" : "border-light-dark"
                      )}
                    />
                    {error && <p className="mt-1 text-xs text-rose-500">{error}</p>}
                  </>
                ) : (
                  <p className="pt-1.5 break-words text-secondary-gary">{values[field] || "—"}</p>
                )}
              </dd>
            </div>
          );
        })}
      </dl>
      <div className="flex justify-end gap-2 px-4 py-3">
        {editing ? (
          <>
            <button
              type="button"
              onClick={onCancel}
              className="h-9 rounded-md border border-light-dark bg-white px-4 text-sm text-secondary hover:bg-light"
            >
              Cancel
            </button>
            <button type="submit" className="h-9 rounded-md bg-primary px-5 text-sm font-semibold text-white hover:bg-primary/90">
              Save
            </button>
          </>
        ) : (
          <button type="button" onClick={onEdit} className="h-9 rounded-md bg-primary px-5 text-sm font-semibold text-white hover:bg-primary/90">
            Edit
          </button>
        )}
      </div>
    </form>
  );
}
