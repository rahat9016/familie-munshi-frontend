"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import ReturnedItems from "./ReturnedItems";
import { ReturnedItemsModalProps } from "./types";

/** RETURN once every item is returned: what was sent back, with the reasons. */
export default function ReturnedItemsModal({ isOpen, onClose, ...props }: ReturnedItemsModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto border-2 border-amber-400 bg-white sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">Returned Items</DialogTitle>
        </DialogHeader>
        <ReturnedItems {...props} />
      </DialogContent>
    </Dialog>
  );
}
