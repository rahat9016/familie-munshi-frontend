"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import StyleDocumentForm from "./Form/StyleDocumentForm";
import { StyleDocumentFormModalProps } from "./types";

export default function StyleDocumentFormModal({
  isOpen,
  ...props
}: StyleDocumentFormModalProps) {
  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => !open && !props.isPending && props.onCancel()}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto bg-white sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-primary">
            Update Document
          </DialogTitle>
        </DialogHeader>
        <StyleDocumentForm {...props} />
      </DialogContent>
    </Dialog>
  );
}
