"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import SkuForm from "./Form/SkuForm";
import { SkuFormModalProps } from "./types";

export default function SkuFormModal({ isOpen, ...props }: SkuFormModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(o) => !o && props.onCancel()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto bg-white sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-secondary">Update Style SKU</DialogTitle>
        </DialogHeader>
        <SkuForm {...props} />
      </DialogContent>
    </Dialog>
  );
}
