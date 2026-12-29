"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import SupplierRequestForm from "./Form/SupplierRequestForm";
import { SupplierRequestModalProps } from "./types";

export default function SupplierRequestModal({ isOpen, ...props }: SupplierRequestModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(o) => !o && props.onCancel()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto bg-white sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-secondary">New Supplier Request</DialogTitle>
        </DialogHeader>
        <SupplierRequestForm {...props} />
      </DialogContent>
    </Dialog>
  );
}
