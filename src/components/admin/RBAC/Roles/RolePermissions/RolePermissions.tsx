"use client";

import { useGet } from "@/src/hooks/useGet";
import { usePost } from "@/src/hooks/usePost";
import { usePut } from "@/src/hooks/usePut";
import { IPermissionTreeGroup } from "@/src/types/permission";
import { yupResolver } from "@hookform/resolvers/yup";
import { IRolePermissions } from "@/src/types/role";
import { useEffect, useMemo } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { ROLES_QUERY_KEY } from "../utils/roleFormData";
import RolePermissionsFormModal from "./RolePermissionsFormModal";
import { RolePermissionsFormType, rolePermissionsSchema } from "./Schema";
import { RolePermissionsProps } from "./types";
import {
  PERMISSION_TREE_ENDPOINT,
  PERMISSION_TREE_QUERY_KEY,
  rolePermissionsEndpoint,
  MAX_CODES_PER_REQUEST,
  rolePermissionsQueryKey,
  toAssignedCodes,
  toFormValues,
  toPermissionDiff,
} from "./utils/rolePermissionsData";

/**
 * Edit a role's permissions. Loads the current set (GET) and saves the diff:
 * only additions → POST (additive); any removal → PUT with the full set.
 * NOTE: PUT /system/roles/{id}/permissions must exist on the backend.
 */
export default function RolePermissionsPage({
  role,
  onClose,
}: RolePermissionsProps) {
  const isOpen = !!role;

  const methods = useForm<RolePermissionsFormType>({
    resolver: yupResolver(rolePermissionsSchema),
    defaultValues: toFormValues(),
  });

  // GET /permissions/tree — picker options grouped by module
  const { data, isLoading } = useGet<IPermissionTreeGroup[]>(
    PERMISSION_TREE_ENDPOINT,
    PERMISSION_TREE_QUERY_KEY,
    undefined,
    { enabled: isOpen, staleTime: 5 * 60 * 1000 }
  );
  const groups = Array.isArray(data?.data) ? data.data : [];

  // GET /system/roles/{id}/permissions — already-assigned codes (locked)
  const roleId = role?.id ?? "";
  const { data: current, isLoading: isCurrentLoading } =
    useGet<IRolePermissions>(
      rolePermissionsEndpoint(roleId),
      rolePermissionsQueryKey(roleId),
      undefined,
      { enabled: isOpen }
    );
  const assignedCodes = useMemo(
    () => toAssignedCodes(current?.data),
    [current]
  );

  const invalidate = [[ROLES_QUERY_KEY], rolePermissionsQueryKey(roleId)];
  // POST — additive (used when nothing is unticked)
  const add = usePost(undefined, undefined, invalidate);
  // PUT — replaces the full set (needed to remove)
  const replace = usePut(undefined, invalidate);
  const isPending = add.isPending || replace.isPending;
  const error = add.error ?? replace.error;

  useEffect(() => {
    if (isOpen) {
      add.reset();
      replace.reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, roleId]);

  // Start the form from the role's current permissions.
  useEffect(() => {
    if (isOpen) methods.reset(toFormValues(current?.data));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, current?.data]);

  const onSubmit = (formData: RolePermissionsFormType) => {
    if (!role) return;
    const { next, added, removed } = toPermissionDiff(formData, assignedCodes);

    if (added.length === 0 && removed.length === 0) {
      methods.setError("permissionCodes", { message: "No changes to save" });
      return;
    }

    let request: Promise<unknown>;
    if (removed.length === 0) {
      if (added.length > MAX_CODES_PER_REQUEST) {
        methods.setError("permissionCodes", {
          message: `You can add at most ${MAX_CODES_PER_REQUEST} permissions at once`,
        });
        return;
      }
      request = add.mutateAsync({
        endpoint: rolePermissionsEndpoint(role.id),
        data: { permissionCodes: added },
      });
    } else {
      request = replace.mutateAsync({
        url: rolePermissionsEndpoint(role.id),
        data: { permissionCodes: next },
      });
    }

    request
      .then(() => {
        const parts = [
          added.length && `${added.length} added`,
          removed.length && `${removed.length} removed`,
        ].filter(Boolean);
        toast.success(
          `"${role.name}" permissions updated (${parts.join(", ")})`
        );
        onClose();
      })
      .catch(() => {
        // error surfaced via `error` prop
      });
  };

  return (
    <FormProvider {...methods}>
      <RolePermissionsFormModal
        isOpen={isOpen}
        roleName={role?.name}
        onSubmit={onSubmit}
        onCancel={onClose}
        groups={groups}
        isGroupsLoading={isLoading || isCurrentLoading}
        assignedCodes={assignedCodes}
        error={error}
        isPending={isPending}
      />
    </FormProvider>
  );
}
