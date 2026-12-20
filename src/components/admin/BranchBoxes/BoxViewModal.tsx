"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import { cn } from "@/src/lib/utils";
import { STOCK_MOVE_LABEL } from "@/src/types/branchBox";
import { boxPieces, useBoxMoves } from "./hooks/useBoxStore";
import { BoxViewModalProps } from "./types";
import { shortDateTime } from "./utils/boxFormData";

/** What lies in a Box, and every piece that went in or out. */
export default function BoxViewModal({ box, onClose }: BoxViewModalProps) {
  const moves = useBoxMoves(box?.id);

  return (
    <Dialog open={!!box} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto bg-white sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-secondary">
            {box?.code} {box?.name && <span className="font-normal text-secondary-gary">· {box.name}</span>}
          </DialogTitle>
        </DialogHeader>
        {box && (
          <div className="space-y-5 text-sm">
            {box.note && <p className="text-secondary-gary">{box.note}</p>}

            <section>
              <h3 className="mb-2 font-semibold text-secondary">In the box · {boxPieces(box)} piece(s)</h3>
              {box.items.length ? (
                <table className="w-full border-collapse text-xs">
                  <thead>
                    <tr className="bg-light text-left text-secondary">
                      <th className="border border-light-dark px-2 py-1.5">Style</th>
                      <th className="border border-light-dark px-2 py-1.5">Colorway</th>
                      <th className="border border-light-dark px-2 py-1.5">Size</th>
                      <th className="border border-light-dark px-2 py-1.5 text-right">Pieces</th>
                    </tr>
                  </thead>
                  <tbody>
                    {box.items.map((i) => (
                      <tr key={`${i.articleId}|${i.colorway}|${i.size}`}>
                        <td className="border border-light-dark px-2 py-1.5">{i.articleId}</td>
                        <td className="border border-light-dark px-2 py-1.5">{i.colorway}</td>
                        <td className="border border-light-dark px-2 py-1.5">{i.size}</td>
                        <td className="border border-light-dark px-2 py-1.5 text-right font-semibold">{i.qty}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="text-secondary-gary">Empty.</p>
              )}
            </section>

            <section>
              <h3 className="mb-2 font-semibold text-secondary">History</h3>
              {moves.length ? (
                <ul className="divide-y divide-light-dark rounded-md border border-light-dark">
                  {[...moves].reverse().map((m) => (
                    <li key={m.id} className="flex flex-wrap items-center gap-x-3 gap-y-0.5 px-3 py-1.5 text-xs">
                      <span className={cn("w-10 text-right font-semibold", m.qty > 0 ? "text-emerald-700" : "text-rose-600")}>
                        {m.qty > 0 ? `+${m.qty}` : m.qty}
                      </span>
                      <span className="text-secondary">
                        {m.articleId} · {m.colorway} / {m.size}
                      </span>
                      <span className="text-secondary-gary">{STOCK_MOVE_LABEL[m.reason]}</span>
                      {m.reference && <span className="text-secondary-gary">· {m.reference}</span>}
                      <span className="ml-auto text-secondary-gary">
                        {shortDateTime(m.at)} · {m.by}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-secondary-gary">Nothing moved yet.</p>
              )}
            </section>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
