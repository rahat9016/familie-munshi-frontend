"use client";

import { useGet } from "@/src/hooks/useGet";
import { usePut } from "@/src/hooks/usePut";
import { IDepartment } from "@/src/types/department";
import { IRoleDepartments } from "@/src/types/role";
import { yupResolver } from "@hookform/resolvers/yup";
import { useEffect, useMemo } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import {
  DEPARTMENTS_ENDPOINT,
  DEPARTMENTS_QUERY_KEY,
} from "../../../Departments/utils/departmentFormData";
import RoleDepartmentsFormModal from "./RoleDepartmentsFormModal";
import { RoleDepartmentsFormType, roleDepartmentsSchema } from "./Schema";
import { RoleDepartmentsProps } from "./types";
import {
  DEPARTMENT_OPTIONS_PARAMS,
  roleDepartmentsEndpoint,
  roleDepartmentsQueryKey,
  toFormValues,
  toPayload,
} from "./utils/roleDepartmentsData";

/** Choose which departments a role covers (GET/PUT /system/roles/{id}/departments). */
export default function RoleDepartmentsPage({
  role,
  onClose,
}: RoleDepartmentsProps) {
  const isOpen = !!role;
  const roleId = role?.id ?? "";

  const methods = useForm<RoleDepartmentsFormType>({
    resolver: yupResolver(roleDepartmentsSchema),
    defaultValues: toFormValues(),
  });

  // Current access
  const { data: current, isLoading: isCurrentLoading } =
    useGet<IRoleDepartments>(
      roleDepartmentsEndpoint(roleId),
      roleDepartmentsQueryKey(roleId),
      undefined,
      { enabled: isOpen }
    );

  // Picker options
  const { data: deptRes, isLoading: isDeptLoading } = useGet<IDepartment[]>(
    DEPARTMENTS_ENDPOINT,
    [DEPARTMENTS_QUERY_KEY, "options"],
    DEPARTMENT_OPTIONS_PARAMS,
    { enabled: isOpen, staleTime: 5 * 60 * 1000 }
  );

  // Keep already-assigned departments visible even if inactive / beyond page 1.
  const departments = useMemo(() => {
    const list = Array.isArray(deptRes?.data)
      ? deptRes.data.map((d) => ({ id: d.id, name: d.name }))
      : [];
    const ids = new Set(list.map((d) => d.id));
    const extra = (current?.data?.departments ?? []).filter(
      (d) => !ids.has(d.id)
    );
    return [...list, ...extra].sort((a, b) => a.name.localeCompare(b.name));
  }, [deptRes, current]);

  const {
    mutateAsync: saveDepartments,
    isPending,
    error,
    reset,
  } = usePut<IRoleDepartments>(undefined, [roleDepartmentsQueryKey(roleId)]);

  useEffect(() => {
    if (isOpen) reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, roleId]);

  // Hydrate form once current access arrives.
  useEffect(() => {
    if (isOpen) methods.reset(toFormValues(current?.data));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, current?.data]);

  const onSubmit = (formData: RoleDepartmentsFormType) => {
    if (!role) return;
    saveDepartments({
      url: roleDepartmentsEndpoint(role.id),
      data: { ...toPayload(formData) },
    })
      .then(() => {
        toast.success(`Department access saved for "${role.name}"`);
        onClose();
      })
      .catch(() => {
        // error surfaced via `error` prop
      });
  };

  return (
    <FormProvider {...methods}>
      <RoleDepartmentsFormModal
        isOpen={isOpen}
        roleName={role?.name}
        onSubmit={onSubmit}
        onCancel={onClose}
        departments={departments}
        isLoading={isCurrentLoading || isDeptLoading}
        error={error}
        isPending={isPending}
      />
    </FormProvider>
  );
}
