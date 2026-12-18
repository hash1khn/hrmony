'use client';

import React from 'react';
import { PayslipViewModel } from '@/types/payroll.types';

interface PakistanPayslipProps {
  data: PayslipViewModel;
  onDownload?: () => void;
}

function fmt(amount: number): string {
  return `PKR ${amount.toLocaleString('en-PK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function printPayslipElement(elementId = 'payslip-print-area') {
  const el = document.getElementById(elementId);
  if (!el) {
    window.print();
    return;
  }

  const printWindow = window.open('', '_blank', 'width=900,height=700');
  if (!printWindow) {
    window.print();
    return;
  }

  const styles = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
    .map((node) => node.outerHTML)
    .join('\n');

  printWindow.document.write(`<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>Payslip</title>
    ${styles}
    <style>
      @page { size: A4; margin: 12mm; }
      html, body {
        margin: 0;
        padding: 0;
        background: #fff;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      * {
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
    </style>
  </head>
  <body>${el.innerHTML}</body>
</html>`);
  printWindow.document.close();

  setTimeout(() => {
    printWindow.focus();
    printWindow.print();
    printWindow.close();
  }, 600);
}

export default function PakistanPayslip({ data }: PakistanPayslipProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-border border-t-4 border-t-primary bg-background text-foreground text-sm print:rounded-none print:shadow-none print:[print-color-adjust:exact] print:[-webkit-print-color-adjust:exact]">
      {/* Header */}
      <div className="border-b border-border bg-muted/30 px-6 py-5 print:bg-transparent">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">
              Pay Slip
            </p>
            <h1 className="mt-1 text-xl font-semibold tracking-tight text-foreground">
              {data.companyName}
            </h1>
          </div>
          <div className="shrink-0 sm:text-right">
            <p className="text-base font-semibold text-foreground">{data.period}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {new Date(data.periodStart).toLocaleDateString()} –{' '}
              {new Date(data.periodEnd).toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>

      {/* Employee Info */}
      <div className="border-b border-border px-6 py-5 print:break-inside-avoid print:px-4 print:py-3">
        <SectionHeading title="Employee Information" />
        <div className="mt-3 grid grid-cols-2 print:mt-2 gap-x-6 gap-y-4 print:gap-y-2 md:grid-cols-3">
          <InfoCell label="Employee Name" value={data.employeeName} />
          <InfoCell label="Employee ID" value={data.employeeId} />
          <InfoCell label="Designation" value={data.designation || '—'} />
          <InfoCell label="Department" value={data.department || '—'} />
          {data.cnic && <InfoCell label="CNIC" value={data.cnic} />}
          <InfoCell label="Basic Salary" value={fmt(data.basicSalary)} />
        </div>
      </div>

      {/* Attendance Summary */}
      {hasAttendanceData(data) && (
        <div className="border-b border-border px-6 py-5 print:break-inside-avoid print:px-4 print:py-3">
          <SectionHeading title="Attendance Summary" />
        <dl className="mt-3 grid grid-cols-2 print:mt-2 gap-x-4 gap-y-3 sm:grid-cols-3 lg:grid-cols-5">
          <AttendanceStat label="Total Days" value={data.attendanceSummary.totalDays} />
          <AttendanceStat label="Present" value={data.attendanceSummary.present} />
          <AttendanceStat label="Absent" value={data.attendanceSummary.absent} tone="negative" />
          <AttendanceStat label="Late" value={data.attendanceSummary.late} />
          <AttendanceStat label="Half Day" value={data.attendanceSummary.halfDay} />
          <AttendanceStat label="On Leave" value={data.attendanceSummary.onLeave} />
          <AttendanceStat label="Paid Half Days" value={data.attendanceSummary.paidHalfDays} />
          <AttendanceStat label="Paid Leaves" value={data.attendanceSummary.paidLeaves} />
          <AttendanceStat label="Unpaid Leaves" value={data.attendanceSummary.unpaidLeaves} tone="negative" />
        </dl>
        </div>
      )}

      {/* Leave Balance */}
      {data.leaveBalances.length > 0 && (
        <div className="border-b border-border px-6 py-5 print:break-inside-avoid print:px-4 print:py-3">
          <SectionHeading title="Leave Balance" />
          <div className="mt-3 overflow-x-auto print:mt-2">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  <th className="pb-2 pr-4">Leave Type</th>
                  <th className="pb-2 pr-4 text-right">Entitled</th>
                  <th className="pb-2 pr-4 text-right">Used</th>
                  <th className="pb-2 text-right">Remaining</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.leaveBalances.map((lb, i) => (
                  <tr key={i}>
                    <td className="py-2 pr-4 text-foreground">{lb.leaveType}</td>
                    <td className="py-2 pr-4 text-right tabular-nums text-foreground">{lb.entitled}</td>
                    <td className="py-2 pr-4 text-right tabular-nums text-foreground">{lb.used}</td>
                    <td className="py-2 text-right tabular-nums font-medium text-foreground">{lb.remaining}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Employee Package */}
      {(data.employeePackage.medicalInsuranceAmount > 0 ||
        data.employeePackage.opdAmount > 0) && (
        <div className="border-b border-border px-6 py-5 print:break-inside-avoid print:px-4 print:py-3">
          <SectionHeading title="Employee Package" />
          <div className="mt-3 grid grid-cols-2 print:mt-2 gap-x-6 gap-y-4 print:gap-y-2 md:grid-cols-4">
            <InfoCell label="Medical Insurance" value={fmt(data.employeePackage.medicalInsuranceAmount)} />
            <InfoCell label="Insurance Limit" value={fmt(data.employeePackage.medicalInsuranceLimit)} />
            <InfoCell label="OPD Amount" value={fmt(data.employeePackage.opdAmount)} />
            <InfoCell label="OPD Balance" value={fmt(data.employeePackage.opdBalance)} />
          </div>
        </div>
      )}

      {/* Allowances */}
      {data.allowances.length > 0 && (
        <div className="border-b border-border px-6 py-5 print:break-inside-avoid print:px-4 print:py-3">
          <SectionHeading title="Allowances" />
          <div className="mt-3 space-y-2 print:mt-2">
            {data.allowances.map((a, i) => (
              <div key={i} className="flex items-baseline justify-between gap-4">
                <span className="text-muted-foreground">{a.name}</span>
                <span className="tabular-nums font-medium text-foreground">{fmt(a.amount)}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 flex print:mt-2 items-baseline justify-between gap-4 border-t border-border pt-3 font-semibold">
            <span className="text-foreground">Total Allowances</span>
            <span className="tabular-nums text-foreground">{fmt(data.totalAllowances)}</span>
          </div>
        </div>
      )}

      {/* Earnings & Deductions */}
      <div className="grid grid-cols-1 gap-6 border-b border-border px-6 py-5 print:break-inside-avoid print:px-4 print:py-3 md:grid-cols-2 md:gap-8">
        <div>
          <SectionHeading title="Earnings" />
          <div className="mt-3 space-y-2 print:mt-2">
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-muted-foreground">Basic Salary</span>
              <span className="tabular-nums font-medium text-foreground">{fmt(data.basicSalary)}</span>
            </div>
            {data.earnings.map((e, i) => (
              <div key={i} className="flex items-baseline justify-between gap-4">
                <span className="text-muted-foreground">{e.name}</span>
                <span className="tabular-nums font-medium text-foreground">{fmt(e.amount)}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 flex print:mt-2 items-baseline justify-between gap-4 border-t border-border pt-3 font-semibold">
            <span className="text-foreground">Total Earnings</span>
            <span className="tabular-nums text-green-700 dark:text-green-400">
              {fmt(data.totalEarnings)}
            </span>
          </div>
        </div>

        <div>
          <SectionHeading title="Deductions" />
          <div className="mt-3 space-y-2 print:mt-2">
            {data.deductions.length === 0 ? (
              <p className="text-sm text-muted-foreground">No deductions</p>
            ) : (
              data.deductions.map((d, i) => (
                <div key={i} className="flex items-baseline justify-between gap-4">
                  <span className="text-muted-foreground">{d.name}</span>
                  <span className="tabular-nums font-medium text-foreground">{fmt(d.amount)}</span>
                </div>
              ))
            )}
          </div>
          <div className="mt-3 flex print:mt-2 items-baseline justify-between gap-4 border-t border-border pt-3 font-semibold">
            <span className="text-foreground">Total Deductions</span>
            <span className="tabular-nums text-red-600 dark:text-red-400">
              {fmt(data.totalDeductions)}
            </span>
          </div>
        </div>
      </div>

      {/* Net Salary */}
      <div className="px-6 py-5 print:break-inside-avoid print:px-4 print:py-3">
        <div className="flex flex-col gap-4 rounded-lg border border-primary/20 bg-primary/5 px-5 py-4 sm:flex-row sm:items-center sm:justify-between print:bg-transparent">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">
              Net Salary
            </p>
            <p className="mt-1 text-2xl font-bold tabular-nums tracking-tight text-foreground">
              {fmt(data.netSalary)}
            </p>
          </div>
          <div className="text-sm text-muted-foreground sm:text-right">
            <p>
              <span className="text-muted-foreground">Gross: </span>
              <span className="font-medium tabular-nums text-foreground">{fmt(data.grossSalary)}</span>
            </p>
            <p className="mt-1">
              <span className="text-muted-foreground">Period: </span>
              <span className="font-medium text-foreground">{data.period}</span>
            </p>
          </div>
        </div>
      </div>

      {(data.paidDate || data.status || data.notes) && (
        <div className="border-t border-border px-6 py-4 print:break-inside-avoid print:px-4 print:py-3">
          <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
            {data.status && (
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Status</p>
                <p className="mt-1 font-medium capitalize text-foreground">{data.status}</p>
              </div>
            )}
            {data.paidDate && (
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Paid Date</p>
                <p className="mt-1 font-medium text-foreground">{new Date(data.paidDate).toLocaleDateString()}</p>
              </div>
            )}
            {data.notes && (
              <div className={data.status || data.paidDate ? 'sm:col-span-3' : ''}>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Notes</p>
                <p className="mt-1 text-foreground">{data.notes}</p>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="border-t border-border px-6 py-4 text-center text-xs text-muted-foreground print:py-3">
        This is a computer-generated payslip and does not require a signature.
      </div>
    </div>
  );
}

function hasAttendanceData(data: PayslipViewModel): boolean {
  const a = data.attendanceSummary;
  return [
    a.totalDays,
    a.present,
    a.absent,
    a.late,
    a.halfDay,
    a.onLeave,
    a.paidHalfDays,
    a.paidLeaves,
    a.unpaidLeaves,
  ].some((v) => v > 0);
}

/* Helper sub-components */

function InfoCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm font-medium text-foreground break-words">{value}</p>
    </div>
  );
}

function SectionHeading({ title }: { title: string }) {
  return (
    <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
      {title}
    </h2>
  );
}

function AttendanceStat({
  label,
  value,
  tone = 'default',
}: {
  label: string;
  value: number;
  tone?: 'default' | 'negative';
}) {
  const highlightNegative = tone === 'negative' && value > 0;

  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd
        className={[
          'mt-1 text-base font-semibold tabular-nums',
          highlightNegative ? 'text-red-600 dark:text-red-400' : 'text-foreground',
          !highlightNegative && value === 0 ? 'text-muted-foreground' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {value}
      </dd>
    </div>
  );
}



