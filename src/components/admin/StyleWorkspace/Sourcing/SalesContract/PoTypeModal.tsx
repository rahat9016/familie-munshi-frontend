"use client";

import { Button } from "@/src/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import { cn } from "@/src/lib/utils";
import { PO_TYPES, PoType } from "@/src/types/styleWorkspace";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { PoTypeModalProps } from "./types";

/** Approved → Issued: pick the PO-Type; the contract PDF is made again with it. */
export default function PoTypeModal({ item, busy, onConfirm, onClose }: PoTypeModalProps) {
  const [poType, setPoType] = useState<PoType>(item?.poType ?? "Standard");

  return (
    <Dialog open={!!item} onOpenChange={(open) => !open && !busy && onClose()}>
      <DialogContent className="bg-white sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Issue again · PO-Type</DialogTitle>
          <DialogDescription>{item?.pdf.name} is approved. Pick the PO-Type to print in the new contract.</DialogDescription>
        </DialogHeader>
        <div role="radiogroup" aria-label="PO-Type" className="grid gap-1.5">
          {PO_TYPES.map((t) => (
            <label
              key={t}
              className={cn(
                "flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm",
                poType === t ? "border-primary bg-primary/5 font-medium text-primary" : "border-light-dark text-secondary"
              )}
            >
              <input type="radio" name="po-type" checked={poType === t} onChange={() => setPoType(t)} className="accent-primary" />
              {t}
            </label>
          ))}
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose} disabled={busy} className="cursor-pointer">
            Cancel
          </Button>
          <Button type="button" onClick={() => onConfirm(poType)} disabled={busy} className="cursor-pointer">
            {busy && <Loader2 className="size-4 animate-spin" />} Issue
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
