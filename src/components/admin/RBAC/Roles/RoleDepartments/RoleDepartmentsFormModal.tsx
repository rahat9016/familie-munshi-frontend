"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import RoleDepartmentsForm from "./Form/RoleDepartmentsForm";
import { RoleDepartmentsFormModalProps } from "./types";

export default function RoleDepartmentsFormModal({
  isOpen,
  roleName,
  ...props
}: RoleDepartmentsFormModalProps) {
  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => !open && !props.isPending && props.onCancel()}
    >
      <DialogContent className="bg-white sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-secondary text-xl font-semibold">
            Department access
          </DialogTitle>
          <DialogDescription>
            Role <span className="font-medium text-secondary">{roleName}</span>
          </DialogDescription>
        </DialogHeader>
        <RoleDepartmentsForm {...props} />
      </DialogContent>
    </Dialog>
  );
}
