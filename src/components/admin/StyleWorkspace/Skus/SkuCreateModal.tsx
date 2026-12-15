"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import SkuCreateForm from "./Form/SkuCreateForm";
import { SkuCreateModalProps } from "./types";

export default function SkuCreateModal({ isOpen, ...props }: SkuCreateModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(o) => !o && props.onCancel()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto bg-white sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-secondary">New Style SKU</DialogTitle>
        </DialogHeader>
        <SkuCreateForm {...props} />
      </DialogContent>
    </Dialog>
  );
}
