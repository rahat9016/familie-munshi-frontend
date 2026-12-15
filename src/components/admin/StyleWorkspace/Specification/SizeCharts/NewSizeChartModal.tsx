"use client";

import { Button } from "@/src/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import InputLabel from "@/src/components/shared/InputLabel";
import { Input } from "@/src/components/ui/input";
import { NewSizeChartModalProps } from "./types";

/** "+": an empty size chart. The article number is filled in, nothing to type. */
export default function NewSizeChartModal({ isOpen, articleId, nextNumber, onSave, onClose }: NewSizeChartModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="bg-white sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold text-secondary">New Size Chart</DialogTitle>
        </DialogHeader>
        <div>
          <InputLabel label="Size Chart" required className="text-sm" />
          <Input value={articleId} readOnly aria-label="Size Chart" className="h-11 bg-light text-secondary-gary" />
          <p className="mt-1 text-xs text-secondary-gary">
            It will be saved as <b>{nextNumber}</b>.
          </p>
        </div>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="button" onClick={onSave} className="bg-primary text-white hover:bg-primary/90">
            Save
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
