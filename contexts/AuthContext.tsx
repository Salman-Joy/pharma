/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useRef,
} from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAtom } from "jotai";
import {
  organizationsAtom,
  selectedOrganizationIdAtom,
  branchesAtom,
  selectedBranchIdAtom,
} from "@/atoms/organization";
import { api } from "@/apis/api";
import {
  getSessionData,
  updateSessionData,
  clearSessionData,
} from "@/utils/sessionUtils";
import { PUBLIC_PATHS } from "@/utils/constants";
import axios from "axios";
import { AuthUser, RolesResponse, RoleDataModel } from "@/types/role";
import { UserLoginResponse, UserProfileResponse } from "@/types/user";
import { OrganizationsResponse } from "@/types/organization";
import { BranchesResponse } from "@/types/branch";

// interface AuthResponse {
//   currentUser: {
//     id: string;
//     name: string;
//     email: string;
//     mobile_no: string;
//   };
// }

interface AuthContextType {
  // Authentication
  isAuthenticated: boolean;
  login: (credentials: {
    mobile_no: string;
    password: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  isLoading: boolean;

  // User data
  user: AuthUser | null;
  fetchUserProfile: () => Promise<void>;

  // Organizations
  organizations: any[];
  selectedOrganizationId: string | null;
  fetchOrganizations: () => Promise<void>;
  switchOrganization: (organizationId: string) => Promise<void>;

  // Branches
  branches: any[];
  selectedBranchId: number | null;
  fetchBranches: (organizationId: string) => Promise<void>;
  switchBranch: (branchId: number) => void;

  // Roles
  roles: RoleDataModel[];
  fetchRoles: (organizationId: string) => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

// Global state for token refresh
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: any) => void;
  reject: (reason?: any) => void;
}> = [];

const processQueue = (error: any) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
    } else {
      resolve(undefined);
    }
  });
  failedQueue = [];
};

