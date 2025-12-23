import { BranchDataModel } from "./branch";

export interface OrganizationDataModel {
  id: string;
  user_id: string;
  name: string;
  type: string;
  status: string;
  address: string;
}

export interface OrganizationsResponse {
  organizations: OrganizationDataModel[];
}

export interface BranchesResponse {
  branches: BranchDataModel[];
  totalCount: number;
  currentPage: number;
  totalPages: number;
}