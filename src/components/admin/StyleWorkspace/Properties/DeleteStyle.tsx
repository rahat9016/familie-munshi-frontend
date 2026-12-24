"use client";

import { storedPiecesOf, useStoreQtyOf } from "@/src/components/admin/BranchBoxes/hooks/useBoxStore";
import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import { removeProperty } from "@/src/lib/redux/features/styleProperty/stylePropertySlice";
import { useAppDispatch } from "@/src/lib/redux/hooks";
import { unpublishStyle } from "@/src/utils/publishedStyles";
import { cn } from "@/src/lib/utils";
import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "react-toastify";
import { getWorkspace, removeWorkspace, useWorkspace } from "../hooks/useWorkspaceStore";
import { ARTICLE_BASE, ArticleRouteParams } from "../utils/workspaceUtils";
import { deleteBlockedReason } from "./utils/styleDelete";

/** Delete Style: only in Promote Status "Concept" and with nothing left in any Box; then back to the category's Articles. */
export default function DeleteStyle({ route, createdAt }: { route: ArticleRouteParams; createdAt?: string }) {
  const { articleId, seasonId, departmentId, categoryId } = route;
  const dispatch = useAppDispatch();
  const router = useRouter();
  const stored = Object.values(useStoreQtyOf(articleId)).reduce((a, b) => a + b, 0);
  const { promoteStatus } = useWorkspace(articleId);
  const reason = deleteBlockedReason(createdAt, promoteStatus, stored);
  const [confirming, setConfirming] = useState(false);

  const remove = () => {
    // Checked again: status or boxes may have changed while the dialog was open.
    const late = deleteBlockedReason(createdAt, getWorkspace(articleId).promoteStatus, storedPiecesOf(articleId));
    setConfirming(false);
    if (late) return toast.error(late);
    unpublishStyle(articleId);
    removeWorkspace(articleId);
    dispatch(removeProperty(articleId));
    toast.success(`Style ${articleId} deleted`);
    router.push(`${ARTICLE_BASE}/${seasonId}/${departmentId}/${categoryId}`);
  };

  return (
    <>
      <button
        type="button"
        title={reason ?? "Delete this style"}
        aria-disabled={!!reason}
        onClick={() => (reason ? toast.info(reason) : setConfirming(true))}
        className={cn(
          "inline-flex h-9 items-center gap-1.5 rounded-lg border border-rose-300 px-3 text-sm font-medium text-rose-600",
          reason ? "cursor-not-allowed opacity-45" : "hover:bg-rose-50"
        )}
      >
        <Trash2 className="size-4" /> Delete Style
      </button>
      <DeleteConfirmDialog
        isOpen={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={remove}
        title={`Delete style ${articleId}?`}
        description="The style with all its pages (samples, SKUs, size charts, documents…) is removed for good."
      />
    </>
  );
}
