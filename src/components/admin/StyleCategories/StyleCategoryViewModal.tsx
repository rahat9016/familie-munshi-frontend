"use client";

import DetailRow from "@/src/components/shared/DetailRow/DetailRow";
import DetailRowsSkeleton from "@/src/components/shared/DetailRow/DetailRowsSkeleton";
import ErrorMessage from "@/src/components/shared/Errors/ErrorMessage";
import StatusBadge from "@/src/components/shared/Status/Status";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { Skeleton } from "@/src/components/ui/skeleton";
import { useGet } from "@/src/hooks/useGet";
import { StatusType } from "@/src/types/common/common";
import {
  isStyleCategoryActive,
  IStyleCategory,
} from "@/src/types/styleCategory";
import { formatDateTime } from "@/src/utils/formatDateTime";
import { Shapes } from "lucide-react";
import { StyleCategoryViewModalProps } from "./types";
import {
  STYLE_CATEGORIES_QUERY_KEY,
  styleCategoryEndpoint,
} from "./utils/styleCategoryFormData";

export default function StyleCategoryViewModal({
  categoryId,
  departmentName,
  onClose,
}: StyleCategoryViewModalProps) {
  // GET /categories/{id}
  const { data, isLoading, error } = useGet<IStyleCategory>(
    styleCategoryEndpoint(categoryId ?? ""),
    [STYLE_CATEGORIES_QUERY_KEY, "detail", categoryId ?? ""],
    undefined,
    { enabled: !!categoryId }
  );
  const category = data?.data;

  return (
    <Dialog open={!!categoryId} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="bg-white sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-secondary text-xl font-semibold flex items-center gap-3">
            <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-lg bg-light">
              <Shapes className="size-5 text-primary" />
            </span>
            {isLoading ? (
              <Skeleton className="h-6 w-48" />
            ) : (
              <span className="truncate">{category?.name ?? "Category"}</span>
            )}
          </DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <DetailRowsSkeleton rows={6} />
        ) : error ? (
          <ErrorMessage error={error} />
        ) : category ? (
          <dl className="mt-2">
            <DetailRow label="Name">{category.name}</DetailRow>
            <DetailRow label="Department">{departmentName || "—"}</DetailRow>
            <DetailRow label="Number of Styles">
              {category.numberOfStyles}
            </DetailRow>
            <DetailRow label="Status">
              <StatusBadge
                status={
                  isStyleCategoryActive(category)
                    ? StatusType.ACTIVE
                    : StatusType.INACTIVE
                }
                className="px-2 py-1"
              />
            </DetailRow>
            <DetailRow label="Created">
              {formatDateTime(category.createdAt)}
            </DetailRow>
            <DetailRow label="Updated">
              {formatDateTime(category.updatedAt)}
            </DetailRow>
          </dl>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
