"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import SizeRangeForm from "./Form/SizeRangeForm";
import { SizeRangeFormModalProps } from "./types";

export default function SizeRangeFormModal({
  isOpen,
  isEdit = false,
  ...props
}: SizeRangeFormModalProps) {
  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => !open && !props.isPending && props.onCancel()}
    >
      <DialogContent className="bg-white sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-secondary">
            {isEdit ? "Update Size Range" : "Add New Size Range"}
          </DialogTitle>
        </DialogHeader>
        <SizeRangeForm {...props} />
      </DialogContent>
    </Dialog>
  );
}
