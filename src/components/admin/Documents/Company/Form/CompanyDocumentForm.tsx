"use client";

import ControlledInputField from "@/src/components/shared/FromController/ControlledInputField";
import ControlledSelectField from "@/src/components/shared/FromController/ControlledSelectField";
import ControlledTextareaField from "@/src/components/shared/FromController/ControlledTextareaField";
import InputLabel from "@/src/components/shared/InputLabel";
import SubmitButton from "@/src/components/shared/SubmitButton";
import { Button } from "@/src/components/ui/button";
import { useFormContext } from "react-hook-form";
import DocumentFileField from "../../shared/DocumentFileField";
import DocumentImageField from "../../shared/DocumentImageField";
import { CompanyDocumentFormType } from "../Schema";
import { CompanyDocumentFormProps } from "../types";
import { COMPANY_DOCUMENT_TYPE_OPTIONS } from "../utils/companyDocumentFormData";

export default function CompanyDocumentForm({
  onSubmit,
  onCancel,
  isPending = false,
  currentFileName,
}: CompanyDocumentFormProps) {
  const methods = useFormContext<CompanyDocumentFormType>();

  return (
    <form onSubmit={methods.handleSubmit(onSubmit)} className="mt-2 w-full space-y-4">
      <div>
        <InputLabel label="File" required />
        <DocumentFileField currentFileName={currentFileName} />
      </div>

      <div>
        <InputLabel label="Document" required />
        <ControlledInputField
          name="name"
          className="bg-light"
          placeholder="e.g. Costing Manual Supplier.pdf"
        />
      </div>

      <div>
        <InputLabel label="Document Type" required />
        <ControlledSelectField
          name="documentType"
          options={COMPANY_DOCUMENT_TYPE_OPTIONS}
          placeholder="Select document type"
          className="bg-light"
        />
      </div>

      <div>
        <InputLabel label="Revision Description" />
        <ControlledTextareaField
          name="description"
          placeholder="e.g. 04 PDF, 08 VIDEO"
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
