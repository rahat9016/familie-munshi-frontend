"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import ColoredMaterialForm from "./Form/ColoredMaterialForm";
import { ColoredMaterialFormModalProps } from "./types";

export default function ColoredMaterialFormModal({
  isOpen,
  isEdit = false,
  ...props
}: ColoredMaterialFormModalProps) {
  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => !open && !props.isPending && props.onCancel()}
    >
      <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden bg-white p-0 sm:max-w-2xl">
        <DialogHeader className="border-b border-light-dark px-6 py-4">
          <DialogTitle className="text-xl font-semibold text-secondary">
            {isEdit ? "Update Colored Material" : "New Colored Material"}
          </DialogTitle>
        </DialogHeader>
        <ColoredMaterialForm {...props} />
      </DialogContent>
    </Dialog>
  );
}
