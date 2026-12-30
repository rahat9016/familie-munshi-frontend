"use client";

/* eslint-disable @next/next/no-img-element -- blob/data URLs */
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { IGenericErrorResponse } from "@/src/types/common/common";
import { Download, Loader2, RotateCcw, Sparkles } from "lucide-react";
import { useState } from "react";
import { PhotoTryOnModalProps } from "./types";
import { PhotoTryOnResult, requestPhotoTryOn } from "./utils/photoTryOn";

type Phase = "consent" | "working" | "done" | "error";

const errorText = (err: unknown) =>
  (err as IGenericErrorResponse | undefined)?.message ||
  (err as Error | undefined)?.message ||
  "The AI try-on failed. Please try again.";

/**
 * Photoreal try-on of one snapshot (remount with a new `key` per snapshot). Asks for consent first: the photo is sent
 * to our AI partner for processing and is not stored.
 */
export default function PhotoTryOnModal({
  person,
  personUrl,
  garmentImageUrl,
  garmentName,
  onClose,
}: PhotoTryOnModalProps) {
  const [phase, setPhase] = useState<Phase>("consent");
  const [consent, setConsent] = useState(false);
  const [result, setResult] = useState<PhotoTryOnResult>();
  const [error, setError] = useState<string>();

  const generate = async () => {
    if (!person || !garmentImageUrl) return;
    setPhase("working");
    setError(undefined);
    try {
      setResult(await requestPhotoTryOn(person, garmentImageUrl, consent));
      setPhase("done");
    } catch (err) {
      setError(errorText(err));
      setPhase("error");
    }
  };

  const download = () => {
    if (!result) return;
    const a = document.createElement("a");
    a.href = result.image;
    a.download = "ai-try-on.jpg";
    a.click();
  };

  return (
    <Dialog
      open={!!person}
      onOpenChange={(open) => !open && phase !== "working" && onClose()}
    >
      <DialogContent className="bg-white sm:max-w-2xl max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-secondary text-xl font-semibold">
            AI photo try-on{garmentName ? `: ${garmentName}` : ""}
          </DialogTitle>
        </DialogHeader>

        <div className="grid gap-3 sm:grid-cols-2">
          <figure className="space-y-1">
            {personUrl && (
              <img src={personUrl} alt="Your photo" className="w-full rounded-lg bg-light object-contain" />
            )}
            <figcaption className="text-xs text-muted-foreground">Your photo</figcaption>
          </figure>
          <figure className="space-y-1">
            <div className="flex aspect-3/4 w-full items-center justify-center overflow-hidden rounded-lg bg-light">
              {phase === "done" && result ? (
                <img
                  src={result.image}
                  alt={`You wearing ${garmentName ?? "the outfit"}`}
                  className="size-full object-contain"
                  data-testid="photo-try-on-result"
                />
              ) : phase === "working" ? (
                <div className="flex flex-col items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="size-8 animate-spin text-primary" />
                  Creating your try-on… (about 10–20 s)
                </div>
              ) : garmentImageUrl ? (
                <img src={garmentImageUrl} alt={garmentName ?? "Outfit"} className="size-full object-cover opacity-80" />
              ) : null}
            </div>
            <figcaption className="text-xs text-muted-foreground">
              {phase === "done" ? "AI result" : "Outfit"}
            </figcaption>
          </figure>
        </div>

        {error && (
          <p role="alert" className="text-sm font-medium text-red-600">
            {error}
          </p>
        )}

        {(phase === "consent" || phase === "error") && (
          <label className="flex items-start gap-2 text-xs text-muted-foreground">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 size-4 accent-primary"
            />
            <span>
              I agree that this photo is sent to our AI partner (FASHN) only to
              create the try-on image. It is not stored by us and not used for
              training.
            </span>
          </label>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2">
          {phase === "done" ? (
            <>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-sm cursor-pointer"
              >
                <RotateCcw size={14} /> Take another
              </button>
              <button
                type="button"
                onClick={download}
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground cursor-pointer"
              >
                <Download size={14} /> Download
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onClose}
                disabled={phase === "working"}
                className="rounded-lg border px-4 py-2 text-sm disabled:opacity-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={generate}
                disabled={!consent || phase === "working" || !garmentImageUrl}
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50 cursor-pointer"
              >
                <Sparkles size={14} /> {phase === "error" ? "Try again" : "Create AI photo"}
              </button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
