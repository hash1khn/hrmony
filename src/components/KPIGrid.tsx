"use client";

import React, { useEffect, useMemo, useState } from "react";
import KPICard from "./KPICard";
import TotalEmployeeCard from "./TotalEmployeeCard";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchDepartments } from "@/store/slices/organizationSlice";
import { fetchPayrollRuns } from "@/store/slices/payrollSlice";
import { useHrLeaves } from "@/hooks/useHrLeaves";
import { useFeature } from "@/lib/features";
import type { PayrollRun } from "@/types/payroll.types";

const LG_COLS: Record<number, string> = { 2: "lg:grid-cols-2", 3: "lg:grid-cols-3", 4: "lg:grid-cols-4" };

const KPIGrid: React.FC = () => {
  const dispatch = useAppDispatch();
  const payrollOn = useFeature("payroll");
  const leaveOn = useFeature("leave");

  // Real departments data
  const { departments, isLoading: deptsLoading } = useAppSelector((s) => s.organization);
  useEffect(() => {
    dispatch(fetchDepartments({ page: 1, limit: 100 }));
  }, [dispatch]);

  const [runs, setRuns] = useState<PayrollRun[]>([]);
  const [runsLoading, setRunsLoading] = useState(true);
  useEffect(() => {
    if (!payrollOn) return;
    dispatch(fetchPayrollRuns({ page: 1, limit: 20 }))
      .unwrap()
      .then((result) => setRuns(result.items))
      .catch(() => setRuns([]))
      .finally(() => setRunsLoading(false));
  }, [dispatch, payrollOn]);

  // Real pending leave requests count.
  // pagination.total is the authoritative server-side count for all pending leaves.
  // Fall back to rows.length only if pagination is not yet populated.
  const { rows: pendingLeaves, pagination: leavesPagination, isLoading: leavesLoading } = useHrLeaves({ status: "pending", limit: 100 }, leaveOn);

  const leaveCount = leavesLoading
    ? "—"
    : (leavesPagination?.total ?? pendingLeaves.length);
  const activePayrollRun = useMemo(() => {
    const now = new Date();
    return runs.find(
      (run) =>
        run.year === now.getFullYear() &&
        run.month === now.getMonth() + 1 &&
        run.status !== "cancelled",
    );
  }, [runs]);
  const payrollCycleLabel = activePayrollRun
    ? new Date(activePayrollRun.year, activePayrollRun.month - 1, 1).toLocaleString("default", {
        month: "short",
        year: "numeric",
      })
    : "—";
  const payrollCycleDescription = runsLoading
    ? "Loading…"
    : activePayrollRun
      ? `Status: ${activePayrollRun.status.replace("_", " ")}`
      : "No active payroll run";

  return (
    <div className="w-full mx-auto space-y-6 sm:space-y-8">

      {/* KPI Cards Row - Zoom Stable Grid */}
      <div className={`grid grid-cols-2 ${LG_COLS[2 + Number(payrollOn) + Number(leaveOn)]} gap-3 sm:gap-6 items-start lg:items-stretch`}>
        {/* Total Employees - Donut Chart */}
        <TotalEmployeeCard />

        {/* Departments Count */}
        <KPICard
          title="Departments Count"
          value={deptsLoading ? 0 : departments.length}
          description={deptsLoading ? "Loading…" : `${departments.length} department${departments.length !== 1 ? "s" : ""}`}
          trend={deptsLoading ? undefined : undefined}
          interactiveImage="departments"
          animationDelay={200}
        />

        {/* Current Payroll Cycle */}
        {payrollOn && (
          <KPICard
            title="Current Payroll Cycle"
            value={runsLoading ? "—" : payrollCycleLabel}
            description={payrollCycleDescription}
            interactiveImage="payroll"
            animationDelay={400}
          />
        )}

        {/* Leave Requests */}
        {leaveOn && (
          <KPICard
            title="Leave Requests"
            value={leavesLoading ? 0 : leaveCount}
            description={leavesLoading ? "Loading…" : "Pending approval"}
            interactiveImage="leave-requests"
            animationDelay={600}
          />
        )}
      </div>
    </div>
  );
};

export default KPIGrid;
