"use client";

import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/src/components/ui/dropdown-menu";
import { newLocalId } from "@/src/utils/createLocalStore";
import { ChevronDown, Copy, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { PropertySectionProps } from "../types";
import { newImageSet } from "../utils/styleProperties";
import ImageSetCard from "./ImageSetCard";

/** Image boxes of the style, usually one per colorway; "+" adds another one. */
export default function ImageSets({ p, locked, change, colorways }: Omit<PropertySectionProps, "articleId"> & { colorways: string[] }) {
  const [removing, setRemoving] = useState(false);
  const last = p.imageSets[p.imageSets.length - 1];

  return (
    <div className="space-y-5">
      {p.imageSets.map((set) => (
        <ImageSetCard
          key={set.id}
          set={set}
          colorways={colorways}
          locked={locked}
          onChange={(update) => change((c) => ({ imageSets: c.imageSets.map((s) => (s.id === set.id ? update(s) : s)) }))}
        />
      ))}

      <div className="flex justify-end">
        <div className="flex h-9 overflow-hidden rounded border-2 border-amber-400 bg-white">
          <button
            type="button"
            title="Add an image box"
            aria-label="Add an image box"
            disabled={locked}
            onClick={() => change((c) => ({ imageSets: [...c.imageSets, newImageSet()] }))}
            className="flex w-9 items-center justify-center hover:bg-light disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus className="size-4" />
          </button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button type="button" aria-label="More image box options" disabled={locked} className="flex w-7 items-center justify-center border-l border-light-dark hover:bg-light disabled:cursor-not-allowed disabled:opacity-40">
                <ChevronDown className="size-3.5" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-white">
              <DropdownMenuItem
                disabled={!last}
                onSelect={() =>
                  change((c) => {
                    const source = c.imageSets[c.imageSets.length - 1];
                    return { imageSets: [...c.imageSets, { ...source, id: newLocalId("set"), colorway: "" }] };
                  })
                }
              >
                <Copy className="size-4" /> Copy the last image box
              </DropdownMenuItem>
              <DropdownMenuItem disabled={p.imageSets.length < 2} onSelect={() => setRemoving(true)} className="text-rose-600">
                <Trash2 className="size-4" /> Remove the last image box
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <DeleteConfirmDialog
        isOpen={removing}
        onClose={() => setRemoving(false)}
        onConfirm={() => {
          change((c) => ({ imageSets: c.imageSets.slice(0, -1) }));
          setRemoving(false);
        }}
        title="Remove the last image box?"
        description={`Its ${last?.media.length ?? 0} picture(s), discount and colorway are removed as well.`}
      />
    </div>
  );
}
