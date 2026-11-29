"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import PomForm from "./Form/PomForm";
import { PomFormModalProps } from "./types";

export default function PomFormModal({
  isOpen,
  isEdit = false,
  ...props
}: PomFormModalProps) {
  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => !open && !props.isPending && props.onCancel()}
    >
      <DialogContent className="bg-white sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-secondary">
            {isEdit ? "Update POM" : "Add New POM"}
          </DialogTitle>
        </DialogHeader>
        <PomForm {...props} />
      </DialogContent>
    </Dialog>
  );
}
