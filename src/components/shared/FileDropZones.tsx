"use client";

import { useEffect } from "react";

/** How far up from the drop point we look for the upload box. */
const MAX_DEPTH = 6;
const ACTIVE = "dropActive";

const IMAGE_HINT = /image|\.(png|jpe?g|webp|gif|svg|avif|bmp)/i;

/** File inputs that take images (or anything, when `accept` is empty). */
const takesImages = (input: HTMLInputElement) => !input.accept || IMAGE_HINT.test(input.accept);

/** Does `file` match the input's `accept` list (".png", "image/*", "image/png")? */
const accepts = (input: HTMLInputElement, file: File) => {
  if (!input.accept) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return input.accept
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean)
    .some((t) =>
      t.startsWith(".") ? name.endsWith(t) : t.endsWith("/*") ? type.startsWith(t.slice(0, -1)) : type === t
    );
};

/**
 * The upload box under the pointer: the closest ancestor (a few levels up)
 * that holds exactly one enabled image file input.
 */
const findZone = (target: EventTarget | null) => {
  let el = target instanceof Element ? target : null;
  for (let depth = 0; el && depth < MAX_DEPTH; depth++, el = el.parentElement) {
    if (el instanceof HTMLInputElement && el.type === "file") {
      return el.disabled || !takesImages(el) ? null : { zone: el.parentElement ?? el, input: el };
    }
    const inputs = el.querySelectorAll<HTMLInputElement>("input[type='file']");
    if (inputs.length > 1) return null;
    if (inputs.length === 1) {
      const input = inputs[0];
      return input.disabled || !takesImages(input) ? null : { zone: el as HTMLElement, input };
    }
  }
  return null;
};

const hasFiles = (e: DragEvent) => Array.from(e.dataTransfer?.types ?? []).includes("Files");

/**
 * Drag & drop for every image upload control in the app, without touching
 * each one: drop files on the box around a file input and they are handed to
 * that input (its own change handler validates and uploads them). Controls
 * that already handle drops themselves call preventDefault and are skipped.
 * Mounted once in the root layout.
 */
export default function FileDropZones() {
  useEffect(() => {
    let active: HTMLElement | null = null;

    const setActive = (zone: HTMLElement | null) => {
      if (active === zone) return;
      if (active) delete active.dataset[ACTIVE];
      active = zone;
      if (zone) zone.dataset[ACTIVE] = "true";
    };

    const onDragOver = (e: DragEvent) => {
      if (!hasFiles(e) || e.defaultPrevented) return setActive(null);
      const hit = findZone(e.target);
      if (!hit) return setActive(null);
      e.preventDefault(); // allow dropping here
      if (e.dataTransfer) e.dataTransfer.dropEffect = "copy";
      setActive(hit.zone);
    };

    const onDragLeave = (e: DragEvent) => {
      // Left the window or moved outside the highlighted box.
      const to = e.relatedTarget as Node | null;
      if (!to || (active && !active.contains(to))) setActive(null);
    };

    const onDrop = (e: DragEvent) => {
      setActive(null);
      if (e.defaultPrevented || !hasFiles(e)) return;
      const hit = findZone(e.target);
      if (!hit) return;
      e.preventDefault();

      const dropped = Array.from(e.dataTransfer?.files ?? []).filter((f) => accepts(hit.input, f));
      if (!dropped.length) return;
      const files = hit.input.multiple ? dropped : dropped.slice(0, 1);

      const transfer = new DataTransfer();
      files.forEach((f) => transfer.items.add(f));
      hit.input.files = transfer.files;
      // React's onChange for file inputs listens to the native change event.
      hit.input.dispatchEvent(new Event("change", { bubbles: true }));
    };

    const onDragEnd = () => setActive(null);

    document.addEventListener("dragover", onDragOver);
    document.addEventListener("dragleave", onDragLeave);
    document.addEventListener("drop", onDrop);
    document.addEventListener("dragend", onDragEnd);
    return () => {
      setActive(null);
      document.removeEventListener("dragover", onDragOver);
      document.removeEventListener("dragleave", onDragLeave);
      document.removeEventListener("drop", onDrop);
      document.removeEventListener("dragend", onDragEnd);
    };
  }, []);

  return null;
}
