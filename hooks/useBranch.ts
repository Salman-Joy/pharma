import { useAtom } from "jotai";
import {
  branchesAtom,
  selectedBranchIdAtom,
  selectedBranchAtom,
  organizationBranchesAtom,
  setSelectedBranchAtom,
  setBranchesAtom,
} from "../atoms/organization";

export function useBranch() {
  const [branches] = useAtom(branchesAtom);
  const [selectedBranchId] = useAtom(selectedBranchIdAtom);
  const [selectedBranch] = useAtom(selectedBranchAtom);
  const [organizationBranches] = useAtom(organizationBranchesAtom);
  const [, setSelectedBranch] = useAtom(setSelectedBranchAtom);
  const [, setBranches] = useAtom(setBranchesAtom);

  return {
    branches,
    selectedBranchId,
    selectedBranch,
    organizationBranches,
    setSelectedBranch,
    setBranches,
  };
}
