import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
const BASE_URL = process.env.BASE_URL || "https://dev.medistack.net";

    return [

      // Authentication APIs
      { source: "/api/auth/login", destination: `${BASE_URL}/api/auth/login` },
      { source: "/api/auth/logout", destination: `${BASE_URL}/api/auth/logout` },
      { source: "/api/auth/currentuser", destination: `${BASE_URL}/api/auth/currentuser` },
      { source: "/api/auth/refresh-token", destination: `${BASE_URL}/api/auth/refresh-token` },
      { source: "/api/auth/my-info-in-org/:id", destination: `${BASE_URL}/api/auth/my-info-in-org/:id` },
      { source: "/api/auth/admin/get-user-by-mobile-no", destination: `${BASE_URL}/api/auth/admin/get-user-by-mobile-no` },
      { source: "/api/auth/admin/create-user", destination: `${BASE_URL}/api/auth/admin/create-user` },

      // Organization APIs
      { source: "/api/organizations/user", destination: `${BASE_URL}/api/organizations/user` },
      { source: "/api/organizations/:path*", destination: `${BASE_URL}/api/organizations/:path*` },
      // Example rewrite for branches API
      { source: "/api/pharmacy/branches", destination: `${BASE_URL}/api/pharmacy/branches` },
      { source: "/api/pharmacy/branches/:id", destination: `${BASE_URL}/api/pharmacy/branches/:id` },
      { source: "/api/pharmacy/branches/:id/logo", destination: `${BASE_URL}/api/pharmacy/branches/:id/logo` },

      // Add similar rewrites for other pharmacy-related endpoints
      { source: "/api/pharmacy/medicines", destination: `${BASE_URL}/api/pharmacy/medicines` },
      { source: "/api/pharmacy/medicines/:id", destination: `${BASE_URL}/api/pharmacy/medicines/:id` },
      { source: "/api/pharmacy/suppliers", destination: `${BASE_URL}/api/pharmacy/suppliers` },
      { source: "/api/pharmacy/suppliers/:id", destination: `${BASE_URL}/api/pharmacy/suppliers/:id` },


      // -------------------- RBAC routes -----------------------
      { source: "/api/pharmacy/rbac/permissions", destination: `${BASE_URL}/api/pharmacy/rbac/permissions` },
      { source: "/api/pharmacy/rbac/permissions/:id", destination: `${BASE_URL}/api/pharmacy/rbac/permissions/:id` },
      { source: "/api/pharmacy/rbac/roles", destination: `${BASE_URL}/api/pharmacy/rbac/roles` },
      { source: "/api/pharmacy/rbac/roles/:id", destination: `${BASE_URL}/api/pharmacy/rbac/roles/:id` },
      { source: "/api/pharmacy/rbac/users", destination: `${BASE_URL}/api/pharmacy/rbac/users` },
      { source: "/api/pharmacy/rbac/users/:id", destination: `${BASE_URL}/api/pharmacy/rbac/users/:id` },
      { source: "/api/pharmacy/rbac/user-roles", destination: `${BASE_URL}/api/pharmacy/rbac/user-roles` },
      { source: "/api/pharmacy/rbac/user-roles/:id", destination: `${BASE_URL}/api/pharmacy/rbac/user-roles/:id` },
      { source: "/api/pharmacy/rbac/user-roles/user/:pharma_user_id/branch/:branch_id", destination: `${BASE_URL}/api/pharmacy/rbac/user-roles/user/:pharma_user_id/branch/:branch_id` },

      // Catch-all dynamic route for any additional pharmacy API endpoints
      { source: "/api/pharmacy/:path*", destination: `${BASE_URL}/api/pharmacy/:path*` },
    ];
  },

  // Optional configurations (images, etc.)
  images: {
    domains: ["s3.brilliant.com.bd", "www.google.com"],
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "s3.brilliant.com.bd", port: "", pathname: "/**" },
    ],
  },

  typescript: { ignoreBuildErrors: true },

  compiler: {
    removeConsole: process.env.NODE_ENV === "production",
  },
};

export default nextConfig;