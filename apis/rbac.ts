import { api, ApiResponse, ApiError } from "@/apis/api";
import type { PharmaPermission, PharmaRole, PharmaUser, PharmaUserRole } from "@/types/rbac";
import { buildPaginationParams } from "@/utils/pagination"; // Pagination helper

// Fetch all permissions with pagination
export async function getPermissions(
  page: number = 1,
  pageSize: number = 10,
  name: string | null = null
): Promise<ApiResponse<PharmaPermission[]>> {
  const params = buildPaginationParams(page, pageSize);
  try {
    const res = await api.get<PharmaPermission[]>("/api/pharmacy/rbac/permissions", {
      params: { name, ...params },
    });
    return { data: res.data, status: res.status, statusText: res.statusText };
  } catch (error) {
    if (error instanceof ApiError) {
      console.error("API Error: ", error.message);
      throw error;
    }
    throw new Error("Unknown error occurred");
  }
}

// Fetch permission by ID
export async function getPermissionById(
  permissionId: number
): Promise<ApiResponse<PharmaPermission>> {
  try {
    const res = await api.get<PharmaPermission>(`/api/pharmacy/rbac/permissions/${permissionId}`);
    return { data: res.data, status: res.status, statusText: res.statusText };
  } catch (error) {
    if (error instanceof ApiError) {
      console.error("API Error: ", error.message);
      throw error;
    }
    throw new Error("Unknown error occurred");
  }
}

// Fetch roles by organization ID with pagination
export async function getRoles(
  organizationId: string,
  page: number = 1,
  pageSize: number = 10,
  roleName: string | null = null
): Promise<ApiResponse<PharmaRole[]>> {
  const params = buildPaginationParams(page, pageSize);
  try {
    const res = await api.get<PharmaRole[]>("/api/pharmacy/rbac/roles", {
      params: { organization_id: organizationId, role_name: roleName, ...params },
    });
    return { data: res.data, status: res.status, statusText: res.statusText };
  } catch (error) {
    if (error instanceof ApiError) {
      console.error("API Error: ", error.message);
      throw error;
    }
    throw new Error("Unknown error occurred");
  }
}

// Create a new role
export async function createRole(payload: PharmaRole): Promise<ApiResponse<PharmaRole>> {
  try {
    const res = await api.post<PharmaRole>("/api/pharmacy/rbac/roles", payload);
    return { data: res.data, status: res.status, statusText: res.statusText };
  } catch (error) {
    if (error instanceof ApiError) {
      console.error("API Error: ", error.message);
      throw error;
    }
    throw new Error("Unknown error occurred");
  }
}

// Assign a user role in the branch
export async function assignUserRole(payload: PharmaUserRole): Promise<ApiResponse<PharmaUserRole>> {
  try {
    const res = await api.post<PharmaUserRole>("/api/pharmacy/rbac/user-roles", payload);
    return { data: res.data, status: res.status, statusText: res.statusText };
  } catch (error) {
    if (error instanceof ApiError) {
      console.error("API Error: ", error.message);
      throw error;
    }
    throw new Error("Unknown error occurred");
  }
}

// Soft-delete a user role
export async function deleteUserRole(id: number): Promise<void> {
  try {
    await api.delete(`/api/pharmacy/rbac/user-roles/${id}`);
  } catch (error) {
    if (error instanceof ApiError) {
      console.error("API Error: ", error.message);
      throw error;
    }
    throw new Error("Unknown error occurred");
  }
}