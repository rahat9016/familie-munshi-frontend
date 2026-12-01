"use client";

import ControlledInputField from "@/src/components/shared/FromController/ControlledInputField";
import InputLabel from "@/src/components/shared/InputLabel";
import { Button } from "@/src/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import { useFormContext } from "react-hook-form";
import { StyleReviewFormType } from "../Schema";
import { StyleReviewFormModalProps } from "../types";

/** "New Style Review" — creates a comment data sheet on the sample. */
export default function StyleReviewFormModal({ sample, onSubmit, onCancel }: StyleReviewFormModalProps) {
  const methods = useFormContext<StyleReviewFormType>();
  const submit = (mode: "save" | "new" | "go") => methods.handleSubmit((d) => onSubmit(d, mode));

  return (
    <Dialog open={!!sample} onOpenChange={(o) => !o && onCancel()}>
      <DialogContent className="bg-white sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-secondary">New Style Review</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit("save")} className="space-y-4">
          <p className="truncate text-xs text-secondary-gary">{sample?.name}</p>
          <div>
            <InputLabel label="Name" required className="text-sm" />
            <ControlledInputField name="name" className="bg-light" placeholder="e.g. Salesman Sample Comment" />
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="outline" onClick={submit("go")}>
              Save &amp; Go
            </Button>
            <Button type="button" variant="outline" onClick={submit("new")}>
              Save &amp; New
            </Button>
            <Button type="submit" className="bg-primary text-white hover:bg-primary/90">
              Save
            </Button>
            <Button type="button" variant="ghost" onClick={onCancel}>
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
