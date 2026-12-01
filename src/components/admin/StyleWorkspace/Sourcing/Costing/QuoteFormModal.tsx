"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import QuoteForm from "./Form/QuoteForm";
import { QuoteFormModalProps } from "./types";

export default function QuoteFormModal({ isOpen, isEdit, ...props }: QuoteFormModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(o) => !o && props.onCancel()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto bg-white sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-secondary">
            {isEdit ? "Update Supplier Quote" : "New Supplier Quote"}
          </DialogTitle>
        </DialogHeader>
        <QuoteForm {...props} />
      </DialogContent>
    </Dialog>
  );
}
