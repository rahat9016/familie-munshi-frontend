"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import IssueForm from "./Form/IssueForm";
import { IssueFormModalProps } from "./types";

export default function IssueFormModal({ isOpen, ...props }: IssueFormModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(o) => !o && props.onCancel()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto bg-white sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-secondary">{props.isEdit ? "Update Issue" : "New Issue"}</DialogTitle>
        </DialogHeader>
        <IssueForm {...props} />
      </DialogContent>
    </Dialog>
  );
}
