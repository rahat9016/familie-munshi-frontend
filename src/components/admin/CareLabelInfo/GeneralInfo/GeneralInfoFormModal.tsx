"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import GeneralInfoForm from "./Form/GeneralInfoForm";
import { GeneralInfoFormModalProps } from "./types";

export default function GeneralInfoFormModal({ isOpen, ...props }: GeneralInfoFormModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(o) => !o && props.onCancel()}>
      <DialogContent className="bg-white sm:max-w-md">
        <DialogHeader>
          <DialogTitle>New General Info</DialogTitle>
        </DialogHeader>
        <GeneralInfoForm {...props} />
      </DialogContent>
    </Dialog>
  );
}
