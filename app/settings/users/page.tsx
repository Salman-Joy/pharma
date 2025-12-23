"use client";

import React, { useState } from "react";
import DataTable from "../../components/DataTable";
import UserModal from "../../../components/forms/UserModal";
import { api } from "@/apis/api";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/hooks/useAuth";

interface UserDataModel {
  id: number;
  name: string;
  mobile_no: string;
  designation: string;
  organization_id: string;
}

interface EMRRole {
  id: number;
  role_name: string;
  organization_id: string;
}

interface EMRUserRole {
  id: number;
  emr_user_id: number;
  emr_role_id: number;
  branch_id: number;
}

export default function UsersPage() {
  const { selectedOrganizationId, selectedBranchId } = useAuth();
  const queryClient = useQueryClient();

  // Load EMR users
  const { data: userData, isLoading } = useQuery<{ emr_users: UserDataModel[] }>(
    {
      queryKey: ["emr_users", selectedOrganizationId],
      queryFn: async () => {
        const response = await api.get<{ emr_users: UserDataModel[] }>(
          `/api/emr/emr-users?organization_id=${selectedOrganizationId}`
        );
        return response;
      },
      enabled: !!selectedOrganizationId,
    }
  );

  const users = userData?.emr_users || [];

  // Load available roles
  const { data: availableRoles } = useQuery<{ emr_roles: EMRRole[] }>({
    queryKey: ["emr_roles", selectedOrganizationId],
    queryFn: async () => {
      const response = await api.get<{ emr_roles: EMRRole[] }>(
        `/api/emr/emr-roles?organization_id=${selectedOrganizationId}`
      );
      return response;
    },
    enabled: !!selectedOrganizationId,
  });

  // Modal states
  const [editingUser, setEditingUser] = useState<UserDataModel | null>(null);
  const [selectedRole, setSelectedRole] = useState<string>("");
  const handleCloseRoleModal = () => {
    setEditingUser(null);
    setSelectedRole("");
  };

  // Load roles for this user + branch (handles paginated structure)
  const { data: userRoles } = useQuery<{
    emr_user_roles: EMRUserRole[];
    totalCount: number;
  }>({
    queryKey: ["user_roles", editingUser?.id, selectedBranchId],
    queryFn: async () => {
      if (!editingUser?.id || !selectedBranchId) return { emr_user_roles: [], totalCount: 0 };
      const response = await api.get<{
        emr_user_roles: EMRUserRole[];
        totalCount: number;
      }>(
        `/api/emr/emr-user-roles/user/${editingUser.id}/branch/${selectedBranchId}`
      );
      return response;
    },
    enabled: !!editingUser?.id && !!selectedBranchId,
  });

  // Delete user
  const deleteUserMutation = useMutation({
    mutationFn: async (userId: number) => {
      await api.delete(
        `/api/emr/emr-users/${userId}?organization_id=${selectedOrganizationId}`
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["emr_users", selectedOrganizationId],
      });
    },
  });

  // Assign Role
  const assignRoleMutation = useMutation({
    mutationFn: async ({
      emr_user_id,
      emr_role_id,
      branch_id,
    }: {
      emr_user_id: number;
      emr_role_id: number;
      branch_id: number;
    }) => {
      const payload = { emr_user_id, emr_role_id, branch_id };
      console.log("POST /emr-user-roles", payload);
      return await api.post(`/api/emr/emr-user-roles`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["user_roles", editingUser?.id, selectedBranchId],
      });
      queryClient.invalidateQueries({
        queryKey: ["emr_users", selectedOrganizationId],
      });
      setSelectedRole("");
    },
    onError: (err: any) => {
      console.error("Assign role failed:", err);
      alert(err?.response?.data?.message || "Failed to assign role");
    },
  });

  // Remove role
  const removeRoleMutation = useMutation({
    mutationFn: async ({
      emr_user_id,
      emr_role_id,
      branch_id,
    }: {
      emr_user_id: number;
      emr_role_id: number;
      branch_id: number;
    }) => {
      return await api.delete(
        `/api/emr/emr-user-roles/user/${emr_user_id}/role/${emr_role_id}/branch/${branch_id}`
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["user_roles", editingUser?.id, selectedBranchId],
      });
    },
    onError: (err: any) => {
      console.error("Remove role failed:", err);
      alert(err?.response?.data?.message || "Failed to remove role");
    },
  });

  // Helpers
  const handleDeleteUser = (id: number) => {
    if (window.confirm("Delete this user?")) deleteUserMutation.mutate(id);
  };

  const handleEditRoles = (user: UserDataModel) => {
    setEditingUser(user);
    setSelectedRole("");
  };

  const handleAssignRole = () => {
    if (!editingUser?.id || !selectedBranchId || !selectedRole) return;
    assignRoleMutation.mutate({
      emr_user_id: editingUser.id,
      emr_role_id: parseInt(selectedRole, 10),
      branch_id: selectedBranchId,
    });
  };

  const handleRemoveRole = (roleId: number) => {
    if (!editingUser?.id || !selectedBranchId) return;
    removeRoleMutation.mutate({
      emr_user_id: editingUser.id,
      emr_role_id: roleId,
      branch_id: selectedBranchId,
    });
  };

  // Columns
  const columns = [
    { key: "id", label: "ID", width: "w-16" },
    { key: "name", label: "Name" },
    { key: "mobile_no", label: "Mobile No" },
    { key: "designation", label: "Designation" },
    {
      key: "actions",
      label: "Actions",
      render: (_: string, row: UserDataModel) => (
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => handleEditRoles(row)}>
            Manage Roles
          </Button>
          <Button
            variant="destructive"
            size="sm"
            disabled={deleteUserMutation.isPending}
            onClick={() => handleDeleteUser(row.id)}
          >
            Delete
          </Button>
        </div>
      ),
    },
  ];

  const handleUserAdded = () => {
    queryClient.invalidateQueries({
      queryKey: ["emr_users", selectedOrganizationId],
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-800">
          User Management
        </h1>
        {selectedOrganizationId && (
          <UserModal
            organizationId={String(selectedOrganizationId)}
            onUserAdded={handleUserAdded}
          />
        )}
      </div>

      {isLoading ? (
        <div className="text-center text-gray-500 py-6">Loading users...</div>
      ) : (
        <DataTable columns={columns as any} data={users as any} />
      )}

      {/* =================== Role Management Modal =================== */}
      <Dialog open={!!editingUser} onOpenChange={handleCloseRoleModal}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              Manage Roles for {editingUser?.name}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            {/* Assigned Roles */}
            <div>
              <h4 className="font-medium mb-2">Assigned Roles:</h4>
              {userRoles?.emr_user_roles?.length ? (
                <div className="flex flex-wrap gap-2">
                  {userRoles.emr_user_roles.map((r) => {
                    const roleName =
                      availableRoles?.emr_roles?.find(
                        (role) => role.id === r.emr_role_id
                      )?.role_name || `Role #${r.emr_role_id}`;
                    return (
                      <div
                        key={r.id}
                        className="flex items-center gap-2 bg-blue-50 border border-blue-200 text-blue-800 rounded-full px-3 py-1"
                      >
                        <span className="text-sm font-medium">{roleName}</span>
                        <button
                          onClick={() => handleRemoveRole(r.emr_role_id)}
                          className="text-xs text-red-500 hover:text-red-700"
                          title="Remove role"
                        >
                          ✕
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-gray-500 text-sm">No roles assigned yet.</p>
              )}
            </div>

            {/* Add New Role */}
            <div className="border-t border-gray-200 pt-4">
              <label className="block text-sm font-medium mb-2">
                Add New Role:
              </label>
              {availableRoles?.emr_roles ? (
                <Select
                  value={selectedRole}
                  onValueChange={setSelectedRole}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a role to add..." />
                  </SelectTrigger>
                  <SelectContent>
                    {availableRoles.emr_roles
                      .filter(
                        (r) =>
                          !userRoles?.emr_user_roles?.some(
                            (ur) => ur.emr_role_id === r.id
                          )
                      )
                      .map((r) => (
                        <SelectItem key={r.id} value={String(r.id)}>
                          {r.role_name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              ) : (
                <div className="text-gray-500 text-sm">Loading roles…</div>
              )}
            </div>
          </div>

          <DialogFooter className="pt-4">
            <DialogClose asChild>
              <Button variant="outline">Close</Button>
            </DialogClose>
            <Button
              onClick={handleAssignRole}
              disabled={!selectedRole || assignRoleMutation.isPending}
            >
              {assignRoleMutation.isPending ? "Assigning..." : "Add Role"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}