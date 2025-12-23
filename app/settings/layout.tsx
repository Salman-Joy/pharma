"use client";

import { useState } from "react";
import ProtectedRoute from "../components/ProtectedRoute";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { QueryProvider } from "@/contexts/QueryProvider";
import { AuthProvider } from "@/contexts/AuthContext";

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        {/* Fixed Header */}
        <div className="fixed top-0 left-0 right-0 z-40">
          <Navbar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
        </div>

        <div className="flex pt-16">
          {/* Fixed Sidebar */}
          <div className="fixed left-0 top-16 bottom-0 z-30">
            <Sidebar
              isOpen={sidebarOpen}
              onClose={() => setSidebarOpen(false)}
            />
          </div>

          {/* Main Content */}
          <div className="flex-1 lg:ml-64 min-h-screen">
            <div className="p-6">
              <QueryProvider>
                <AuthProvider>{children}</AuthProvider>
              </QueryProvider>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
