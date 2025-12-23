export type Branch = {
  id: number;
  organization_id: string;
  name: string;

  address?: string | null;
  sub_district?: string | null;
  district?: string | null;
  division?: string | null;

  active?: boolean;
  deactive_cause?: string | null;
  active_at?: string | null;

  created_at?: string;
  updated_at?: string | null;
};

export interface BranchDataModel {
  id: number;
  organization_id: string;
  name: string;
  address: string;
  sub_district: string;
  district: string;
  division: string;
  active: boolean;
  branch_logo_url: string;
}

export type BranchCreateInput = {
  organization_id: string;
  name: string;
  address?: string;
  sub_district?: string;
  district?: string;
  division?: string;
};

export type BranchUpdateInput = {
  name?: string;
  address?: string;
  sub_district?: string;
  district?: string;
  division?: string;
  active?: boolean;
  deactive_cause?: string;
};

export interface BranchesResponse {
  branches: BranchDataModel[];
  totalCount: number;
  currentPage: number;
  totalPages: number;
}