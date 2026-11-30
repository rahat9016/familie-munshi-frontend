"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { cn } from "@/src/lib/utils";
import ColorwayForm from "./Form/ColorwayForm";
import { ColorwayFormModalProps } from "./types";

/** Create / update dialog. Must render inside the container's FormProvider. */
export default function ColorwayFormModal({
  isOpen,
  onCancel,
  isEditMode = false,
  isPending = false,
  ...formProps
}: ColorwayFormModalProps) {
  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => !open && !isPending && onCancel()}
    >
      <DialogContent
        className={cn(
          "bg-white max-h-[90vh] overflow-y-auto",
          isEditMode ? "sm:max-w-4xl" : "sm:max-w-lg"
        )}
      >
        <DialogHeader>
          <DialogTitle className="text-secondary text-xl font-semibold">
            {isEditMode ? "Update" : "Create"} Colorway
          </DialogTitle>
        </DialogHeader>
        <ColorwayForm
          {...formProps}
          onCancel={onCancel}
          isEditMode={isEditMode}
          isPending={isPending}
        />
      </DialogContent>
    </Dialog>
  );
}