const isPublicPath = (path: string): boolean => {
  return PUBLIC_PATHS.includes(path);
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [roles, setRoles] = useState<RoleDataModel[]>([]);

  // Use Jotai atoms for organization and branch state (persisted in localStorage)
  const [organizations, setOrganizations] = useAtom(organizationsAtom);
  const [selectedOrganizationId, setSelectedOrganizationId] = useAtom(
    selectedOrganizationIdAtom
  );
  const [branches, setBranches] = useAtom(branchesAtom);
  const [selectedBranchId, setSelectedBranchId] = useAtom(selectedBranchIdAtom);

  const router = useRouter();
  const currentPath = usePathname();
  const sessionIdRef = useRef<string | null>(null);

  // Initialize session on mount
  useEffect(() => {
    const initAuth = async () => {
      console.log("🔧 AuthContext initializing...");
      const sessionId = localStorage.getItem("sessionId");
      const isAuth = localStorage.getItem("isAuthenticated") === "true";
      const storedRoles = localStorage.getItem("roles");

      console.log("📋 Initial state check:", { sessionId, isAuth });

      if (sessionId) {
        sessionIdRef.current = sessionId;
        console.log("✅ Session ID found:", sessionId);
      }

      if (storedRoles) {
        try {
          const parsedRoles = JSON.parse(storedRoles);
          setRoles(parsedRoles);
          console.log("✅ Roles loaded from storage:", parsedRoles.length);
        } catch (error) {
          console.error("❌ Error parsing stored roles:", error);
        }
      }

      // If we don't think the user is authenticated, don't call /me
      if (!isAuth) {
        console.log("❌ User not authenticated");
        setIsAuthenticated(false);
        setIsLoading(false);
        return;
      }

      try {
        // Validate session & hydrate user from /me
        await fetchUserProfile();
        setIsAuthenticated(true);
        console.log("✅ User profile loaded from /me");
      } catch (error) {
        console.error("❌ Failed to load user from /me, clearing auth", error);
        setIsAuthenticated(false);
        localStorage.removeItem("isAuthenticated");
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const refreshAuth = async () => {
    try {
      // Only call refresh endpoint, do not expect token in response
      const response = await axios.get("/api/auth/refresh-token", {
        withCredentials: true,
      });
      if (response.status === 200) {
        setIsAuthenticated(true);
        // Update session data on successful refresh
        const { userId } = getSessionData() || { userId: "" };
        if (userId) {
          const newSessionId = updateSessionData(userId);
          sessionIdRef.current = newSessionId;
        }
        return true;
      }
      throw new Error("Refresh failed");
    } catch (error) {
      setIsAuthenticated(false);
      throw error;
    }
  };

  // Login function
  const login = async (credentials: {
    mobile_no: string;
    password: string;
  }) => {
    try {
      setIsLoading(true);
      const response = await api.post<UserLoginResponse>(
        "/api/auth/login",
        credentials
      );

      // Store basic user info from login
      setUser({
        id: response.id,
        mobile_no: response.mobile_no,
      });
      setIsAuthenticated(true);
      localStorage.setItem("isAuthenticated", "true");

      // Fetch additional user data
      await fetchUserProfile();
      await fetchOrganizations();

      router.push("/");
    } catch (error) {
      console.error("Login failed:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch user profile (used on login AND on app init)
  const fetchUserProfile = async () => {
    try {
      const response = await api.get<UserProfileResponse[]>(
        "/api/emr/emr-users/me"
      );

      if (!response.length) return;

      const profile = response[0];

      // Map backend profile -> AuthUser
      setUser(() => ({
        // Use user_id from /me as the canonical string id
        id: profile.user_id,
        mobile_no: profile.mobile_no,
        name: profile.name,
        designation: profile.designation,
        branch: profile.branch,
        branch_id: profile.branch_id,
        roles: profile.roles,
        all_permissions: profile.all_permissions,
      }));

      // keep branch in sync with profile
      setSelectedBranchId(profile.branch_id);
    } catch (error) {
      console.error("Failed to fetch user profile:", error);
      throw error; // let callers decide how to handle (e.g. 401)
    }
  };


  // Fetch organizations
  const fetchOrganizations = async () => {
    try {
      const response = await api.get<OrganizationsResponse>(
        "/api/organizations/user"
      );
      setOrganizations(response.organizations);

      // Auto-select first organization if available and no organization is currently selected
      if (response?.organizations?.length > 0 && !selectedOrganizationId) {
        const firstOrg = response.organizations[0];
        setSelectedOrganizationId(firstOrg?.id);
        await fetchBranches(firstOrg?.id);
      }
    } catch (error) {
      console.error("Failed to fetch organizations:", error);
    }
  };

  // Fetch branches for organization
  const fetchBranches = async (organizationId: string) => {
    try {
      const response = await api.get<BranchesResponse>(
        `/api/emr/branches?organization_id=${organizationId}`
      );
      setBranches(response.branches);
      setSelectedBranchId(response.branches[0]?.id);
    } catch (error) {
      console.error("Failed to fetch branches:", error);
    }
  };

  // Switch branch
  const switchBranch = (branchId: number) => {
    setSelectedBranchId(branchId);
  };

  const fetchRoles = async (organizationId: string) => {
    try {
      console.log("🔍 Fetching roles for organization:", organizationId);
      const response = await api.get<RolesResponse>(
        `/api/emr/emr-roles?organization_id=${organizationId}`
      );

      console.log("✅ Roles response:", response);
      setRoles(response.emr_roles);

      // Store roles in localStorage
      localStorage.setItem("roles", JSON.stringify(response.emr_roles));
      console.log(
        "💾 Roles stored in localStorage:",
        response.emr_roles.length
      );
    } catch (error) {
      console.error("❌ Error fetching roles:", error);
      setRoles([]);
    }
  };

  const switchOrganization = async (organizationId: string) => {
    console.log("🔄 Switching organization to:", organizationId);

    setSelectedOrganizationId(organizationId);

    // Clear current branches and roles before fetching new ones
    setBranches([]);
    setRoles([]);
    localStorage.removeItem("roles");

    // Fetch branches and roles for the new organization
    await fetchBranches(organizationId);
    await fetchRoles(organizationId);
  };

  const logout = async () => {
    try {
      await api.post("/api/auth/logout", {} as Record<string, never>);
    } catch (error) {
      console.error("Error logging out:", error);
    } finally {
      // Clear all relevant storage and state
      localStorage.removeItem("isAuthenticated");
      localStorage.removeItem("roles");
      clearSessionData();
      sessionIdRef.current = null;

      // Clear Jotai atoms (this will also clear localStorage due to atomWithStorage)
      setOrganizations([]);
      setBranches([]);
      setSelectedOrganizationId(null);
      setSelectedBranchId(null);

      setIsAuthenticated(false);
      setUser(null);
      setRoles([]);
      router.push("/login");
    }
  };

  useEffect(() => {
    // Setup axios interceptors
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;

        // Only attempt refresh if it's a 401 and not already retrying
        if (error.response?.status === 401 && !originalRequest._retry) {
          if (isRefreshing) {
            return new Promise((resolve, reject) => {
              failedQueue.push({ resolve, reject });
            })
              .then(() => axios(originalRequest))
              .catch((err) => Promise.reject(err));
          }

          originalRequest._retry = true;
          isRefreshing = true;

          try {
            await refreshAuth();
            processQueue(null);
            // Just retry the original request; browser will send the new cookie
            return axios(originalRequest);
          } catch (refreshError) {
            processQueue(refreshError);
            // Only redirect if not on public path and not already on login
            if (!isPublicPath(currentPath || "") && currentPath !== "/login") {
              router.replace("/login");
            }
            return Promise.reject(refreshError);
          } finally {
            isRefreshing = false;
          }
        }
        return Promise.reject(error);
      }
    );

    return () => {
      axios.interceptors.response.eject(interceptor);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPath]);

  return (
    <AuthContext.Provider
      value={{
        // Authentication
        isAuthenticated,
        login,
        logout,
        isLoading,

        // User data
        user,
        fetchUserProfile,

        // Organizations
        organizations,
        selectedOrganizationId,
        fetchOrganizations,
        switchOrganization,

        // Branches
        branches,
        selectedBranchId,
        fetchBranches,
        switchBranch,

        // Roles
        roles,
        fetchRoles,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}