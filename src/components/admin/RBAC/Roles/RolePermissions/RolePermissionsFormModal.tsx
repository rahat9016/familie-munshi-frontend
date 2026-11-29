"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { KeyRound } from "lucide-react";
import RolePermissionsForm from "./Form/RolePermissionsForm";
import { RolePermissionsFormModalProps } from "./types";

/**
 * Fixed-height flex column: header + toolbar + footer stay pinned,
 * only the permission list scrolls (single scrollbar).
 */
export default function RolePermissionsFormModal({
  isOpen,
  roleName,
  ...props
}: RolePermissionsFormModalProps) {
  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => !open && !props.isPending && props.onCancel()}
    >
      <DialogContent className="flex h-[85vh] max-h-[85vh] flex-col gap-0 overflow-hidden bg-white p-0 sm:max-w-3xl">
        <DialogHeader className="border-b border-light-dark px-6 pt-6 pb-4 text-left">
          <div className="flex items-center gap-3 pr-8">
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <KeyRound className="size-5 text-primary" />
            </span>
            <div className="min-w-0">
              <DialogTitle className="text-xl font-semibold text-secondary">
                Edit permissions
              </DialogTitle>
              <DialogDescription className="truncate text-sm text-secondary-gary">
                Role{" "}
                <span className="font-medium text-secondary">{roleName}</span>
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>
        <RolePermissionsForm {...props} />
      </DialogContent>
    </Dialog>
  );
}
