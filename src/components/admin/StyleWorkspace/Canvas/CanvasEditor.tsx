"use client";

import { Button } from "@/src/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import { ICanvasDoc } from "@/src/types/styleWorkspace";
import { nowIso, patchById } from "@/src/utils/createLocalStore";
import { ArrowLeft, SearchX } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "react-toastify";
import { useStylePictures } from "../hooks/useStylePictures";
import { updateWorkspace, useWorkspace } from "../hooks/useWorkspaceStore";
import { ArticleRouteParams, articleRoute } from "../utils/workspaceUtils";
import CanvasWorkspace from "./CanvasWorkspace";
import { CANVAS_TEMPLATES, newDoc } from "./utils/canvasDoc";

/**
 * Data Sheet comment → Canvas (PDF p.19–20). Empty review shows "Get Started
 * with Canvas"; afterwards the full editor.
 */
export default function CanvasEditor({ route, reviewId }: { route: ArticleRouteParams; reviewId: string }) {
  const router = useRouter();
  const { reviews, samples } = useWorkspace(route.articleId);
  const { pictures } = useStylePictures(route.articleId);
  const review = reviews.find((r) => r.id === reviewId);
  const sample = samples.find((s) => s.id === review?.sampleId);
  const [pickTemplate, setPickTemplate] = useState(false);
  const back = articleRoute(route, "Samples");

  if (!review) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-lg border border-light-dark bg-white p-16 text-center">
        <SearchX className="size-10 text-secondary-gary" />
        <p className="text-secondary">Data sheet comment not found.</p>
        <Link href={back} className="text-sm text-primary underline">
          Back to samples
        </Link>
      </div>
    );
  }

  const doc = review.canvas;

  /** A new canvas is stored right away, so leaving never loses it. */
  const start = (canvas: ICanvasDoc) =>
    updateWorkspace(route.articleId, (ws) => ({
      reviews: patchById(ws.reviews, review.id, { canvas, state: "Draft" }),
    }));

  /** Left with unsaved work (back arrow, other page, tab closed): keep it as a draft. */
  const autoSave = (next: ICanvasDoc) => {
    updateWorkspace(route.articleId, (ws) => ({
      reviews: patchById(ws.reviews, review.id, { canvas: { ...next, updatedAt: nowIso() }, state: "Draft" }),
    }));
    toast.success(`"${review.name}" saved automatically`);
  };

  const save = (next: ICanvasDoc, finish: boolean) => {
    const canvas = { ...next, updatedAt: nowIso() };
    updateWorkspace(route.articleId, (ws) => ({
      reviews: patchById(ws.reviews, review.id, { canvas, state: finish ? "Final" : "Draft" }),
    }));
    toast.success(finish ? `"${review.name}" saved & finished` : `"${review.name}" saved`);
  };

  const approve = (next: ICanvasDoc) => {
    updateWorkspace(route.articleId, (ws) => ({
      reviews: patchById(ws.reviews, review.id, {
        canvas: { ...next, updatedAt: nowIso() },
        state: "Approved",
      }),
    }));
    toast.success(`"${review.name}" approved`);
  };

  const backToDraft = () => {
    updateWorkspace(route.articleId, (ws) => ({
      reviews: patchById(ws.reviews, review.id, { state: "Draft" }),
    }));
    toast.info(`"${review.name}" is a draft again`);
  };

  const approved = review.state === "Approved";

  const dataRows = [
    { label: "Style", value: route.articleId },
    { label: "Data Sheet", value: review.name },
    { label: "Sample", value: sample?.type ?? "" },
    { label: "Supplier", value: sample?.supplier ?? "" },
    { label: "Colorway", value: sample?.colorway ?? "" },
    { label: "Size", value: sample?.size ?? "" },
    { label: "Requested Qty", value: String(sample?.quantity ?? "") },
    { label: "Special Instructions", value: sample?.specialInstructions ?? "" },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <Link
          href={back}
          aria-label="Back to samples"
          className="inline-flex size-9 items-center justify-center rounded-lg border border-light-dark bg-white text-secondary-gary hover:text-primary"
        >
          <ArrowLeft className="size-4" />
        </Link>
        <div>
          <p className="text-xs uppercase tracking-wide text-secondary-gary">Canvas · {route.articleId}</p>
          <h1 className="text-lg font-semibold text-secondary">{review.name}</h1>
        </div>
      </div>

      {doc ? (
        <CanvasWorkspace
          key={review.id}
          initialDoc={doc}
          header={{ left: route.articleId, center: review.name, right: approved ? "Approved" : "Draft" }}
          fileName={`${route.articleId} ${review.name}`}
          approved={approved}
          finished={review.state === "Final"}
          itemImages={pictures}
          dataRows={dataRows}
          onSave={save}
          onAutoSave={autoSave}
          onApprove={approve}
          onBackToDraft={backToDraft}
          onCancel={() => router.push(back)}
        />
      ) : (
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-2 rounded-lg border border-light-dark bg-white p-10 text-center">
          <h2 className="text-2xl font-bold text-secondary">Get Started with Canvas</h2>
          <p className="text-sm text-secondary-gary">You can add images, sketch, annotate and add notes</p>
          <div className="mt-3 flex gap-2">
            <Button type="button" onClick={() => start(newDoc())} className="bg-sky-600 text-white hover:bg-sky-700">
              Create a new Canvas
            </Button>
            <Button type="button" variant="outline" onClick={() => setPickTemplate(true)}>
              Select a Template
            </Button>
          </div>
        </div>
      )}

      <Dialog open={pickTemplate} onOpenChange={setPickTemplate}>
        <DialogContent className="bg-white sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Select a Template</DialogTitle>
          </DialogHeader>
          <div className="grid gap-2">
            {CANVAS_TEMPLATES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  start(newDoc(t.build("A4"), "A4"));
                  setPickTemplate(false);
                }}
                className="rounded-lg border border-light-dark p-3 text-left hover:border-sky-500 hover:bg-sky-50"
              >
                <p className="font-semibold text-secondary">{t.name}</p>
                <p className="text-xs text-secondary-gary">{t.description}</p>
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

