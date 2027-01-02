"use client";

import { Button } from "@/src/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import { Printer } from "lucide-react";
import { PackageAddressModalProps } from "./types";
import { customerAddress } from "./utils/portfolioData";

const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** PACKAGE → Print: the customer's address label. */
export default function PackageAddressModal({ order, onPrinted, onClose }: PackageAddressModalProps) {
  const lines = order ? customerAddress(order) : [];

  const print = () => {
    if (!order) return;
    const w = window.open("", "_blank", "width=480,height=600");
    if (!w) return;
    w.document.write(
      `<html><head><title>${escapeHtml(order.orderNumber)}</title></head><body style="font-family:sans-serif;padding:24px">` +
        `<h2 style="margin:0 0 12px">${escapeHtml(order.orderNumber)}</h2>` +
        lines.map((l) => `<div style="font-size:18px;line-height:1.5">${escapeHtml(l)}</div>`).join("") +
        `</body></html>`
    );
    w.document.close();
    w.focus();
    w.print();
    w.close();
    onPrinted(order);
  };

  return (
    <Dialog open={!!order} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="bg-white sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-secondary">Address · {order?.orderNumber}</DialogTitle>
        </DialogHeader>
        <address data-testid="package-address" className="rounded-md border-2 border-amber-400 p-4 text-base not-italic leading-relaxed text-secondary-dark">
          {lines.map((l) => (
            <div key={l}>{l}</div>
          ))}
        </address>
        <div className="flex justify-end">
          <Button type="button" onClick={print} className="cursor-pointer">
            <Printer className="size-4" /> Print
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
