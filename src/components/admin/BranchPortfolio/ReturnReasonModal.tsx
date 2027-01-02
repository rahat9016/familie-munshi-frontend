"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import { ReturnReasonModalProps } from "./types";
import { returnLabel, twoDigits } from "./utils/portfolioData";

/** RETURN / COST / Stow / PAY BACK → an order: the items sent back, then the reasons the customer wrote. */
export default function ReturnReasonModal({ target, onClose }: ReturnReasonModalProps) {
  const ret = target?.ret;
  const order = target?.order;
  return (
    <Dialog open={!!ret} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="border-2 border-amber-400 bg-white sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-secondary">Reasons · {target && returnLabel(target)}</DialogTitle>
        </DialogHeader>
        {ret && order && (
          <div data-testid="return-reasons" className="space-y-3 text-sm">
            {ret.items.length > 0 && (
              <table data-testid="return-items" className="w-full overflow-hidden rounded-md border border-amber-300 text-left">
                <thead className="bg-[#FBE3D6] text-xs font-bold uppercase text-secondary-dark">
                  <tr>
                    <th className="px-3 py-1.5">Style</th>
                    <th className="px-3 py-1.5">Colorway</th>
                    <th className="px-3 py-1.5">Size</th>
                    <th className="px-3 py-1.5 text-right">Qty</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-200 font-semibold text-secondary-dark">
                  {ret.items.map(({ lineIndex, qty }) => {
                    const line = order.lines[lineIndex];
                    return (
                      <tr key={lineIndex} data-testid="return-item">
                        <td className="px-3 py-1.5">{line?.articleId || order.items[lineIndex]?.name || "—"}</td>
                        <td className="px-3 py-1.5">{line?.colorway || "—"}</td>
                        <td className="px-3 py-1.5">{line?.size || "—"}</td>
                        <td className="px-3 py-1.5 text-right">{twoDigits(qty)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
            {ret.rentADressBack && <p className="inline-block rounded bg-cyan-100 px-2 py-1 font-medium text-cyan-800">Rent-a-Dress Back</p>}
            <p className="whitespace-pre-wrap rounded-md border border-amber-300 p-3 text-secondary-dark">{ret.reasons}</p>
            <p className="font-semibold">Quantity {twoDigits(ret.qty)}</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
