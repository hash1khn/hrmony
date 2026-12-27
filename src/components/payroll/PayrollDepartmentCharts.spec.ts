import { describe, expect, it } from "vitest";
import { departmentChartData } from "./PayrollDepartmentCharts";
import type { PayrollReportSummary } from "@/types/report.types";

type Row = PayrollReportSummary["by_department"][number];

const row = (id: number | null, name: string, net: string): Row =>
  ({
    department_id: id,
    department_name: name,
    headcount: 3,
    net_salary: net,
    gross_total: "3000.00",
  }) as Row;

describe("departmentChartData", () => {
  it("orders rows by net desc without mutating the input", () => {
    const rows = [row(1, "Ops", "100.00"), row(2, "Eng", "2500.50"), row(3, "Sales", "999.99")];
    const out = departmentChartData(rows);
    expect(out.map((d) => d.name)).toEqual(["Eng", "Sales", "Ops"]);
    expect(rows.map((r) => r.department_name)).toEqual(["Ops", "Eng", "Sales"]);
  });

  it("keeps string money values exactly", () => {
    const [d] = departmentChartData([row(1, "Eng", "2500.50")]);
    expect(d.net_salary).toBe("2500.50");
    expect(d.gross_total).toBe("3000.00");
    expect(d.net).toBe(2500.5);
  });

  it("maps a null department id", () => {
    const [d] = departmentChartData([row(null, "No Department", "10.00")]);
    expect(d.id).toBeNull();
    expect(d.name).toBe("No Department");
  });

  it("returns [] for []", () => {
    expect(departmentChartData([])).toEqual([]);
  });
});
