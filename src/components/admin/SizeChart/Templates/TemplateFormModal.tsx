"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import TemplateForm from "./Form/TemplateForm";
import { TemplateFormModalProps } from "./types";

/** Pinned header/footer, scrolling body (single scrollbar). */
export default function TemplateFormModal({
  isOpen,
  isEdit = false,
  ...props
}: TemplateFormModalProps) {
  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => !open && !props.isPending && props.onCancel()}
    >
      <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden bg-white p-0 sm:max-w-2xl">
        <DialogHeader className="border-b border-light-dark px-6 py-4 text-left">
          <DialogTitle className="text-xl font-semibold text-secondary">
            {isEdit ? "Update Size Chart Template" : "New Size Chart Template"}
          </DialogTitle>
        </DialogHeader>
        <TemplateForm {...props} />
      </DialogContent>
    </Dialog>
  );
}
