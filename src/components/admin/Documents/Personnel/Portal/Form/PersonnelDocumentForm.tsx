"use client";

import ControlledInputField from "@/src/components/shared/FromController/ControlledInputField";
import ControlledSelectField from "@/src/components/shared/FromController/ControlledSelectField";
import ControlledTextareaField from "@/src/components/shared/FromController/ControlledTextareaField";
import InputLabel from "@/src/components/shared/InputLabel";
import SubmitButton from "@/src/components/shared/SubmitButton";
import { Button } from "@/src/components/ui/button";
import { useFormContext } from "react-hook-form";
import DocumentFileField from "../../../shared/DocumentFileField";
import DocumentImageField from "../../../shared/DocumentImageField";
import { PersonnelDocumentFormType } from "../Schema";
import { PersonnelDocumentFormProps } from "../types";
import { PERSONNEL_DOCUMENT_TYPE_OPTIONS } from "../utils/personnelDocumentFormData";

export default function PersonnelDocumentForm({
  onSubmit,
  onCancel,
  isPending = false,
  currentFileName,
}: PersonnelDocumentFormProps) {
  const methods = useFormContext<PersonnelDocumentFormType>();

  return (
    <form onSubmit={methods.handleSubmit(onSubmit)} className="mt-2 w-full space-y-4">
      <div>
        <InputLabel label="File" required />
        <DocumentFileField currentFileName={currentFileName} />
      </div>

      <div>
        <InputLabel label="Person's Name" required />
        <ControlledInputField name="personName" className="bg-light" placeholder="Full name" />
      </div>

      <div>
        <InputLabel label="Document" required />
        <ControlledInputField
          name="name"
          className="bg-light"
          placeholder="e.g. Costing Training Certificate.pdf"
        />
      </div>

      <div>
        <InputLabel label="Document Type" required />
        <ControlledSelectField
          name="documentType"
          options={PERSONNEL_DOCUMENT_TYPE_OPTIONS}
          placeholder="Select document type"
          className="bg-light"
        />
      </div>

      <div>
        <InputLabel label="Description" />
        <ControlledTextareaField
          name="description"
          placeholder="Optional note"
          className="h-20"
        />
      </div>

      <div>
        <InputLabel label="Image" />
        <DocumentImageField />
      </div>

      <div className="flex items-center justify-end gap-4 pt-2">
        <Button
          type="button"
          onClick={onCancel}
          disabled={isPending}
          className="cursor-pointer border bg-transparent text-secondary-foreground shadow-none hover:bg-transparent"
        >
          Cancel
        </Button>
        <SubmitButton label="Save" isLoading={isPending} />
      </div>
    </form>
  );
}
