"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import CareInfoForm from "./Form/CareInfoForm";
import { CareInfoFormModalProps } from "./types";

export default function CareInfoFormModal({ isOpen, isEdit, ...props }: CareInfoFormModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(o) => !o && props.onCancel()}>
      <DialogContent className="bg-white sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-secondary">{isEdit ? "Update Care Info" : "New Care Info"}</DialogTitle>
        </DialogHeader>
        <CareInfoForm {...props} />
      </DialogContent>
    </Dialog>
  );
}
