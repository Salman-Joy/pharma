import { useAtom } from "jotai";
import {
  organizationsAtom,
  selectedOrganizationIdAtom,
  selectedOrganizationAtom,
  organizationStateAtom,
  setSelectedOrganizationAtom,
  setOrganizationsAtom,
} from "../atoms/organization";

export function useOrganization() {
  const [, setSelectedOrgId] = useAtom(setSelectedOrganizationAtom);
  const [, setOrganizations] = useAtom(setOrganizationsAtom);
  const [organizationState] = useAtom(organizationStateAtom);

  return {
    setSelectedOrganization: setSelectedOrgId,
    setOrganizations,
    ...organizationState,
  };
}