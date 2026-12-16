"use client";

import { readFileAsDataUrl, readImageFile } from "@/src/components/admin/SizeChart/utils/sizeChartUtils";
import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import { cn } from "@/src/lib/utils";
import { IStyleImageSet, IStyleMedia } from "@/src/types/styleProperties";
import { newLocalId } from "@/src/utils/createLocalStore";
import { putImage } from "@/src/utils/imageStore";
import { Check, ImagePlus, Loader2 } from "lucide-react";
import { DragEvent, MouseEvent, useRef, useState } from "react";
import { toast } from "react-toastify";
import { removeMedia, setDefault, shift } from "../utils/imageSets";
import ImageToolbar from "./ImageToolbar";
import MediaView from "./MediaView";

const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

const toMedia = async (file: File): Promise<IStyleMedia> => {
  const id = newLocalId("media");
  if (file.type.startsWith("video/")) {
    if (file.size > MAX_VIDEO_BYTES) throw new Error("Video must be 50 MB or smaller");
    await putImage(id, await readFileAsDataUrl(file));
    return { id, kind: "video", src: "", label: "" };
  }
  return { id, kind: "image", src: await readImageFile(file, 1200), label: "" };
};

interface ImageSetCardProps {
  set: IStyleImageSet;
  colorways: string[];
  locked: boolean;
  onChange: (update: (set: IStyleImageSet) => IStyleImageSet) => void;
}

