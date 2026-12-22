import React from "react";
import { CheckCircle2, Clock3 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { HrLeaveRequestRow } from "@/types/leave.types";
import { managerNotRequired, showDepartmentHead } from "@/lib/leaveStages";

type StageBadgeVariant = "teamChip" | "teamRow" | "hrChip" | "hrRow";

const SIZE: Record<Exclude<StageBadgeVariant, "hrRow">, string> = {
  teamChip: "text-[12px] px-1.5 py-0",
  teamRow: "text-xs",
  hrChip: "text-[12px] px-1.5 py-0",
};
const DONE = "border-green-500 text-green-700 bg-green-50";
const MUTED = "border-gray-300 text-gray-500 bg-gray-50";
const WAITING = "border-yellow-400 text-yellow-700 bg-yellow-50";
const HR_DONE = "border-green-300 text-green-700 bg-green-50";
const HR_IDLE = "border-gray-300 text-gray-400";
const HR_ROW_DONE = "bg-green-100 text-green-700 border-green-200 hover:bg-green-100";
const HR_ROW_AWAITING = "text-yellow-600 border-yellow-400 bg-yellow-50";

const hrChipIcon = <CheckCircle2 className="w-2.5 h-2.5 mr-0.5" />;

function HrRowApproved() {
  return (
    <Badge className={HR_ROW_DONE}>
      <CheckCircle2 className="w-3 h-3 mr-1" /> Approved
    </Badge>
  );
}

function HrRowPending() {
  return (
    <Badge variant="outline" className="text-gray-400 border-gray-300">
      <Clock3 className="w-3 h-3 mr-1" /> Pending
    </Badge>
  );
}

export function ManagerStageBadge({ request, variant }: { request: HrLeaveRequestRow; variant: StageBadgeVariant }) {
  const approved = request.approvedByManager;
  const notRequired = managerNotRequired(request);
  if (variant === "hrRow") {
    if (approved) return <HrRowApproved />;
    if (notRequired) return <Badge variant="outline" className="text-gray-400 border-gray-300">Not required</Badge>;
    return <HrRowPending />;
  }
  if (variant === "hrChip") {
    return (
      <Badge variant="outline" className={`${SIZE[variant]} ${approved ? HR_DONE : HR_IDLE}`}>
        {hrChipIcon}
        {notRequired ? "Mgr not required" : `Mgr ${approved ? "✓" : "…"}`}
      </Badge>
    );
  }
  const chip = variant === "teamChip";
  const tone = approved ? DONE : notRequired ? MUTED : WAITING;
  const text = approved
    ? chip ? "Mgr ✓ You approved" : "✓ Approved (you)"
    : notRequired
      ? chip ? "Mgr not required" : "Not required"
      : chip ? "Mgr … Awaiting you" : "… Pending your approval";
  return (
    <Badge variant="outline" className={`${SIZE[variant]} ${tone}`}>
      {text}
    </Badge>
  );
}

export function HrStageBadge({ request, variant }: { request: HrLeaveRequestRow; variant: StageBadgeVariant }) {
  const approved = request.approvedByHr;
  if (variant === "hrRow") {
    if (approved) return <HrRowApproved />;
    return (
      <Badge variant="outline" className={HR_ROW_AWAITING}>
        <Clock3 className="w-3 h-3 mr-1" /> Awaiting your decision
      </Badge>
    );
  }
  if (variant === "hrChip") {
    return (
      <Badge variant="outline" className={`${SIZE[variant]} ${approved ? HR_DONE : HR_IDLE}`}>
        {hrChipIcon}
        HR {approved ? "✓" : "…"}
      </Badge>
    );
  }
  return (
    <Badge variant="outline" className={`${SIZE[variant]} ${approved ? DONE : MUTED}`}>
      {variant === "teamChip" ? `HR ${approved ? "✓" : "…"}` : approved ? "✓ Approved" : "… Awaiting"}
    </Badge>
  );
}

export function DepartmentHeadStageBadge({ request, variant }: { request: HrLeaveRequestRow; variant: StageBadgeVariant }) {
  if (!showDepartmentHead(request)) return null;
  const approved = request.approvedByDepartmentHead;
  if (variant === "hrRow") return approved ? <HrRowApproved /> : <HrRowPending />;
  if (variant === "hrChip") {
    return (
      <Badge variant="outline" className={`${SIZE[variant]} ${approved ? HR_DONE : HR_IDLE}`}>
        {hrChipIcon}
        Dept head {approved ? "✓" : "…"}
      </Badge>
    );
  }
  return (
    <Badge variant="outline" className={`${SIZE[variant]} ${approved ? DONE : MUTED}`}>
      {variant === "teamChip" ? `Dept head ${approved ? "✓" : "…"}` : approved ? "✓ Approved" : "… Awaiting"}
    </Badge>
  );
}
