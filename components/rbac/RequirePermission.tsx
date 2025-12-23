"use client";

import type { ReactNode } from "react";
import type { PermissionName } from "@/rbac/permissions";
import { usePermissions } from "@/hooks/usePermissions";

interface RequirePermissionProps {
  permission: PermissionName;
  children: ReactNode;
  fallback?: ReactNode;
}

export function RequirePermission({
  permission,
  children,
  fallback = null,
}: RequirePermissionProps) {
  const { hasPermission } = usePermissions();

  if (!hasPermission(permission)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}