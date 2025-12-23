"use client";

import React, { createContext, useContext } from "react";
import { ORGANIZATION_ID } from "@/utils/constants";

type OrgContextType = {
  organizationId: string;
};

const OrganizationContext = createContext<OrgContextType | null>(null);

export const OrganizationProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  return (
    <OrganizationContext.Provider
      value={{ organizationId: ORGANIZATION_ID }}
    >
      {children}
    </OrganizationContext.Provider>
  );
};

export const useOrganization = () => {
  const ctx = useContext(OrganizationContext);
  if (!ctx) throw new Error("OrganizationContext missing");
  return ctx;
};