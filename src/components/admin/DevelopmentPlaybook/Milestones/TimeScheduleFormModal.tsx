"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import TimeScheduleForm from "./Form/TimeScheduleForm";
import { TimeScheduleFormModalProps } from "./types";

export default function TimeScheduleFormModal({
  isOpen,
  isEdit = false,
  ...props
}: TimeScheduleFormModalProps) {
  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => !open && !props.isPending && props.onCancel()}
    >
      <DialogContent className="bg-white sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-primary">
            {isEdit ? "Update Time Schedule" : "New Time Schedule"}
          </DialogTitle>
        </DialogHeader>
        <TimeScheduleForm {...props} />
      </DialogContent>
    </Dialog>
  );
}
