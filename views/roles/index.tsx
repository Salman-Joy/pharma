"use client";

import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/apis/api";

import {
  PharmaRole,
  PharmaPermission,
} from "@/types/rbac";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  MultiSelect,
  MultiSelectContent,
  MultiSelectGroup,
  MultiSelectItem,
  MultiSelectTrigger,
  MultiSelectValue,
} from "@/components/ui/multi-select";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Edit, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { PermissionsResponse } from "../permissions";
import { useAuth } from "@/hooks/useAuth";

// Import your centralized permission utils
import {
  getCategoryStyle,
  getPermissionDescription,
  getPermissionCategory,
  formatPermissionLabel,
} from "@/rbac/permissions";

/* ----------------------------------------------------------
    Badge component with HIGH-CONTRAST ACCESSIBLE STYLING
    + tooltip shown ABOVE the badge
---------------------------------------------------------- */
const PermissionBadge = ({
  children,
  category,
  permissionKey,
}: {
  children: React.ReactNode;
  category: string;
  permissionKey: string;
}) => {
  const base =
    "inline-flex items-center rounded-md text-xs px-2 py-1 mr-1 mb-1 border cursor-help relative group";

  const categoryClass = getCategoryStyle(category);
  const description = getPermissionDescription(permissionKey);

  return (
    <span className={`${base} ${categoryClass}`}>
      {children}

      {/* Tooltip ABOVE the badge */}
      <span
        className="
          absolute left-1/2 -translate-x-1/2 bottom-full mb-1
          hidden group-hover:block whitespace-pre-wrap
          bg-black text-white text-xs px-2 py-1 rounded shadow-lg z-50
          w-max max-w-[260px]
        "
      >
        {description}
      </span>
    </span>
  );
};

