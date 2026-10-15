import { useQuery } from "@tanstack/react-query";
import { getStoredUserInfo, getUserToken } from "@/lib/auth";
import { hasAnyPermission, hasPermission, isOwnerPermissionState } from "@/src/lib/customer/permissions";
import { permissionsService } from "@/src/services/customer/permissions.service";
import type { PermissionKey } from "@/src/types/customer";

export function useWorkspacePermissions() {
  const userId = getStoredUserInfo()?.userId ?? "anonymous";

  return useQuery({
    queryKey: ["customer", "permissions", userId],
    queryFn: permissionsService.me,
    enabled: Boolean(getUserToken()),
    staleTime: 5 * 60_000,
    refetchOnWindowFocus: true,
  });
}

export function useCan(permission: PermissionKey) {
  const permissions = useWorkspacePermissions();
  return {
    ...permissions,
    allowed: hasPermission(permissions.data, permission),
    isOwner: isOwnerPermissionState(permissions.data),
  };
}

export function useCanAny(required: PermissionKey[]) {
  const permissions = useWorkspacePermissions();
  return {
    ...permissions,
    allowed: hasAnyPermission(permissions.data, required),
    isOwner: isOwnerPermissionState(permissions.data),
  };
}
