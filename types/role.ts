export interface RoleDataModel {
  id: number;
  role_name: string;
  organization_id: string;
  permission_ids: number[];
}

export interface CreateRoleRequest {
  role_name: string;
  organization_id: string;
  permission_ids: number[];
}

export interface UpdateRoleRequest {
  role_name?: string;
  organization_id?: string;
  permission_ids?: number[];
}

export interface RolesResponse {
  emr_roles: RoleDataModel[];
  totalCount: number;
  currentPage: number;
  totalPages: number;
}

export interface AuthUser {
  id: string;
  mobile_no: string;
  name?: string;
  designation?: string;
  branch?: string;
  branch_id?: number;
  roles?: UserRole[];
  all_permissions?: string[];
}