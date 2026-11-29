"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import SizeForm from "./Form/SizeForm";
import { SizeFormModalProps } from "./types";

export default function SizeFormModal({
  isOpen,
  isEdit = false,
  ...props
}: SizeFormModalProps) {
  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => !open && !props.isPending && props.onCancel()}
    >
      <DialogContent className="bg-white sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-secondary">
            {isEdit ? "Update Size" : "Add New Size"}
          </DialogTitle>
        </DialogHeader>
        <SizeForm {...props} />
      </DialogContent>
    </Dialog>
  );
}
