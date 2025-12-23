"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/apis/api";
import SuccessToast from "@/app/components/SuccessToast";
import ErrorToast from "@/app/components/ErrorToast";
import { useAuth } from "@/hooks/useAuth";
import { assignUserRole } from "@/apis/rbac"; // We will use this to assign roles

interface UserModalProps {
  organizationId: string;
  onUserAdded?: () => void;
}

interface FormData {
  mobile: string;
  password: string;
  name: string;
  designation: string;
}

export default function UserModal({
  organizationId,
  onUserAdded,
}: UserModalProps) {
  const { selectedBranchId } = useAuth(); // ✅ branch pulled from context
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    mobile: "",
    password: "",
    name: "",
    designation: "",
  });
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [successToast, setSuccessToast] = useState({ show: false, message: "" });
  const [errorToast, setErrorToast] = useState({ show: false, message: "" });
  const [adminExists, setAdminExists] = useState(false);
  const [pharmacyExists, setPharmacyExists] = useState(false);
  const [adminUserId, setAdminUserId] = useState<string | null>(null);

  const resetForm = () => {
    setFormData({ mobile: "", password: "", name: "", designation: "" });
    setErrors({});
    setAdminExists(false);
    setPharmacyExists(false);
    setAdminUserId(null);
  };

  const isValidMobileForCheck = (mobile: string) => /^\d{11}$/.test(mobile.trim());

  const checkUserExistence = async (mobile: string) => {
    if (!isValidMobileForCheck(mobile)) {
      setAdminExists(false);
      setPharmacyExists(false);
      setAdminUserId(null);
      return;
    }
    setChecking(true);
    try {
      // Central Admin check
      try {
        const r = await api.post<{ id: string }>(
          "/api/auth/admin/get-user-by-mobile-no",
          { mobile_no: mobile.trim() }
        );
        setAdminExists(true);
        setAdminUserId(r.id ?? null);
      } catch {
        setAdminExists(false);
        setAdminUserId(null);
      }

      // Pharmacy check (org-based)
      try {
        await api.get(
          `/api/pharmacy/rbac/pharmacy-users/mobile/${mobile.trim()}?organization_id=${organizationId}`
        );
        setPharmacyExists(true);
      } catch {
        setPharmacyExists(false);
      }
    } finally {
      setChecking(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!organizationId) {
      setErrorToast({
        show: true,
        message: "No organization selected. Please select one first.",
      });
      return;
    }
    if (!selectedBranchId) {
      setErrorToast({
        show: true,
        message: "No branch selected. Please select one first.",
      });
      return;
    }

    setLoading(true);
    try {
      await checkUserExistence(formData.mobile);
      if (adminExists && pharmacyExists) {
        setErrorToast({ show: true, message: "User already exists." });
        return;
      }

      let userId = adminUserId;
      const mobileNo = formData.mobile.trim();

      // Step 1: create central user if missing
      if (!adminExists) {
        const created = await api.post<{ id: string }>(
          "/api/auth/admin/create-user",
          { mobile_no: mobileNo, password: formData.password.trim() }
        );
        userId = created.id;
      }

      // Step 2: create Pharmacy user (org + branch aware)
      await api.post("/api/pharmacy/rbac/pharmacy-users", {
        mobile_no: mobileNo,
        user_id: userId,
        name: formData.name.trim(),
        designation: formData.designation,
        organization_id: organizationId,
      });

      // Step 3: (Optional future) automatically assign default branch role
      const rolePayload = {
        user_id: userId,
        branch_id: selectedBranchId,
        role_name: "pharmacy_user", // default role for pharmacy users
      };
      await assignUserRole(rolePayload);

      setSuccessToast({ show: true, message: "User created successfully!" });
      resetForm();
      setIsOpen(false);
      onUserAdded?.();
    } catch (error: any) {
      console.error(error);
      setErrorToast({
        show: true,
        message: error?.response?.data?.message || "Failed to create user.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));

    if (field === "mobile") {
      setAdminExists(false);
      setPharmacyExists(false);
      setAdminUserId(null);
      const next = value.trim();
      if (isValidMobileForCheck(next)) void checkUserExistence(next);
    }
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button>Add User</Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Add New User</DialogTitle>
            <DialogDescription>
              Create a new user account and link it to this organization.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Mobile */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Mobile Number *</label>
              <Input
                type="tel"
                placeholder="Enter mobile number"
                value={formData.mobile}
                onChange={(e) => handleInputChange("mobile", e.target.value)}
              />
              {checking && (
                <p className="text-sm text-muted-foreground">Checking user…</p>
              )}
              {!checking && isValidMobileForCheck(formData.mobile) && (
                <>
                  {pharmacyExists ? (
                    <p className="text-sm text-amber-600">
                      Already exists in Pharmacy.
                    </p>
                  ) : adminExists ? (
                    <p className="text-sm text-muted-foreground">
                      Central user exists. Ready to add to Pharmacy.
                    </p>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      New user. Enter password to create account.
                    </p>
                  )}
                </>
              )}
            </div>

            {/* Password (only for new users) */}
            {!adminExists && !pharmacyExists && (
              <div className="space-y-2">
                <label className="text-sm font-medium">Password *</label>
                <Input
                  type="password"
                  placeholder="Enter password"
                  value={formData.password}
                  onChange={(e) => handleInputChange("password", e.target.value)}
                />
              </div>
            )}

            {/* Name */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Name *</label>
              <Input
                type="text"
                placeholder="Enter full name"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
              />
            </div>

            {/* Designation */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Designation *</label>
              <Input
                type="text"
                placeholder="Enter designation"
                value={formData.designation}
                onChange={(e) => handleInputChange("designation", e.target.value)}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsOpen(false)}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? "Creating..." : "Create User"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <SuccessToast
        message={successToast.message}
        isVisible={successToast.show}
        onClose={() => setSuccessToast({ show: false, message: "" })}
      />
      <ErrorToast
        message={errorToast.message}
        isVisible={errorToast.show}
        onClose={() => setErrorToast({ show: false, message: "" })}
      />
    </>
  );
}