// types/rbac.ts

export type PharmaPermission = {
  id: number;
  name: string;
  created_at?: string;
  updated_at?: string;
};

export type PharmaRole = {
  id: number;
  role_name: string;
  organization_id: string;
  permission_ids: number[];
  created_at?: string;
  updated_at?: string;
};

export type PharmaUser = {
  id: number;
  mobile_no: string;
  user_id: string;
  name: string;
  designation: string;
  organization_id: string;
  created_at?: string;
  updated_at?: string;
};

export type PharmaUserRole = {
  id: number;
  pharma_user_id: number;
  pharma_role_id: number;
  branch_id: number;
  created_at?: string;
  updated_at?: string;
};