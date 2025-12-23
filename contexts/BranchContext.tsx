"use client";

import React, { createContext, useContext, useState } from "react";
import type { Branch } from "@/types/branch";

type BranchContextType = {
  branch: Branch | null;
  setBranch: (b: Branch | null) => void;
};

const BranchContext = createContext<BranchContextType | null>(null);

export const BranchProvider = ({ children }: { children: React.ReactNode }) => {
  const [branch, setBranch] = useState<Branch | null>(null);

  return (
    <BranchContext.Provider value={{ branch, setBranch }}>
      {children}
    </BranchContext.Provider>
  );
};

export const useBranch = (): BranchContextType => {
  const ctx = useContext(BranchContext);
  if (!ctx) throw new Error("BranchContext missing");
  return ctx;
};