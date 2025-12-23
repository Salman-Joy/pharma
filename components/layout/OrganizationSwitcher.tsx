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
  organizationsAtom,
  selectedOrganizationIdAtom,
  selectedOrganizationAtom,
} from "@/atoms/organization";

const OrganizationSwitcher = () => {
  const [organizations] = useAtom(organizationsAtom);
  const [selectedOrganizationId, setSelectedOrganizationId] = useAtom(
    selectedOrganizationIdAtom
  );
  const [selectedOrganization] = useAtom(selectedOrganizationAtom);
  const { switchOrganization } = useAuth();

  const handleChange = async (value: string) => {
    await switchOrganization(value);
  };

  return (
    <div>
      <Select value={selectedOrganizationId || ""} onValueChange={handleChange}>
        <SelectTrigger className="w-42 md:w-65">
          <div className="font-medium text-md md:text-lg md:px-3 cursor-pointer">
            {selectedOrganization?.name?.slice(0, 17) || "Select Organization"}
          </div>
        </SelectTrigger>
        <SelectContent className="w-56 md:w-65 max-h-[600px] overflow-y-auto">
          <SelectGroup className="flex flex-col gap-2">
            {/* Organizations */}
            {organizations?.map((organization) => (
              <SelectItem
                key={organization.id}
                value={organization.id}
                className={cn(
                  selectedOrganizationId === organization.id &&
                    "bg-slate-100 hover:bg-slate-200 focus:bg-slate-100"
                )}
              >
                <div className="flex flex-col gap-1 px-1 md:px-3 py-2 cursor-pointer">
                  {/* Organization Name: medium and Bigger */}
                  <p className="text-lg font-medium">{organization.name}</p>
                  {/* Organization Address: Below the Name */}
                  <p className="text-sm">{organization.address}</p>
                  <div className="flex gap-4">
                    {/* Organization Type Badge */}
                    <Badge variant="outline">{organization.type}</Badge>
                    {organization.status !== "active" && (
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
  );
};

export default OrganizationSwitcher;
