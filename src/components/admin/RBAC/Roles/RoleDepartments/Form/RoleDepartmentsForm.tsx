"use client";

import ControlledToggleField from "@/src/components/shared/FromController/ControlledToggleField";
import ErrorMessage from "@/src/components/shared/Errors/ErrorMessage";
import SubmitButton from "@/src/components/shared/SubmitButton";
import { Button } from "@/src/components/ui/button";
import { Checkbox } from "@/src/components/ui/checkbox";
import { Skeleton } from "@/src/components/ui/skeleton";
import { Controller, useFormContext } from "react-hook-form";
import { RoleDepartmentsFormType } from "../Schema";
import { RoleDepartmentsFormProps } from "../types";

export default function RoleDepartmentsForm({
  onSubmit,
  onCancel,
  departments,
  isLoading = false,
  error,
  isPending = false,
}: RoleDepartmentsFormProps) {
  const methods = useFormContext<RoleDepartmentsFormType>();
  const allDepartments = methods.watch("allDepartments");

  return (
    <form
      onSubmit={methods.handleSubmit(onSubmit)}
      className="w-full space-y-4 mt-2"
    >
      <div className="flex items-start justify-between gap-4 rounded-lg border border-light-dark p-4">
        <div>
          <p className="text-sm font-semibold text-secondary">
            All departments
          </p>
          <p className="text-xs text-secondary-gary">
            Includes departments added later.
          </p>
        </div>
        <ControlledToggleField name="allDepartments" />
      </div>

      {!allDepartments && (
        <Controller
          name="departmentIds"
          control={methods.control}
          render={({ field, fieldState }) => {
            const selected = new Set(field.value ?? []);
            const toggle = (id: string, on: boolean) => {
              const next = new Set(selected);
              if (on) next.add(id);
              else next.delete(id);
              field.onChange(Array.from(next));
            };

            return (
              <div>
                <div className="mb-2 text-xs text-secondary-gary">
                  {selected.size} selected
                </div>
                <div className="max-h-[45vh] overflow-y-auto rounded-lg border border-light-dark divide-y divide-light-dark">
                  {isLoading ? (
                    Array.from({ length: 4 }).map((_, i) => (
                      <div key={i} className="p-3">
                        <Skeleton className="h-4 w-1/2" />
                      </div>
                    ))
                  ) : departments.length === 0 ? (
                    <p className="p-6 text-center text-sm text-secondary-gary">
                      No departments found.
                    </p>
                  ) : (
                    departments.map((d) => (
                      <label
                        key={d.id}
                        className="flex cursor-pointer items-center gap-2 p-3 hover:bg-light"
                      >
                        <Checkbox
                          checked={selected.has(d.id)}
                          onCheckedChange={(v) => toggle(d.id, v === true)}
                        />
                        <span className="text-sm text-secondary">{d.name}</span>
                      </label>
                    ))
                  )}
                </div>
                {fieldState.error && (
                  <p className="mt-1 pl-2 text-xs text-rose-500">
                    {fieldState.error.message}
                  </p>
                )}
              </div>
            );
          }}
        />
      )}

      <ErrorMessage error={error} />

      <div className="flex items-center justify-end gap-4">
        <Button
          type="button"
          onClick={onCancel}
          disabled={isPending}
          className="text-secondary-foreground bg-transparent hover:bg-transparent border shadow-none cursor-pointer"
        >
          Cancel
        </Button>
        <SubmitButton isLoading={isPending} label="Save" />
      </div>
    </form>
  );
}
