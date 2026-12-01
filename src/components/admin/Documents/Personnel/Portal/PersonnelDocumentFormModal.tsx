"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import PersonnelDocumentForm from "./Form/PersonnelDocumentForm";
import { PersonnelDocumentFormModalProps } from "./types";

export default function PersonnelDocumentFormModal({
  isOpen,
  isEdit = false,
  ...props
}: PersonnelDocumentFormModalProps) {
  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => !open && !props.isPending && props.onCancel()}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto bg-white sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-primary">
            {isEdit ? "Update Document" : "Add Document"}
          </DialogTitle>
        </DialogHeader>
        <PersonnelDocumentForm {...props} />
      </DialogContent>
    </Dialog>
  );
}
