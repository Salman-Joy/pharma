'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { api } from '@/apis/api';
import { PUBLIC_PATHS } from '@/utils/constants';

interface Structure {
  id: string;
  role_name: string;
  appointment_structure_id: string;
  organization_id: string;
}

interface InfoType {
  structures: Structure[];
  user_id: string;
  organization_id: string;
  role_names: string[];
}

interface RoleContextType {
  roles: string[];
  loading: boolean;
  error: string | null;
  structures: Structure[];
  userId: string;
  organizationId: string;
  roleNames: string[];
  refreshRoles: (orgId: string) => Promise<void>;
}

const RoleContext = createContext<RoleContextType | undefined>(undefined);

export function RoleProvider({ children }: { children: ReactNode }) {
  console.log('🔧 RoleProvider initializing...');
  
  const [roles, setRoles] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [structures, setStructures] = useState<Structure[]>([]);
  const [userId, setUserId] = useState("");
  const [organizationId, setOrganizationId] = useState("");
  const [roleNames, setRoleNames] = useState<string[]>([]);
  const [isFetching, setIsFetching] = useState(false); // Prevent duplicate calls
  const pathname = usePathname();
  
  console.log('📍 Current pathname:', pathname);

  const fetchRoles = async (orgId: string) => {
    console.log("🔍 fetchRoles called with orgId:", orgId);
    
    // Skip role fetching for public routes
    if (!orgId || PUBLIC_PATHS.includes(pathname || "")) {
      console.log("⏭️ Skipping role fetch - public path or no orgId");
      setLoading(false);
      return;
    }

    // Prevent duplicate calls
    if (isFetching) {
      console.log("⏳ Already fetching roles, skipping duplicate call");
      return;
    }

    // Check if we already have data for this organization
    const cachedOrgId = localStorage.getItem("organizationId");
    if (cachedOrgId === orgId && roles.length > 0) {
      console.log("✅ Using cached role data for organization:", orgId);
      setLoading(false);
      return;
    }

    setIsFetching(true);
    setLoading(true);

    try {
      console.log("📡 Fetching roles for organization:", orgId);
      const res = await api.get<InfoType>(
        `/api/auth/my-info-in-org/${orgId}`
      );
      
      console.log("✅ API Response:", res);
      console.log("🏢 Organization ID from API:", res.organization_id);
      
      // Give all users full access - disable role restrictions
      const allRoles = ["admin", "doctor", "staff", "viewer"]; // All possible roles
      setRoles(allRoles);
      localStorage.setItem("roles", JSON.stringify(allRoles));

      // Set new state values
      setStructures(res.structures || []);
      setUserId(res.user_id || "default-user");
      setOrganizationId(res.organization_id || orgId);
      setRoleNames(allRoles);

      console.log("💾 Storing organizationId in localStorage:", res.organization_id || orgId);

      // Store additional data in localStorage
      localStorage.setItem("structures", JSON.stringify(res.structures || []));
      localStorage.setItem("userId", res.user_id || "default-user");
      localStorage.setItem("organizationId", res.organization_id || orgId);
      localStorage.setItem("roleNames", JSON.stringify(allRoles));

      setError(null);
    } catch (err) {
      console.error("❌ Error fetching roles:", err);
      // Even on error, give full access
      const allRoles = ["admin", "doctor", "staff", "viewer"];
      setRoles(allRoles);
      localStorage.setItem("roles", JSON.stringify(allRoles));
      setStructures([]);
      setUserId("default-user");
      setOrganizationId(orgId);
      setRoleNames(allRoles);
      console.log("🔄 Using fallback organizationId:", orgId);
      setError(null); // Don't show error, just give full access
    } finally {
      setLoading(false);
      setIsFetching(false);
    }
  };

  const refreshRoles = async (orgId: string) => {
    setLoading(true);
    await fetchRoles(orgId);
  };

  useEffect(() => {
    // Skip everything for public routes
    if (PUBLIC_PATHS.includes(pathname || "")) {
      setLoading(false);
      return;
    }

    // Get organization ID from localStorage
    const orgId = localStorage.getItem("selectedOrganizatonId");
    if (orgId) {
      fetchRoles(orgId);
    } else {
      setLoading(false);
    }
  }, [pathname]);

  return (
    <RoleContext.Provider
      value={{
        roles,
        loading,
        error,
        structures,
        userId,
        organizationId,
        roleNames,
        refreshRoles,
      }}
    >
      {children}
    </RoleContext.Provider>
  );
}

export function useRoles() {
  const context = useContext(RoleContext);
  if (context === undefined) {
    throw new Error("useRoles must be used within a RoleProvider");
  }
  return context;
}
