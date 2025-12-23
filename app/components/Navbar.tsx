"use client";

import BranchSwitcher from "@/components/layout/BranchSwitcher";
import { useAuth } from "@/contexts/AuthContext";
import OrganizationSwitcher from "@/components/layout/OrganizationSwitcher";
import { UserRole } from "@/data/enum";

interface NavbarProps {
  onMenuClick?: () => void;
}

export default function Navbar({ onMenuClick }: NavbarProps) {
  const { logout, user } = useAuth();
  const role = user?.roles?.[0].role;

  console.log(user, "user");

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          {/* Mobile Menu Button */}
          <button
            onClick={onMenuClick}
            className="lg:hidden mr-4 text-gray-600 hover:text-gray-900 focus:outline-none"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>

          <h1 className="text-xl font-bold text-gray-800">
            MEDIST<span className="text-blue-600">A</span>CK
          </h1>
        </div>

        <div className="flex items-center space-x-4">
          {role === UserRole.ADMIN && (
            <>
              <OrganizationSwitcher />
            </>
          )}
          <BranchSwitcher />
          <div className="text-sm text-gray-600">Welcome, {user?.name}</div>
          <button
            onClick={logout}
            className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors focus:ring-2 focus:ring-red-500 focus:ring-offset-2 outline-none"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
