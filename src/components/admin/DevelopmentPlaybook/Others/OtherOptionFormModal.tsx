"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import OtherOptionForm from "./Form/OtherOptionForm";
import { OtherOptionFormModalProps } from "./types";

export default function OtherOptionFormModal({
  isOpen,
  isEdit = false,
  ...props
}: OtherOptionFormModalProps) {
  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => !open && !props.isPending && props.onCancel()}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto bg-white sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-primary">
            {isEdit ? "Update Option" : "New Option"}
          </DialogTitle>
        </DialogHeader>
        <OtherOptionForm {...props} />
      </DialogContent>
    </Dialog>
  );
}
