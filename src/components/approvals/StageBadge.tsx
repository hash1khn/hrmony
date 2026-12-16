import React from "react";
import { Badge } from "@/components/ui/badge";
import { stageLabel } from "@/lib/approvals";
import type { ApprovalStage } from "@/types/approval.types";

export function StageBadge({ stage, className = "" }: { stage: ApprovalStage; className?: string }) {
  return (
    <Badge variant="outline" className={`w-fit ${stage.status === "approved" ? "text-chart-2" : "text-chart-5"} ${className}`}>
      {stageLabel(stage.stage)}: {stage.status}
    </Badge>
  );
}
