"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import MaterialSizeForm from "./Form/MaterialSizeForm";
import { MaterialSizeFormModalProps } from "./types";

export default function MaterialSizeFormModal({
  isOpen,
  isEdit = false,
  ...props
}: MaterialSizeFormModalProps) {
  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => !open && !props.isPending && props.onCancel()}
    >
      <DialogContent className="bg-white sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-secondary">
            {isEdit ? "Update Size" : "New Size"}
          </DialogTitle>
        </DialogHeader>
        <MaterialSizeForm {...props} />
      </DialogContent>
    </Dialog>
  );
}
