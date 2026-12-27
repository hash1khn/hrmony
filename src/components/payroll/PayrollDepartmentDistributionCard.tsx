"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Users } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import PayrollDepartmentCharts from "@/components/payroll/PayrollDepartmentCharts";
import { apiClient } from "@/lib/api";
import { getRange, type DatePreset } from "@/lib/report-range";
import { toErrorMessage } from "@/lib/utils";
import type { PayrollReportSummary } from "@/types/report.types";

const PRESETS: { value: DatePreset; label: string }[] = [
  { value: "this-month", label: "This month" },
  { value: "last-month", label: "Last month" },
  { value: "this-quarter", label: "This quarter" },
  { value: "this-year", label: "This year" },
];

export default function PayrollDepartmentDistributionCard({ className }: { className?: string }) {
  const [preset, setPreset] = useState<DatePreset>("this-year");
  const [rows, setRows] = useState<PayrollReportSummary["by_department"] | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { from, to } = useMemo(() => getRange(preset), [preset]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    apiClient
      .getPayrollReport({ from, to, page: 1, limit: 1 })
      .then((res) => {
        if (!cancelled) setRows((res?.data?.summary as PayrollReportSummary | undefined)?.by_department ?? []);
      })
      .catch((err) => {
        if (!cancelled) {
          setRows(undefined);
          setError(toErrorMessage(err, "Failed to load department payroll"));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [from, to]);

  return (
    <Card className={`frosted-glass hover:shadow-xl transition-all duration-300 ${className ?? ""}`}>
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Payroll by department
            </CardTitle>
            <CardDescription>
              {from} to {to}
            </CardDescription>
          </div>
          <Select value={preset} onValueChange={(v) => setPreset(v as DatePreset)}>
            <SelectTrigger className="w-[160px]" aria-label="Department chart period">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PRESETS.map((p) => (
                <SelectItem key={p.value} value={p.value}>
                  {p.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        <PayrollDepartmentCharts rows={rows} loading={loading} error={error} />
      </CardContent>
    </Card>
  );
}
