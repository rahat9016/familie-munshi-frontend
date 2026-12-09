"use client";

import DocumentFileField from "@/src/components/admin/Documents/shared/DocumentFileField";
import DocumentImageField from "@/src/components/admin/Documents/shared/DocumentImageField";
import ControlledInputField from "@/src/components/shared/FromController/ControlledInputField";
import ControlledSelectField from "@/src/components/shared/FromController/ControlledSelectField";
import ControlledTextareaField from "@/src/components/shared/FromController/ControlledTextareaField";
import InputLabel from "@/src/components/shared/InputLabel";
import SubmitButton from "@/src/components/shared/SubmitButton";
import { Button } from "@/src/components/ui/button";
import { STYLE_DOCUMENT_TYPES } from "@/src/types/styleWorkspace";
import { useFormContext } from "react-hook-form";
import { toOptions } from "../../utils/workspaceUtils";
import { StyleDocumentFormType } from "../Schema";
import { StyleDocumentFormProps } from "../types";

export default function StyleDocumentForm({
  onSubmit,
  onCancel,
  isPending = false,
  currentFileName,
}: StyleDocumentFormProps) {
  const methods = useFormContext<StyleDocumentFormType>();

  return (
    <form
      onSubmit={methods.handleSubmit(onSubmit)}
      className="mt-2 w-full space-y-4"
    >
      <div>
        <InputLabel label="File" required />
        <DocumentFileField currentFileName={currentFileName} />
        <p className="mt-1 text-xs text-secondary-gary">
          Replacing the file saves it as a new revision.
        </p>
      </div>
      <div>
        <InputLabel label="Image" />
        <DocumentImageField />
      </div>
      <div>
        <InputLabel label="Document" required />
        <ControlledInputField name="name" className="bg-light" />
      </div>
      <div>
        <InputLabel label="Document Type" required />
        <ControlledSelectField
          name="documentType"
          options={toOptions(STYLE_DOCUMENT_TYPES)}
          className="bg-light"
        />
      </div>
      <div>
        <InputLabel label="Revision Description" />
        <ControlledTextareaField name="revisionDescription" className="h-24" />
      </div>
      <div className="flex items-center justify-end gap-4 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isPending}
        >
          Cancel
        </Button>
        <SubmitButton label="Save" isLoading={isPending} />
      </div>
    </form>
  );
}
