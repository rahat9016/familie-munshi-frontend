"use client";

import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/src/components/ui/dropdown-menu";
import { cn } from "@/src/lib/utils";
import { IMAGE_LABELS } from "@/src/types/styleWorkspace";
import { ArrowLeft, ArrowRight, Camera, Check, ChevronDown, Image as ImageIcon, LucideIcon, Plus, RefreshCw, Tag, X } from "lucide-react";

const BUTTON =
  "relative flex h-10 items-center justify-center rounded-lg border border-light-dark bg-light text-secondary transition-colors hover:border-primary/40 hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-light-dark disabled:hover:bg-light";

function IconButton({ label, onClick, disabled, icon: Icon = ImageIcon, badge: Badge, tone }: { label: string; onClick: () => void; disabled: boolean; icon?: LucideIcon; badge?: LucideIcon; tone?: string }) {
  return (
    <button type="button" title={label} aria-label={label} disabled={disabled} onClick={onClick} className={cn(BUTTON, "w-10")}>
      <Icon className="size-5" />
      {Badge && (
        <span className={cn("absolute right-1 top-1 flex size-3.5 items-center justify-center rounded-full text-white", tone)}>
          <Badge className="size-2.5" strokeWidth={3.5} />
        </span>
      )}
    </button>
  );
}

interface ImageToolbarProps {
  locked: boolean;
  /** Number of picked pictures. */
  picked: number;
  isDefault: boolean;
  canMoveLeft: boolean;
  canMoveRight: boolean;
  label: string;
  onAdd: () => void;
  onDefault: () => void;
  onMove: (step: 1 | -1) => void;
  onDelete: () => void;
  onLabel: (label: string) => void;
  onRefresh: () => void;
}

export default function ImageToolbar({ locked, picked, isDefault, canMoveLeft, canMoveRight, label, onAdd, onDefault, onMove, onDelete, onLabel, onRefresh }: ImageToolbarProps) {
  const none = locked || picked === 0;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <IconButton label="Add pictures or videos" icon={Camera} badge={Plus} tone="bg-secondary" disabled={locked} onClick={onAdd} />
      <IconButton label="Set the selected image as the default" badge={Check} tone="bg-emerald-600" disabled={none || picked > 1 || isDefault} onClick={onDefault} />
      <IconButton label="Move the selected images to the left" badge={ArrowLeft} tone="bg-sky-600" disabled={none || !canMoveLeft} onClick={() => onMove(-1)} />
      <IconButton label="Move the selected images to the right" badge={ArrowRight} tone="bg-sky-600" disabled={none || !canMoveRight} onClick={() => onMove(1)} />
      <IconButton label="Delete the selected images" badge={X} tone="bg-red-600" disabled={none} onClick={onDelete} />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button type="button" title="Rename the selected Images" aria-label="Rename the selected Images" disabled={none} className={cn(BUTTON, "gap-1 px-2.5")}>
            <Tag className="size-5" />
            <ChevronDown className="size-3.5" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="max-h-96 overflow-y-auto border-orange-300 bg-[#FEF9E7]">
          {IMAGE_LABELS.map((l) => (
            <DropdownMenuItem key={l} onSelect={() => onLabel(l)} className="text-xs">
              {l}
              {l === label && <Check className="ml-auto size-3.5 text-primary" />}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <IconButton label="Refresh the page" icon={RefreshCw} disabled={false} onClick={onRefresh} />
    </div>
  );
}
