"use client";

import React from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatMoney } from "@/lib/approvals";
import { plural } from "@/lib/utils";
import type { PayrollReportSummary } from "@/types/report.types";

type Props = {
  rows?: PayrollReportSummary["by_department"];
  loading?: boolean;
  error?: string | null;
};

type Datum = {
  id: number | null;
  name: string;
  net: number;
  headcount: number;
  net_salary: string;
  gross_total: string;
};

const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
const shortName = (v: string) => (v.length > 22 ? v.slice(0, 21) + "..." : v);
const tick = { fill: "hsl(var(--muted-foreground))", fontSize: 11 };

export function departmentChartData(rows: PayrollReportSummary["by_department"]): Datum[] {
  return [...rows]
    .sort((a, b) => Number(b.net_salary) - Number(a.net_salary))
    .map((r) => ({
      id: r.department_id,
      name: r.department_name,
      net: Number(r.net_salary),
      headcount: r.headcount,
      net_salary: r.net_salary,
      gross_total: r.gross_total,
    }));
}

function DepartmentTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload: Datum }> }) {
  if (!active || !payload || payload.length === 0) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-background/95 backdrop-blur-sm border border-border rounded-lg p-3 shadow-lg">
      <p className="font-semibold text-foreground mb-2">{d.name}</p>
      <div className="space-y-1 text-sm">
        <p>Net {formatMoney(d.net_salary)}</p>
        <p>Gross {formatMoney(d.gross_total)}</p>
        <p>{plural(d.headcount, "employee")}</p>
      </div>
    </div>
  );
}

function DepartmentBars({
  title,
  data,
  dataKey,
  fill,
  integer,
}: {
  title: string;
  data: Datum[];
  dataKey: "net" | "headcount";
  fill: string;
  integer?: boolean;
}) {
  return (
    <div className="min-w-0">
      <p className="text-sm font-medium mb-2">{title}</p>
      <ResponsiveContainer width="100%" height={Math.max(160, data.length * 32 + 40)}>
        <BarChart layout="vertical" data={data} margin={{ top: 4, right: 16, left: 8, bottom: 4 }}>
          <CartesianGrid horizontal={false} strokeDasharray="3 3" stroke="hsl(var(--muted-foreground) / 0.3)" />
          <XAxis
            type="number"
            axisLine={false}
            tickLine={false}
            tick={tick}
            allowDecimals={integer ? false : undefined}
            tickFormatter={integer ? undefined : (v) => compact.format(Number(v))}
          />
          <YAxis
            type="category"
            dataKey="name"
            width={160}
            interval={0}
            axisLine={false}
            tickLine={false}
            tick={tick}
            tickFormatter={shortName}
          />
          <Tooltip cursor={{ fill: "transparent" }} content={<DepartmentTooltip />} />
          <Bar dataKey={dataKey} fill={fill} radius={[0, 4, 4, 0]} maxBarSize={22} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default function PayrollDepartmentCharts({ rows, loading, error }: Props) {
  if (loading) return <p className="text-sm text-muted-foreground">Loading department payroll...</p>;
  if (error) return <p className="text-sm text-destructive">{error}</p>;
  if (!rows) return null;
  if (rows.length === 0) return <p className="text-sm text-muted-foreground">No payroll in this period.</p>;

  const data = departmentChartData(rows);

  return (
    <div className="space-y-2">
      <div className="grid gap-6 lg:grid-cols-2">
        <DepartmentBars title="Net pay" data={data} dataKey="net" fill="hsl(var(--chart-1))" />
        <DepartmentBars title="Employees paid" data={data} dataKey="headcount" fill="hsl(var(--chart-2))" integer />
      </div>
      <ul className="sr-only" aria-label="Payroll by department">
        {data.map((d) => (
          <li key={d.id ?? "none"}>
            {d.name}: net {formatMoney(d.net_salary)}, {plural(d.headcount, "employee")} paid
          </li>
        ))}
      </ul>
    </div>
  );
}
