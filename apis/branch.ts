import { api, ApiResponse, ApiError } from "@/apis/api";
import type { Branch, BranchCreateInput, BranchUpdateInput } from "@/types/branch";
import { buildPaginationParams } from "@/utils/pagination"; // Pagination helper

// Fetch branches for a given organization with pagination
export async function getBranches(
  organizationId: string,
  page: number = 1,
  pageSize: number = 10
): Promise<ApiResponse<Branch[]>> {
  const params = buildPaginationParams(page, pageSize); // Use pagination helper
  try {
    const res = await api.get<Branch[]>("/api/branches", {
      params: { organization_id: organizationId, ...params },
    });
    return { data: res.data, status: res.status, statusText: res.statusText };
  } catch (error) {
    if (error instanceof ApiError) {
      console.error("API Error: ", error.message);
      throw error; // Re-throw to handle in UI components
    }
    throw new Error("Unknown error occurred");
  }
}

// Fetch a branch by ID
export async function getBranchById(
  branchId: number,
  organizationId: string
): Promise<ApiResponse<Branch>> {
  try {
    const res = await api.get<Branch>(`/api/branches/${branchId}`, {
      params: { organization_id: organizationId },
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

// Create a new branch
export async function createBranch(payload: BranchCreateInput): Promise<ApiResponse<Branch>> {
  try {
    const res = await api.post<Branch>("/api/branches", payload);
    return { data: res.data, status: res.status, statusText: res.statusText };
  } catch (error) {
    if (error instanceof ApiError) {
      console.error("API Error: ", error.message);
      throw error;
    }
    throw new Error("Unknown error occurred");
  }
}

// Update an existing branch
export async function updateBranch(
  id: number,
  payload: BranchUpdateInput,
  organizationId: string
): Promise<ApiResponse<Branch>> {
  try {
    const res = await api.put<Branch>(`/api/branches/${id}`, payload, {
      params: { organization_id: organizationId },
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

// Soft-delete a branch
export async function deleteBranch(
  id: number,
  organizationId: string
): Promise<void> {
  try {
    await api.delete(`/api/branches/${id}`, {
      params: { organization_id: organizationId },
    });
  } catch (error) {
    if (error instanceof ApiError) {
      console.error("API Error: ", error.message);
      throw error;
    }
    throw new Error("Unknown error occurred");
  }
}