export default function RolesPage() {
  const { selectedOrganizationId } = useAuth();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<PharmaRole | null>(null);

  const [formData, setFormData] = useState({
    role_name: "",
    permission_ids: [] as number[],
  });

  const queryClient = useQueryClient();

  /* ----------------------------------------------------------
      Fetch Pharmacy PERMISSIONS
  ---------------------------------------------------------- */
  const { data: permissionsData } = useQuery<PermissionsResponse>({
    queryKey: ["pharmacy-permissions", "for-roles", 200],
    queryFn: async () => {
      const res = await api.get<PermissionsResponse>(
        "/api/pharmacy/rbac/permissions",
        {
          params: { page: 1, pageSize: 200 },
          cacheBust: true,
        }
      );
      return res;
    },
  });

  /* ----------------------------------------------------------
      Group permissions by category for accordion UI
  ---------------------------------------------------------- */
  const groupedPermissions = useMemo(() => {
    const groups: Record<string, any[]> = {};

    (permissionsData?.pharmacy_permissions || []).forEach((p) => {
      const category = getPermissionCategory(p.name);
      if (!groups[category]) groups[category] = [];
      groups[category].push(p);
    });

    return groups;
  }, [permissionsData]);

  /* ----------------------------------------------------------
      Fetch ROLES
  ---------------------------------------------------------- */
  const {
    data: rolesData,
    isLoading,
    error,
  } = useQuery<RolesResponse>({
    queryKey: ["pharmacy-roles", selectedOrganizationId],
    queryFn: async () => {
      const res = await api.get<RolesResponse>(
        `/api/pharmacy/rbac/roles?organization_id=${selectedOrganizationId}`
      );
      return res;
    },
  });

  const roles = rolesData?.pharmacy_roles || [];

  /* ----------------------------------------------------------
      Build permission id => name map
  ---------------------------------------------------------- */
  const permissionNameById = useMemo(
    () =>
      new Map(
        (permissionsData?.pharmacy_permissions || []).map((p) => [p.id, p.name])
      ),
    [permissionsData]
  );

  /* ----------------------------------------------------------
      Mutations: CREATE / UPDATE / DELETE
  ---------------------------------------------------------- */
  const createRoleMutation = useMutation({
    mutationFn: async (roleData: PharmaRole) =>
      api.post("/api/pharmacy/rbac/roles", roleData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pharmacy-roles"] });
      setIsCreateModalOpen(false);
      setFormData({ role_name: "", permission_ids: [] });
      toast.success("Role created successfully");
    },
  });

  const updateRoleMutation = useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: number;
      data: PharmaRole;
    }) => api.put(`/api/pharmacy/rbac/roles/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pharmacy-roles"] });
      setIsEditModalOpen(false);
      setEditingRole(null);
      setFormData({ role_name: "", permission_ids: [] });
      toast.success("Role updated successfully");
    },
  });

  const deleteRoleMutation = useMutation({
    mutationFn: async (id: number) =>
      api.delete(`/api/pharmacy/rbac/roles/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pharmacy-roles"] });
      toast.success("Role deleted successfully");
    },
  });

  /* ----------------------------------------------------------
      Modal Form Submit Handlers
  ---------------------------------------------------------- */
  const handleCreateRole = () => {
    if (!formData.role_name.trim()) {
      toast.error("Role name is required");
      return;
    }

    createRoleMutation.mutate({
      role_name: formData.role_name.trim(),
      organization_id: selectedOrganizationId!,
      permission_ids: formData.permission_ids,
    });
  };

  const handleEditRole = () => {
    if (!editingRole || !formData.role_name.trim()) {
      toast.error("Role name is required");
      return;
    }

    updateRoleMutation.mutate({
      id: editingRole.id,
      data: {
        role_name: formData.role_name.trim(),
        permission_ids: formData.permission_ids,
      },
    });
  };

  /* ----------------------------------------------------------
      Helper: Render accordion-based permission selector
  ---------------------------------------------------------- */
  const renderPermissionsAccordion = () => (
    <MultiSelect
      values={formData.permission_ids.map((id) => id.toString())}
      onValuesChange={(values) =>
        setFormData({
          ...formData,
          permission_ids: values
            .map((v) => parseInt(v))
            .filter((n) => !isNaN(n)),
        })
      }
    >
      <MultiSelectTrigger className="w-full">
        <MultiSelectValue placeholder="Select permissions..." />
      </MultiSelectTrigger>

      <MultiSelectContent className="max-h-[350px] overflow-y-auto">
        <Accordion type="multiple">
          {Object.entries(groupedPermissions).map(([category, items]) => (
            <AccordionItem key={category} value={category}>
              <AccordionTrigger className="capitalize py-2">
                {category.replace(/_/g, " ")}
              </AccordionTrigger>

              <AccordionContent>
                <MultiSelectGroup>
                  {items.map((p: any) => (
                    <MultiSelectItem key={p.id} value={p.id.toString()}>
                      {formatPermissionLabel(p.name)}
                    </MultiSelectItem>
                  ))}
                </MultiSelectGroup>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </MultiSelectContent>
    </MultiSelect>
  );

  /* ----------------------------------------------------------
      Loading & Error UI
  ---------------------------------------------------------- */
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Button
          onClick={() =>
            queryClient.invalidateQueries({ queryKey: ["pharmacy-roles"] })
          }
        >
          Retry
        </Button>
      </div>
    );
  }

  /* ----------------------------------------------------------
      Final Render
  ---------------------------------------------------------- */
  return (
    <div className="p-6">

      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Roles Management</h1>

        <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Role
            </Button>
          </DialogTrigger>

          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Role</DialogTitle>
            </DialogHeader>

            <div className="grid gap-4 py-4">
              <div>
                <Label>Role Name</Label>
                <Input
                  value={formData.role_name}
                  onChange={(e) =>
                    setFormData({ ...formData, role_name: e.target.value })
                  }
                />
              </div>

              <div>
                <Label>Permissions</Label>
                {renderPermissionsAccordion()}
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateRole}>
                Create Role
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* TABLE */}
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-center px-4 min-w-[200px]">Role Name</TableHead>
              <TableHead className="text-center px-4">Permissions</TableHead>
              <TableHead className="text-center px-4 w-[160px]">Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {roles.length === 0 ? (
              <TableRow>
                <TableCell colSpan={3} className="text-center py-8">
                  No roles found.
                </TableCell>
              </TableRow>
            ) : (
              roles.map((role) => (
                <TableRow key={role.id}>
                  {/* ROLE NAME */}
                  <TableCell className="text-center px-4 font-medium">
                    {role.role_name}
                  </TableCell>

                  {/* PERMISSIONS */}
                  <TableCell className="px-4">
                    <div className="flex flex-wrap justify-center gap-1">
                      {role.permission_ids.map((id) => {
                        const name = permissionNameById.get(id);
                        if (!name) return null;
                        const category = getPermissionCategory(name);

                        return (
                          <PermissionBadge
                            key={id}
                            category={category}
                            permissionKey={name}
                          >
                            {formatPermissionLabel(name)}
                          </PermissionBadge>
                        );
                      })}
                    </div>
                  </TableCell>

                  {/* ACTIONS */}
                  <TableCell className="text-center">
                    <div className="flex justify-center gap-2">
                      <Button variant="outline" size="sm" onClick={() => {
                        setEditingRole(role);
                        setFormData({
                          role_name: role.role_name,
                          permission_ids: role.permission_ids,
                        });
                        setIsEditModalOpen(true);
                      }}>
                        <Edit className="h-4 w-4" />
                      </Button>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => deleteRoleMutation.mutate(role.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* EDIT ROLE MODAL */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Role</DialogTitle>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div>
              <Label>Role Name</Label>
              <Input
                value={formData.role_name}
                onChange={(e) =>
                  setFormData({ ...formData, role_name: e.target.value })
                }
              />
            </div>

            <div>
              <Label>Permissions</Label>
              {renderPermissionsAccordion()}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleEditRole}>
              Update Role
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}