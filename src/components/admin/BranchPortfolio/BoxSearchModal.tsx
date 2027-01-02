"use client";

import { boxPieces } from "@/src/components/admin/BranchBoxes/hooks/useBoxStore";
import { Button } from "@/src/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import { cn } from "@/src/lib/utils";
import { IBranchBox } from "@/src/types/branchBox";
import { useState } from "react";
import { BoxSearchModalProps } from "./types";

/** Line ⋮ → Search Box: the line's Boxes; pick one for Put in, Customer return, Take out or View. */
export default function BoxSearchModal({ line, boxes, onAction, onClose }: BoxSearchModalProps) {
  const [search, setSearch] = useState("");
  const [picked, setPicked] = useState<IBranchBox>();
  const shown = boxes.filter((b) => b.code.toLowerCase().includes(search.trim().toLowerCase()));

  const close = () => {
    setSearch("");
    setPicked(undefined);
    onClose();
  };

  return (
    <Dialog open={!!line} onOpenChange={(open) => !open && close()}>
      <DialogContent className="bg-white sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-secondary">Search Box · Line {line?.name}</DialogTitle>
        </DialogHeader>
        <input
          autoFocus
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Box name, e.g. BD01ARa001"
          aria-label="Search box"
          className="h-10 rounded-md border border-light-dark px-3 text-sm outline-none focus:border-primary"
        />
        <ul className="max-h-72 divide-y divide-light-dark overflow-y-auto rounded-md border border-light-dark">
          {shown.length === 0 && <li className="p-3 text-center text-xs text-secondary-gary">{boxes.length ? "No box matches" : "This line has no Boxes yet — use + next to d."}</li>}
          {shown.map((b) => (
            <li key={b.id}>
              <button
                type="button"
                onClick={() => setPicked(picked?.id === b.id ? undefined : b)}
                className={cn("flex w-full cursor-pointer items-center justify-between px-3 py-2 text-left text-sm hover:bg-light", picked?.id === b.id && "bg-amber-50")}
              >
                <span className="font-semibold text-secondary-dark">{b.code}</span>
                <span className="text-xs text-secondary-gary">{boxPieces(b)} pcs</span>
              </button>
              {picked?.id === b.id && (
                <div className="flex flex-wrap gap-2 px-3 pb-2">
                  {(
                    [
                      ["PUT_IN", "Put in"],
                      ["RETURN", "Customer return"],
                      ["TAKE_OUT", "Take out"],
                      ["VIEW", "View"],
                    ] as const
                  ).map(([action, label]) => (
                    <Button
                      key={action}
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={action === "TAKE_OUT" && !boxPieces(b)}
                      onClick={() => {
                        onAction(b, action);
                        close();
                      }}
                      className="cursor-pointer"
                    >
                      {label}
                    </Button>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
