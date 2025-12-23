import * as React from "react";
import { useAtom } from "jotai";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import {
  branchesAtom,
  selectedBranchIdAtom,
  selectedBranchAtom,
  organizationBranchesAtom,
} from "@/atoms/organization";

const BranchSwitcher = () => {
  const [branches] = useAtom(branchesAtom);
  const [selectedBranchId, setSelectedBranchId] = useAtom(selectedBranchIdAtom);
  const [selectedBranch] = useAtom(selectedBranchAtom);
  const [organizationBranches] = useAtom(organizationBranchesAtom);
  const { switchBranch } = useAuth();

  const handleChange = (value: string) => {
    const id = Number(value);
    setSelectedBranchId(id);
    switchBranch(id);
  };

  return (
    <>
      {organizationBranches?.length > 0 ? (
        <div>
          <Select
            value={selectedBranchId?.toString()}
            onValueChange={handleChange}
          >
            <SelectTrigger className="w-42 md:w-65">
              <div className="font-medium text-md md:text-lg md:px-3 cursor-pointer">
                {selectedBranch?.name?.slice(0, 17) || "Select Branch"}
              </div>
            </SelectTrigger>
            <SelectContent className="w-56 md:w-65 max-h-[600px] overflow-y-auto">
              <SelectGroup className="flex flex-col gap-2">
                {/* Active Branches */}
                {organizationBranches?.map((branch) => (
                  <SelectItem
                    key={branch.id}
                    value={branch.id.toString()}
                    className={cn(
                      selectedBranchId === branch.id &&
                        "bg-foreground focus:bg-foreground focus:hover:bg-foreground/80 text-background focus:text-background"
                      // (!branch.active) && 'opacity-60 ',
                    )}
                  >
                    <div className="flex flex-col gap-1 px-1 md:px-3  py-2 cursor-pointer">
                      {/* Branch Name: medium and Bigger */}
                      <p className="text-lg font-medium ">{branch.name}</p>
                      {/* Branch Address: Below the Name */}
                      <p className="text-sm">{branch.address}</p>
                      <div className="flex gap-4">
                        {!branch.active && (
                          <Badge variant="destructive">Inactive</Badge>
                        )}
                      </div>
                    </div>
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      ) : (
        <div>No branches found</div>
      )}
    </>
  );
};

export default BranchSwitcher;
