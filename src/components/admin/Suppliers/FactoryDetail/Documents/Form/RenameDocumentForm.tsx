"use client";

import ControlledInputField from "@/src/components/shared/FromController/ControlledInputField";
import InputLabel from "@/src/components/shared/InputLabel";
import SubmitButton from "@/src/components/shared/SubmitButton";
import { Button } from "@/src/components/ui/button";
import { useFormContext } from "react-hook-form";
import { RenameDocumentFormType } from "../Schema";
import { RenameDocumentFormProps } from "../types";

export default function RenameDocumentForm({ extension, onSubmit, onCancel }: RenameDocumentFormProps) {
  const methods = useFormContext<RenameDocumentFormType>();

  return (
    <form onSubmit={methods.handleSubmit(onSubmit)} className="mt-2 w-full space-y-4">
      <div>
        <InputLabel label="File name" required />
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <ControlledInputField name="name" className="bg-light" placeholder="File name" />
          </div>
          {extension && <span className="pt-3 text-sm font-medium text-secondary-gary">{extension}</span>}
        </div>
      </div>
      <div className="flex items-center justify-end gap-4 pt-2">
        <Button
          type="button"
          onClick={onCancel}
          className="cursor-pointer border bg-transparent text-secondary-foreground shadow-none hover:bg-transparent"
        >
          Cancel
        </Button>
        <SubmitButton label="Save" />
      </div>
    </form>
  );
}
