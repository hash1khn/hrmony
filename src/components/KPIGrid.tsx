"use client";

import React, { useEffect, useMemo, useState } from "react";
import { StatTile } from "@/components/StatTile";
import { plural } from "@/lib/utils";
import TotalEmployeeCard from "./TotalEmployeeCard";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchDepartments } from "@/store/slices/organizationSlice";
import { fetchPayrollRuns } from "@/store/slices/payrollSlice";
import { useHrLeaves } from "@/hooks/useHrLeaves";
import type { PayrollRun } from "@/types/payroll.types";

const KPIGrid: React.FC = () => {
  const dispatch = useAppDispatch();

  // Real departments data
  const { departments, isLoading: deptsLoading } = useAppSelector((s) => s.organization);
  useEffect(() => {
    dispatch(fetchDepartments({ page: 1, limit: 100 }));
  }, [dispatch]);

  const [runs, setRuns] = useState<PayrollRun[]>([]);
  const [runsLoading, setRunsLoading] = useState(true);
  useEffect(() => {
    dispatch(fetchPayrollRuns({ page: 1, limit: 20 }))
      .unwrap()
      .then((result) => setRuns(result.items))
      .catch(() => setRuns([]))
      .finally(() => setRunsLoading(false));
  }, [dispatch]);

  // Real pending leave requests count.
  // pagination.total is the authoritative server-side count for all pending leaves.
  // Fall back to rows.length only if pagination is not yet populated.
  const { rows: pendingLeaves, pagination: leavesPagination, isLoading: leavesLoading } = useHrLeaves({ status: "pending", limit: 100 });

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
      <div className="stagger-in grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 items-start lg:items-stretch">
        {/* Total Employees - Donut Chart */}
        <TotalEmployeeCard />

        {/* Departments Count */}
        <StatTile
          label="Departments Count"
          value={deptsLoading ? 0 : departments.length}
          hint={deptsLoading ? "Loading…" : plural(departments.length, "department")}
  href="/admin/organization"
        />

        {/* Current Payroll Cycle */}
        <StatTile
          label="Current Payroll Cycle"
          value={runsLoading ? "—" : payrollCycleLabel}
          hint={payrollCycleDescription}
  href="/admin/payroll"
        />

        {/* Leave Requests */}
        <StatTile
          label="Leave Requests"
          value={leavesLoading ? 0 : leaveCount}
          hint={leavesLoading ? "Loading…" : "Pending approval"}
  href="/admin/leave-requests"
        />
      </div>
    </div>
  );
};

export default KPIGrid;
