"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import RenameDocumentForm from "./Form/RenameDocumentForm";
import { RenameDocumentModalProps } from "./types";

export default function RenameDocumentModal({ isOpen, ...props }: RenameDocumentModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && props.onCancel()}>
      <DialogContent className="bg-white sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-primary">Rename Document</DialogTitle>
        </DialogHeader>
        <RenameDocumentForm {...props} />
      </DialogContent>
    </Dialog>
  );
}
