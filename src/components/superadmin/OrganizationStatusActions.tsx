"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { organizationStatusActions, type StatusAction } from "@/lib/organization-status";
import type { OrganizationStatus } from "@/types/organization.types";

interface Props {
  status: OrganizationStatus | undefined;
  idleVariant: "outline" | "default";
  onSelect: (action: StatusAction) => void;
}

export function OrganizationStatusActions({ status, idleVariant, onSelect }: Props) {
  return (
    <>
      {organizationStatusActions(status).map((action) => (
        <Button
          key={action.label}
          size="sm"
          variant={action.target === "inactive" ? "destructive" : idleVariant}
          onClick={() => onSelect(action)}
        >
          {action.label}
        </Button>
      ))}
    </>
  );
}
