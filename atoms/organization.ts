/* eslint-disable @typescript-eslint/no-empty-object-type */
import { atom } from "jotai";
import { atomWithStorage } from "jotai/utils";
import { OrganizationDataModel } from "@/types/organization";
import { BranchDataModel } from "@/types/branch";

// Organization interface - matches API response
export interface Organization extends OrganizationDataModel {}

// Branch interface - matches API response
export interface Branch extends BranchDataModel {}

// Organization state atoms with localStorage persistence
export const organizationsAtom = atomWithStorage<Organization[]>(
  "organizations",
  []
);
export const selectedOrganizationIdAtom = atomWithStorage<string | null>(
  "selectedOrganizationId",
  null
);

// Branch state atoms with localStorage persistence
export const branchesAtom = atomWithStorage<Branch[]>("branches", []);
export const selectedBranchIdAtom = atomWithStorage<number | null>(
  "selectedBranchId",
  null
);

// Computed atoms for derived state
export const selectedOrganizationAtom = atom((get) => {
  const orgs = get(organizationsAtom);
  const selectedId = get(selectedOrganizationIdAtom);
  return orgs.find((org) => org.id === selectedId) || null;
});

export const selectedBranchAtom = atom((get) => {
  const branches = get(branchesAtom);
  const selectedId = get(selectedBranchIdAtom);
  return branches.find((branch) => branch.id === selectedId) || null;
});

export const organizationBranchesAtom = atom((get) => {
  const branches = get(branchesAtom);
  const selectedOrgId = get(selectedOrganizationIdAtom);
  return branches.filter((branch) => branch.organization_id === selectedOrgId);
});

// Action atoms for state mutations
export const setSelectedOrganizationAtom = atom(
  null,
  (get, set, organizationId: string | null) => {
    set(selectedOrganizationIdAtom, organizationId);
    // Reset branch selection when organization changes
    set(selectedBranchIdAtom, null);
  }
);

export const setSelectedBranchAtom = atom(
  null,
  (get, set, branchId: number | null) => {
    set(selectedBranchIdAtom, branchId);
  }
);

export const setOrganizationsAtom = atom(
  null,
  (get, set, organizations: Organization[]) => {
    set(organizationsAtom, organizations);
  }
);

export const setBranchesAtom = atom(null, (get, set, branches: Branch[]) => {
  set(branchesAtom, branches);
});

// Combined state atom for easy access to all organization and branch state
export const organizationStateAtom = atom((get) => ({
  organizations: get(organizationsAtom),
  selectedOrganization: get(selectedOrganizationAtom),
  selectedOrganizationId: get(selectedOrganizationIdAtom),
  branches: get(branchesAtom),
  selectedBranch: get(selectedBranchAtom),
  selectedBranchId: get(selectedBranchIdAtom),
  organizationBranches: get(organizationBranchesAtom),
}));
