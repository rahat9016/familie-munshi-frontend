"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import BoxForm from "./Form/BoxForm";
import { BoxFormModalProps } from "./types";

/** Create / update dialog. Must render inside the container's FormProvider. */
export default function BoxFormModal({ isOpen, onCancel, isEditMode = false, isPending = false, ...formProps }: BoxFormModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && !isPending && onCancel()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto bg-white sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-secondary">{isEditMode ? "Update" : "Create"} Box</DialogTitle>
        </DialogHeader>
        <BoxForm {...formProps} onCancel={onCancel} isEditMode={isEditMode} isPending={isPending} />
      </DialogContent>
    </Dialog>
  );
}
