"use client";

import React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import RolesPage from "@/views/roles/index";
import PermissionsPage from "@/views/permissions/index";

const RolesPermission = () => {
  return (
    <div className="container mx-auto p-6">
      <Tabs defaultValue="roles" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="roles">Roles</TabsTrigger>
          <TabsTrigger value="permissions">Permissions</TabsTrigger>
        </TabsList>

        <TabsContent value="roles" className="mt-6">
          <RolesPage />
        </TabsContent>

        <TabsContent value="permissions" className="mt-6">
          <PermissionsPage />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default RolesPermission;
