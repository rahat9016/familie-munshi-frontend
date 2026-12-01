"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import SampleForm from "./Form/SampleForm";
import { SampleFormModalProps } from "./types";

export default function SampleFormModal({ isOpen, ...props }: SampleFormModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(o) => !o && !props.isPending && props.onCancel()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto bg-white sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-secondary">
            {props.isEdit ? "Update Sample" : "New Sample"}
          </DialogTitle>
        </DialogHeader>
        <SampleForm {...props} />
      </DialogContent>
    </Dialog>
  );
}
