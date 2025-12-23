export interface UserLoginResponse {
  // Auth service login response
  id: string;          // base auth user id (string)
  mobile_no: string;
}

export interface UserRole {
  role: string;
  role_id: number;
  permissions: string[];
}

// Matches /api/emr/emr-users/me
export interface UserProfileResponse {
  id: number;          // EMR user row id (numeric)
  user_id: string;     // base auth user id (UUID string)
  name: string;
  designation: string;
  mobile_no: string;
  branch: string;
  branch_id: number;
  roles: UserRole[];
  all_permissions: string[];
}

export interface UserRoleAssignment {
  role: string;
  role_id: number;
}

export interface UserBranchRole {
  branch: string;
  branch_id: number;
  roles: UserRoleAssignment[];
}

export interface UserDataModel {
  id: number;
  mobile_no: string;
  user_id: string;
  name: string;
  designation: string;
  organization_id: string;
  brannch_roles?: UserBranchRole[];
}

export interface EMRRole {
  id: number;
  role_name: string;
  organization_id: string;
  permission_ids: number[];
}