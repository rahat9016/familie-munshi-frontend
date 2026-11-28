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
import { IDepartment, isDepartmentActive } from "@/src/types/department";
import { formatDateTime } from "@/src/utils/formatDateTime";
import { LayoutGrid } from "lucide-react";
import { DepartmentViewModalProps } from "./types";
import {
  departmentEndpoint,
  DEPARTMENTS_QUERY_KEY,
} from "./utils/departmentFormData";

export default function DepartmentViewModal({
  departmentId,
  onClose,
}: DepartmentViewModalProps) {
  // GET /departments/{id}
  const { data, isLoading, error } = useGet<IDepartment>(
    departmentEndpoint(departmentId ?? ""),
    [DEPARTMENTS_QUERY_KEY, "detail", departmentId ?? ""],
    undefined,
    { enabled: !!departmentId }
  );
  const department = data?.data;

  return (
    <Dialog open={!!departmentId} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="bg-white sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-secondary text-xl font-semibold flex items-center gap-3">
            <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-lg bg-light">
              <LayoutGrid className="size-5 text-primary" />
            </span>
            {isLoading ? (
              <Skeleton className="h-6 w-48" />
            ) : (
              <span className="truncate">{department?.name ?? "Department"}</span>
            )}
          </DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <DetailRowsSkeleton rows={6} />
        ) : error ? (
          <ErrorMessage error={error} />
        ) : department ? (
          <dl className="mt-2">
            <DetailRow label="Name">{department.name}</DetailRow>
            <DetailRow label="Number of Styles">
              {department.numberOfStyles}
            </DetailRow>
            <DetailRow label="Categories">
              {department.categories?.length ? (
                <span className="flex flex-wrap gap-1.5">
                  {department.categories.map((name) => (
                    <span
                      key={name}
                      className="px-2 py-0.5 text-xs rounded bg-light text-secondary-dark"
                    >
                      {name}
                    </span>
                  ))}
                </span>
              ) : (
                "—"
              )}
            </DetailRow>
            <DetailRow label="Status">
              <StatusBadge
                status={
                  isDepartmentActive(department)
                    ? StatusType.ACTIVE
                    : StatusType.INACTIVE
                }
                className="px-2 py-1"
              />
            </DetailRow>
            <DetailRow label="Created">
              {formatDateTime(department.createdAt)}
            </DetailRow>
            <DetailRow label="Updated">
              {formatDateTime(department.updatedAt)}
            </DetailRow>
          </dl>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
