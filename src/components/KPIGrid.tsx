"use client";

import React, { useEffect, useMemo, useState } from "react";
import { StatTile } from "@/components/StatTile";
import { plural } from "@/lib/utils";
import TotalEmployeeCard from "./TotalEmployeeCard";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchDepartments } from "@/store/slices/organizationSlice";
import { fetchPayrollRuns } from "@/store/slices/payrollSlice";
import { useHrLeaves } from "@/hooks/useHrLeaves";
import { useFeature } from "@/lib/features";
import { LG_COLS } from "@/lib/grid";
import type { PayrollRun } from "@/types/payroll.types";

const LOAD_FAILED = "Could not load. Refresh to try again.";

const KPIGrid: React.FC = () => {
  const dispatch = useAppDispatch();
  const payrollOn = useFeature("payroll");
  const leaveOn = useFeature("leave");

  // Real departments data
  const { departments, isLoading: deptsLoading, error: deptsError } = useAppSelector((s) => s.organization);
  useEffect(() => {
    dispatch(fetchDepartments({ page: 1, limit: 100 }));
  }, [dispatch]);

  const [runs, setRuns] = useState<PayrollRun[]>([]);
  const [runsLoading, setRunsLoading] = useState(true);
  const [runsFailed, setRunsFailed] = useState(false);
  useEffect(() => {
    if (!payrollOn) return;
    dispatch(fetchPayrollRuns({ page: 1, limit: 20 }))
      .unwrap()
      .then((result) => setRuns(result.items))
      .catch(() => setRunsFailed(true))
      .finally(() => setRunsLoading(false));
  }, [dispatch, payrollOn]);

  // Only the server's total is needed, so one row is enough.
  const { pagination: leavesPagination, error: leavesError } = useHrLeaves({ status: "pending", limit: 1 }, leaveOn);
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
    : runsFailed
      ? LOAD_FAILED
      : activePayrollRun
      ? `Status: ${activePayrollRun.status.replace("_", " ")}`
      : "No active payroll run";

  return (
    <div className="w-full mx-auto space-y-6 sm:space-y-8">

      {/* KPI Cards Row - Zoom Stable Grid */}
      <div className={`stagger-in grid grid-cols-2 ${LG_COLS[2 + Number(payrollOn) + Number(leaveOn)]} gap-3 sm:gap-6 items-start lg:items-stretch`}>
        {/* Total Employees - Donut Chart */}
        <TotalEmployeeCard />

        {/* Departments Count */}
        <StatTile
          label="Departments Count"
          value={deptsLoading || deptsError ? "—" : departments.length}
          hint={deptsLoading ? "Loading…" : deptsError ? LOAD_FAILED : plural(departments.length, "department")}
          href="/admin/organization"
        />

        {/* Current Payroll Cycle */}
        {payrollOn && (
          <StatTile
            label="Current Payroll Cycle"
            value={runsLoading ? "—" : payrollCycleLabel}
            hint={payrollCycleDescription}
            href="/admin/payroll"
          />
        )}

        {/* Leave Requests */}
        {leaveOn && (
          <StatTile
            label="Leave Requests"
            value={leavesPagination?.total ?? "—"}
            hint={leavesError ? LOAD_FAILED : leavesPagination ? "Pending approval" : "Loading…"}
            href="/admin/leave-requests"
          />
        )}
      </div>
    </div>
  );
};

export default KPIGrid;
