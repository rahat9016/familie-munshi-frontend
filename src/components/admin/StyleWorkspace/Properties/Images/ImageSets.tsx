"use client";

import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/src/components/ui/dropdown-menu";
import { cn } from "@/src/lib/utils";
import { IStyleImageSet } from "@/src/types/styleProperties";
import { newLocalId } from "@/src/utils/createLocalStore";
import { ChevronDown, Copy, Plus, Trash2 } from "lucide-react";
import { DragEvent, useState } from "react";
import { ImageSetsProps } from "../types";
import { IMAGE_SET_DRAG_TYPE, moveImageSet } from "../utils/imageSets";
import { newImageSet } from "../utils/styleProperties";
import ImageSetCard from "./ImageSetCard";

const isSetDrag = (e: DragEvent) => e.dataTransfer.types.includes(IMAGE_SET_DRAG_TYPE);

/**
 * Image boxes of the style, usually one per colorway. The first one sits
 * beside the property sheet (`aside`); the next ones fill a two-column grid
 * below it (2nd left, 3rd right, 4th under the 2nd …). Their order — typed
 * number or drag handle — is the order of the colors on the website.
 */
export default function ImageSets({ p, locked, change, colorways, aside }: ImageSetsProps) {
  const [removing, setRemoving] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [over, setOver] = useState<string>();
  const sets = p.imageSets;
  const last = sets[sets.length - 1];

  const moveTo = (id: string, index: number) => change((c) => ({ imageSets: moveImageSet(c.imageSets, id, index) }));

  const addControl = (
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
            <DropdownMenuItem disabled={sets.length < 2} onSelect={() => setRemoving(true)} className="text-rose-600">
              <Trash2 className="size-4" /> Remove the last image box
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );

  const box = (set: IStyleImageSet, index: number) => (
    // The whole box takes a dragged image box; files are handled inside it.
    <div
      key={set.id}
      onDragOver={(e) => {
        if (!isSetDrag(e) || locked) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        setOver(set.id);
      }}
      onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setOver((o) => (o === set.id ? undefined : o))}
      onDrop={(e) => {
        if (!isSetDrag(e)) return;
        e.preventDefault();
        const id = e.dataTransfer.getData(IMAGE_SET_DRAG_TYPE);
        setOver(undefined);
        setDragging(false);
        if (id && id !== set.id) moveTo(id, index);
      }}
      className={cn("space-y-2 rounded-xl transition-shadow", dragging && over === set.id && "ring-2 ring-amber-400 ring-offset-4")}
    >
      <ImageSetCard
        set={set}
        colorways={colorways}
        locked={locked}
        position={index + 1}
        count={sets.length}
        onPosition={(position) => moveTo(set.id, position - 1)}
        onDragHandle={(on) => {
          setDragging(on);
          if (!on) setOver(undefined);
        }}
        onChange={(update) => change((c) => ({ imageSets: c.imageSets.map((s) => (s.id === set.id ? update(s) : s)) }))}
      />
      {/* "+" sits under the last image box: the new one comes next to / below it. */}
      {set === last && addControl}
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        {sets[0] ? box(sets[0], 0) : addControl}
        {aside}
      </div>

      {sets.length > 1 && <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-2">{sets.slice(1).map((set, i) => box(set, i + 1))}</div>}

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
