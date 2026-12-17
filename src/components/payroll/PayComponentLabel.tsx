import React from "react";
import { Badge } from "@/components/ui/badge";
import { componentValueLabel, DEDUCTION_SUFFIX } from "@/lib/pay-components";
import type { Allowance } from "@/types/payroll.types";

interface PayComponentLabelProps {
  component: Pick<Allowance, "name" | "kind" | "amount" | "percentage" | "is_active">;
}

export function PayComponentLabel({ component }: PayComponentLabelProps) {
  return (
    <>
      {component.name} <span className="text-muted-foreground">{componentValueLabel(component)}</span>
      {component.kind === "deduction" && <span className="text-muted-foreground">{DEDUCTION_SUFFIX}</span>}
      {!component.is_active && <Badge variant="secondary" className="ml-2">Inactive</Badge>}
    </>
  );
}
