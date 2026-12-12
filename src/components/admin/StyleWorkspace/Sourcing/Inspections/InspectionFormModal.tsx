"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import InspectionForm from "./Form/InspectionForm";
import { InspectionFormModalProps } from "./types";

export default function InspectionFormModal({ isOpen, ...props }: InspectionFormModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(o) => !o && props.onCancel()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto bg-white sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-secondary">
            {props.isEdit ? "Update Inspection" : "New Inspection"}
          </DialogTitle>
        </DialogHeader>
        <InspectionForm {...props} />
      </DialogContent>
    </Dialog>
  );
}