/** One image box: toolbar, big picture, label · discount · colorway bar, thumbnails. */
export default function ImageSetCard({ set, colorways, locked, onChange }: ImageSetCardProps) {
  const input = useRef<HTMLInputElement>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const { media } = set;
  const known = picked.filter((id) => media.some((m) => m.id === id));
  const ids = known.length ? known : media.some((m) => m.id === set.defaultId) ? [set.defaultId] : media.slice(0, 1).map((m) => m.id);
  const active = media.find((m) => m.id === ids[ids.length - 1]);

  const add = async (files: File[]) => {
    const usable = files.filter((f) => /^(image|video)\//.test(f.type));
    if (usable.length < files.length) toast.error("Only pictures and videos can be added");
    if (!usable.length) return;
    setBusy(true);
    const results = await Promise.allSettled(usable.map(toMedia));
    setBusy(false);
    results.forEach((r, i) => r.status === "rejected" && toast.error(`${usable[i].name}: ${(r.reason as Error).message}`));
    const added = results.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
    if (!added.length) return;
    onChange((s) => ({ ...s, media: [...s.media, ...added], defaultId: s.defaultId || added[0].id }));
    setPicked([added[0].id]);
  };

  const drop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (!locked) void add([...e.dataTransfer.files]);
  };

  const pick = (e: MouseEvent, id: string) =>
    setPicked(e.metaKey || e.ctrlKey || e.shiftKey ? (ids.includes(id) && ids.length > 1 ? ids.filter((x) => x !== id) : [...ids.filter((x) => x !== id), id]) : [id]);

  const refresh = () => {
    // Leave the box being typed in first, so it is saved before the reload.
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    setTimeout(() => window.location.reload(), 200);
  };

  const rename = (label: string) => {
    onChange((s) => ({ ...s, media: s.media.map((m) => (ids.includes(m.id) ? { ...m, label } : m)) }));
    toast.success(`Renamed to "${label}"`);
  };

  return (
    <div className="space-y-3">
      <ImageToolbar
        locked={locked}
        picked={ids.length}
        isDefault={!!active && active.id === set.defaultId && active.label === "Main Sketch"}
        canMoveLeft={media.findIndex((m) => ids.includes(m.id)) > 0}
        canMoveRight={media.findLastIndex((m) => ids.includes(m.id)) < media.length - 1}
        label={active?.label ?? ""}
        onAdd={() => input.current?.click()}
        onDefault={() => active && onChange((s) => setDefault(s, active.id))}
        onMove={(step) => onChange((s) => ({ ...s, media: shift(s.media, ids, step) }))}
        onDelete={() => setDeleting(true)}
        onLabel={rename}
        onRefresh={refresh}
      />
      <input
        ref={input}
        type="file"
        accept="image/*,video/*"
        multiple
        hidden
        onChange={(e) => {
          void add([...(e.target.files ?? [])]);
          e.target.value = "";
        }}
      />

      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!locked) setDragging(true);
        }}
        onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setDragging(false)}
        onDrop={drop}
        className={cn("overflow-hidden rounded-lg border bg-white", dragging ? "border-primary ring-2 ring-primary/30" : "border-light-dark")}
      >
        <div className="relative flex h-[26rem] items-center justify-center bg-white p-2">
          {active ? (
            <MediaView key={active.id} media={active} className="object-contain" />
          ) : (
            <button
              type="button"
              disabled={locked}
              onClick={() => input.current?.click()}
              className="flex size-full flex-col items-center justify-center gap-2 rounded-md border border-dashed border-light-dark bg-light/50 text-sm text-secondary-gary disabled:cursor-not-allowed"
            >
              <ImagePlus className="size-8" /> {locked ? "No pictures yet" : "Upload or drop pictures here"}
            </button>
          )}
          {busy && (
            <span className="absolute inset-0 flex items-center justify-center bg-white/70">
              <Loader2 className="size-6 animate-spin text-primary" />
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 border-t border-light-dark bg-light/70 px-3 py-1.5 text-xs">
          <span className="min-w-0 flex-1 truncate font-medium text-secondary">{active ? active.label || "No Name" : ""}</span>
          <label title="Discount shown on the website; 0 = no sale" className="flex h-8 w-20 items-center rounded border-2 border-amber-400 bg-white px-2 font-bold text-secondary">
            <input
              inputMode="numeric"
              aria-label="Discount percent"
              value={set.discount}
              readOnly={locked}
              placeholder="0"
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, "").slice(0, 3);
                const discount = digits && String(Math.min(99, Number(digits)));
                onChange((s) => ({ ...s, discount }));
              }}
              className="w-full min-w-0 bg-transparent text-right outline-none"
            />
            %
          </label>
          <select
            aria-label="Colorway of these pictures"
            title="Active colorway of these pictures"
            value={set.colorway}
            disabled={locked}
            onChange={(e) => {
              const colorway = e.target.value;
              onChange((s) => ({ ...s, colorway }));
            }}
            className="h-8 w-24 rounded border-2 border-amber-400 bg-white px-1 font-bold text-secondary"
          >
            <option value="">CW</option>
            {[...new Set([...colorways, ...(set.colorway ? [set.colorway] : [])])].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>

        {media.length > 0 && (
          <div className="grid grid-cols-3 gap-2 border-t border-light-dark p-2">
            {media.map((m) => (
              <button
                key={m.id}
                type="button"
                aria-label={`Picture ${m.label || "without name"}`}
                aria-pressed={ids.includes(m.id)}
                title={`${m.label || "No Name"} — Ctrl/Cmd-click to select several`}
                onClick={(e) => pick(e, m.id)}
                className={cn(
                  "relative h-24 overflow-hidden rounded border-2 bg-white",
                  ids.includes(m.id) ? "border-sky-500" : "border-light-dark hover:border-primary/50"
                )}
              >
                <MediaView media={m} thumbnail className="object-contain" />
                {m.id === set.defaultId && (
                  <span title="Default image" className="absolute left-1 top-1 flex size-4 items-center justify-center rounded-full bg-emerald-600 text-white">
                    <Check className="size-3" strokeWidth={3} />
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      <DeleteConfirmDialog
        isOpen={deleting}
        onClose={() => setDeleting(false)}
        onConfirm={() => {
          onChange((s) => removeMedia(s, ids));
          setPicked([]);
          setDeleting(false);
        }}
        title={ids.length > 1 ? `Delete ${ids.length} pictures?` : `Delete "${active?.label || "No Name"}"?`}
        description="It is also removed from draft sheets in Specification → Image."
      />
    </div>
  );
}
