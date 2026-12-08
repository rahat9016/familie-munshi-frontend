"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import FactoryForm from "./Form/FactoryForm";
import { FactoryFormModalProps } from "./types";

export default function FactoryFormModal({ isOpen, ...props }: FactoryFormModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(o) => !o && props.onCancel()}>
      <DialogContent className={props.isEdit ? "max-h-[92vh] overflow-y-auto bg-white sm:max-w-2xl" : "bg-white sm:max-w-md"}>
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-secondary">{props.isEdit ? "Edit Factory" : "Create Factory"}</DialogTitle>
        </DialogHeader>
        <FactoryForm {...props} />
      </DialogContent>
    </Dialog>
  );
}
