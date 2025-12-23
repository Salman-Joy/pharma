"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

type SidebarOption = {
  name: string;
  href: string;
};

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();

  // ---------- Menus ----------
  const branchOptions: SidebarOption[] = [
    { name: "Branch Management", href: "/dashboard/branch" },
  ];

  const inventoryOptions: SidebarOption[] = [
    { name: "Stock Overview", href: "/dashboard/inventory-management" },
    { name: "Goods Receipt", href: "/dashboard/inventory-management/goods-receipt" },
    { name: "Stock Adjustment", href: "/dashboard/inventory-management/stock-adjustment" },
  ];

  // ---------- Active helpers ----------
  const isActive = (href: string) => pathname.startsWith(href);

  const isBranchActive = () => branchOptions.some((o) => pathname.startsWith(o.href));
  const isInventoryActive = () => inventoryOptions.some((o) => pathname.startsWith(o.href));

  // ---------- Collapsible states ----------
  const [branchOpen, setBranchOpen] = useState<boolean>(isBranchActive());
  const [inventoryOpen, setInventoryOpen] = useState<boolean>(isInventoryActive());

  const closeOthers = (section: "branch" | "inventory") => {
    if (section !== "branch") setBranchOpen(false);
    if (section !== "inventory") setInventoryOpen(false);
  };

  // ---------- Shared styles ----------
  const topItemBase =
    "flex items-center min-w-0 px-3 py-2.5 rounded-md text-sm transition-colors border-b border-slate-100/70";
  const topItemActive =
    "bg-sky-50 text-sky-900 border-l-2 border-l-sky-500 pl-[0.625rem]";
  const topItemInactive =
    "text-slate-700 hover:bg-white hover:border-slate-200";

  const childItemBase =
    "block px-3 py-2 rounded-md text-sm transition-colors border-b border-slate-100/70";
  const childItemActive = "bg-sky-50 text-sky-900";
  const childItemInactive = "text-slate-700 hover:bg-white";

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/10 z-10 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed lg:sticky top-0 left-0 z-20 w-64 h-screen overflow-y-auto overscroll-contain bg-slate-50 shadow-sm border-r border-slate-200 transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="px-4 py-4">
          {/* Close button only on mobile */}
          <div className="flex items-center justify-end mb-3 lg:hidden">
            <button
              onClick={onClose}
              className="text-slate-500 hover:text-slate-700"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <nav className="space-y-3 text-left">
            {/* Dashboard */}
            <div className="space-y-0">
              <Link
                href="/dashboard"
                className={`${topItemBase} ${isActive("/dashboard") ? topItemActive : topItemInactive}`}
                onClick={onClose}
              >
                <span className="break-words leading-snug text-left">Dashboard</span>
              </Link>
            </div>

            {/* Branch Management */}
            {branchOptions.length > 0 && (
              <div>
                <div className="h-px bg-slate-200/70 my-1" />
                <div className="space-y-1">
                  <button
                    onClick={() =>
                      setBranchOpen((prev) => {
                        const next = !prev;
                        if (next) closeOthers("branch");
                        return next;
                      })
                    }
                    className={`${topItemBase} w-full justify-between ${
                      isBranchActive() ? topItemActive : topItemInactive
                    }`}
                  >
                    <span className="break-words leading-snug text-left">
                      Branch Management
                    </span>
                    <svg
                      className={`w-3.5 h-3.5 flex-shrink-0 transition-transform ${
                        branchOpen ? "rotate-180" : ""
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </button>

                  {branchOpen && (
                    <div className="mt-1 space-y-0.5 pl-3 border-l border-slate-200">
                      {branchOptions.map((option) => {
                        const active = pathname.startsWith(option.href);
                        return (
                          <Link
                            key={option.name}
                            href={option.href}
                            className={`${childItemBase} ${active ? childItemActive : childItemInactive}`}
                            onClick={onClose}
                          >
                            <span className="break-words leading-snug text-left">
                              {option.name}
                            </span>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Inventory Management */}
            {inventoryOptions.length > 0 && (
              <div>
                <div className="h-px bg-slate-200/70 my-1" />
                <div className="space-y-1">
                  <button
                    onClick={() =>
                      setInventoryOpen((prev) => {
                        const next = !prev;
                        if (next) closeOthers("inventory");
                        return next;
                      })
                    }
                    className={`${topItemBase} w-full justify-between ${
                      isInventoryActive() ? topItemActive : topItemInactive
                    }`}
                  >
                    <span className="break-words leading-snug text-left">
                      Inventory Management
                    </span>
                    <svg
                      className={`w-3.5 h-3.5 flex-shrink-0 transition-transform ${
                        inventoryOpen ? "rotate-180" : ""
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </button>

                  {inventoryOpen && (
                    <div className="mt-1 space-y-0.5 pl-3 border-l border-slate-200">
                      {inventoryOptions.map((option) => {
                        const active = pathname.startsWith(option.href);
                        return (
                          <Link
                            key={option.name}
                            href={option.href}
                            className={`${childItemBase} ${active ? childItemActive : childItemInactive}`}
                            onClick={onClose}
                          >
                            <span className="break-words leading-snug text-left">
                              {option.name}
                            </span>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}
          </nav>
        </div>
      </div>
    </>
  );
}