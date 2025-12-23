/* eslint-disable @typescript-eslint/no-empty-object-type */
import { atom } from "jotai";
import { atomWithStorage } from "jotai/utils";
import { UserLoginResponse, UserRole } from "@/types/user";
import { OrganizationDataModel } from "@/types/organization";
import { BranchDataModel } from "@/types/branch";

// User interface - matches login response
export interface User extends UserLoginResponse {
  name?: string;
  email?: string;
  designation?: string;
  branch?: string;
  branch_id?: number;
  roles?: UserRole[];
  all_permissions?: string[];
}

// Organization interface - matches API response
export interface Organization extends OrganizationDataModel {}

// Branch interface - matches API response
export interface Branch extends BranchDataModel {}

// Role interface - simplified to match API structure
export interface Role {
  role_name: string;
  role_id: number;
  permissions: string[];
}

// Auth atoms
export const isAuthenticatedAtom = atomWithStorage<boolean>(
  "isAuthenticated",
  false
);
export const userAtom = atomWithStorage<User | null>("user", null);
export const isLoadingAtom = atom<boolean>(false);

// Organization atoms
export const selectedOrganizationIdAtom = atomWithStorage<string | null>(
  "selectedOrganizationId",
  null
);
export const organizationsAtom = atomWithStorage<Organization[]>(
  "organizations",
  []
);
export const selectedOrganizationAtom = atom((get) => {
  const orgs = get(organizationsAtom);
  const selectedId = get(selectedOrganizationIdAtom);
  return orgs.find((org) => org.id === selectedId) || null;
});

// Branch atoms
export const selectedBranchIdAtom = atomWithStorage<number | null>(
  "selectedBranchId",
  null
);
export const branchesAtom = atomWithStorage<Branch[]>("branches", []);
export const selectedBranchAtom = atom((get) => {
  const branches = get(branchesAtom);
  const selectedId = get(selectedBranchIdAtom);
  return branches.find((branch) => branch.id === selectedId) || null;
});

// Role atoms
export const userRolesAtom = atomWithStorage<Role[]>("userRoles", []);
export const permissionsAtom = atom((get) => {
  const roles = get(userRolesAtom);
  return roles.flatMap((role) => role.permissions);
});

// Computed atoms
export const hasPermissionAtom = atom((get) => (permission: string) => {
  const permissions = get(permissionsAtom);
  return permissions.includes(permission) || permissions.includes("admin");
});

export const hasRoleAtom = atom((get) => (roleName: string) => {
  const roles = get(userRolesAtom);
  return roles.some((role) => role.role_name === roleName);
});

// Auth state atom
export const authStateAtom = atom((get) => ({
  isAuthenticated: get(isAuthenticatedAtom),
  user: get(userAtom),
  isLoading: get(isLoadingAtom),
  selectedOrganization: get(selectedOrganizationAtom),
  selectedBranch: get(selectedBranchAtom),
  roles: get(userRolesAtom),
  hasPermission: get(hasPermissionAtom),
  hasRole: get(hasRoleAtom),
}));
