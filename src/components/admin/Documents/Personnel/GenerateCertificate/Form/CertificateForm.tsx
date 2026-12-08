"use client";

import ControlledInputField from "@/src/components/shared/FromController/ControlledInputField";
import ControlledSelectField from "@/src/components/shared/FromController/ControlledSelectField";
import ControlledTextareaField from "@/src/components/shared/FromController/ControlledTextareaField";
import InputLabel from "@/src/components/shared/InputLabel";
import { Button } from "@/src/components/ui/button";
import { Award, Loader2 } from "lucide-react";
import { useFormContext } from "react-hook-form";
import { CertificateFormType } from "../Schema";
import { CertificateFormProps } from "../types";
import { CERTIFICATE_TYPE_OPTIONS } from "../utils/certificateFormData";
import CertificateSignatureField from "./CertificateSignatureField";

const LABEL = "text-sm";

export default function CertificateForm({
  onSubmit,
  onReset,
  isPending = false,
}: CertificateFormProps) {
  const methods = useFormContext<CertificateFormType>();

  return (
    <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <InputLabel label="Person's Name" required className={LABEL} />
        <ControlledInputField name="personName" className="bg-light" placeholder="Full name" />
      </div>

      <div>
        <InputLabel label="Certificate Type" required className={LABEL} />
        <ControlledSelectField
          name="certificateType"
          options={CERTIFICATE_TYPE_OPTIONS}
          placeholder="Select type"
          className="bg-light"
        />
      </div>

      <div>
        <InputLabel label="Training / Course" required className={LABEL} />
        <ControlledInputField
          name="title"
          className="bg-light"
          placeholder="e.g. Costing Manual for Suppliers"
        />
      </div>

      <div>
        <InputLabel label="Description" className={LABEL} />
        <ControlledTextareaField
          name="description"
          placeholder="Optional line under the title (max 240 characters)"
          className="h-20"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <InputLabel label="Issue Date" required className={LABEL} />
          <ControlledInputField name="issueDate" type="date" className="bg-light" />
        </div>
        <div>
          <InputLabel label="Organization" required className={LABEL} />
          <ControlledInputField name="organization" className="bg-light" />
        </div>
        <div>
          <InputLabel label="Signed By" required className={LABEL} />
          <ControlledInputField name="issuedBy" className="bg-light" placeholder="Signatory name" />
        </div>
        <div>
          <InputLabel label="Designation" className={LABEL} />
          <ControlledInputField
            name="designation"
            className="bg-light"
            placeholder="e.g. Head of Product Development"
          />
        </div>
      </div>

      <div>
        <InputLabel label="Signature Image" className={LABEL} />
        <CertificateSignatureField />
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        <Button
          type="button"
          onClick={onReset}
          disabled={isPending}
          className="cursor-pointer border bg-transparent text-secondary-foreground shadow-none hover:bg-transparent"
        >
          Clear
        </Button>
        <Button
          type="submit"
          disabled={isPending}
          className="h-11 gap-2 bg-primary text-white hover:bg-primary/90"
        >
          {isPending ? <Loader2 className="size-4 animate-spin" /> : <Award className="size-4" />}
          Generate &amp; Save
        </Button>
      </div>
    </form>
  );
}
