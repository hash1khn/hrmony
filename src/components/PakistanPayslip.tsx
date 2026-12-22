'use client';

import React from 'react';
import { PayslipViewModel } from '@/types/payroll.types';
import { formatDateOnlyRange } from '@/lib/dateUtils';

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

export default function PakistanPayslip({ data, onDownload }: PakistanPayslipProps) {
  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden print:shadow-none print:rounded-none text-sm">
      {/* ── Section 1: Header ── */}
      <div className="bg-gradient-to-r from-blue-700 to-blue-900 text-white px-8 py-6 print:bg-blue-800">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-wide">{data.companyName}</h1>
            <p className="text-blue-200 text-sm mt-1">Pay Slip</p>
          </div>
          <div className="text-right">
            <p className="text-lg font-semibold">{data.period}</p>
            <p className="text-blue-200 text-xs mt-0.5">
              {formatDateOnlyRange(data.periodStart, data.periodEnd)}
            </p>
          </div>
        </div>
      </div>

      {/* ── Section 2: Employee Info ── */}
      <div className="px-8 py-5 border-b border-gray-200 bg-gray-50">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <InfoCell label="Employee Name" value={data.employeeName} />
          <InfoCell label="Employee ID" value={data.employeeId} />
          <InfoCell label="Designation" value={data.designation || '—'} />
          <InfoCell label="Department" value={data.department || '—'} />
          {data.cnic && <InfoCell label="CNIC" value={data.cnic} />}
          <InfoCell label="Basic Salary" value={fmt(data.basicSalary)} />
        </div>
      </div>

      {/* ── Section 3: Attendance Summary ── */}
      {data.attendanceSummary && (
        <div className="px-8 py-5 border-b border-gray-200">
          <SectionHeading title="Attendance Summary" color="blue" />
          <div className="grid grid-cols-3 md:grid-cols-6 gap-3 mt-3">
            <StatCard label="Total Days" value={data.attendanceSummary.totalDays} />
            <StatCard label="Present" value={data.attendanceSummary.present} color="green" />
            <StatCard label="Absent" value={data.attendanceSummary.absent} color="red" />
            <StatCard label="Late" value={data.attendanceSummary.late} color="amber" />
            <StatCard label="Half Day" value={data.attendanceSummary.halfDay} color="orange" />
            <StatCard label="On Leave" value={data.attendanceSummary.onLeave} color="purple" />
          </div>
        </div>
      )}

      {/* ── Section 4: Leave Balance ── */}
      {data.leaveBalances.length > 0 && (
        <div className="px-8 py-5 border-b border-gray-200">
          <SectionHeading title="Leave Balance" color="purple" />
          <table className="w-full mt-3 text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-500 uppercase tracking-wide">
                <th className="pb-2">Leave Type</th>
                <th className="pb-2 text-right">Entitled</th>
                <th className="pb-2 text-right">Used</th>
                <th className="pb-2 text-right">Remaining</th>
              </tr>
            </thead>
            <tbody>
              {data.leaveBalances.map((lb, i) => (
                <tr key={i} className="border-t border-gray-100">
                  <td className="py-1.5 text-gray-700">{lb.leaveType}</td>
                  <td className="py-1.5 text-right text-gray-900 font-medium">{lb.entitled}</td>
                  <td className="py-1.5 text-right text-gray-900 font-medium">{lb.used}</td>
                  <td className="py-1.5 text-right text-gray-900 font-medium">{lb.remaining}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ── Section 5: Employee Package ── */}
      {(data.employeePackage.medicalInsuranceAmount > 0 ||
        data.employeePackage.opdAmount > 0) && (
        <div className="px-8 py-5 border-b border-gray-200">
          <SectionHeading title="Employee Package" color="teal" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-3">
            <InfoCell label="Medical Insurance" value={fmt(data.employeePackage.medicalInsuranceAmount)} />
            <InfoCell label="Insurance Limit" value={fmt(data.employeePackage.medicalInsuranceLimit)} />
            <InfoCell label="OPD Amount" value={fmt(data.employeePackage.opdAmount)} />
            <InfoCell label="OPD Balance" value={fmt(data.employeePackage.opdBalance)} />
          </div>
        </div>
      )}

      {/* ── Section 6: Allowances ── */}
      {data.allowances.length > 0 && (
        <div className="px-8 py-5 border-b border-gray-200">
          <SectionHeading title="Allowances" color="indigo" />
          <div className="space-y-2 mt-3">
            {data.allowances.map((a, i) => (
              <div key={i} className="flex justify-between">
                <span className="text-gray-700">{a.name}</span>
                <span className="font-medium text-gray-900">{fmt(a.amount)}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 pt-2 border-t border-gray-200 flex justify-between font-semibold">
            <span className="text-gray-800">Total Allowances</span>
            <span className="text-indigo-700">{fmt(data.totalAllowances)}</span>
          </div>
        </div>
      )}

      {/* ── Section 7: Earnings & Deductions ── */}
      <div className="px-8 py-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Earnings */}
        <div>
          <SectionHeading title="Earnings" color="green" />
          <div className="space-y-2 mt-3">
            {/* Basic salary always shown */}
            <div className="flex justify-between">
              <span className="text-gray-700">Basic Salary</span>
              <span className="font-medium text-gray-900">{fmt(data.basicSalary)}</span>
            </div>
            {data.earnings.map((e, i) => (
              <div key={i} className="flex justify-between">
                <span className="text-gray-700">{e.name}</span>
                <span className="font-medium text-gray-900">{fmt(e.amount)}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-3 border-t border-gray-200 flex justify-between font-semibold">
            <span className="text-gray-800">Total Earnings</span>
            <span className="text-green-700">{fmt(data.totalEarnings)}</span>
          </div>
        </div>

        {/* Deductions */}
        <div>
          <SectionHeading title="Deductions" color="red" />
          <div className="space-y-2 mt-3">
            {data.deductions.length === 0 ? (
              <p className="text-gray-400">No deductions</p>
            ) : (
              data.deductions.map((d, i) => (
                <div key={i} className="flex justify-between">
                  <span className="text-gray-700">{d.name}</span>
                  <span className="font-medium text-gray-900">{fmt(d.amount)}</span>
                </div>
              ))
            )}
          </div>
          <div className="mt-4 pt-3 border-t border-gray-200 flex justify-between font-semibold">
            <span className="text-gray-800">Total Deductions</span>
            <span className="text-red-700">{fmt(data.totalDeductions)}</span>
          </div>
        </div>
      </div>

      {/* ── Paid by the employer, not taken from the salary ── */}
      {data.employerContributions.length > 0 && (
        <div className="px-8 pb-6">
          <SectionHeading title="Paid by your employer" color="teal" />
          <div className="space-y-2 mt-3">
            {data.employerContributions.map((c, i) => (
              <div key={i} className="flex justify-between">
                <span className="text-gray-700">{c.name}</span>
                <span className="font-medium text-gray-900">{fmt(c.amount)}</span>
              </div>
            ))}
          </div>
          <p className="text-xs text-gray-500 mt-2">Not deducted from your salary.</p>
        </div>
      )}

      {/* ── Section 8: Net Salary Banner ── */}
      <div className="mx-8 mb-6 rounded-xl bg-blue-50 border border-blue-200 px-6 py-4 flex items-center justify-between">
        <div>
          <p className="text-xs text-blue-600 uppercase tracking-wide font-medium">Net Salary</p>
          <p className="text-2xl font-bold text-blue-800 mt-0.5">{fmt(data.netSalary)}</p>
        </div>
        <div className="text-right text-sm text-gray-500">
          <p>Gross: {fmt(data.grossSalary)}</p>
          <p className="mt-0.5">Period: {data.period}</p>
        </div>
      </div>

      {/* ── Footer ── */}
      <div className="px-8 pb-5 text-xs text-gray-400 text-center border-t border-gray-100 pt-3">
        This is a computer-generated payslip and does not require a signature.
      </div>
    </div>
  );
}

/* ── Helper sub-components ── */

function InfoCell({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-gray-500 text-xs uppercase tracking-wide">{label}</p>
      <p className="font-semibold text-gray-900 mt-0.5">{value}</p>
    </div>
  );
}

function SectionHeading({ title, color }: { title: string; color: string }) {
  const colorMap: Record<string, string> = {
    blue: 'text-blue-700 border-blue-200',
    green: 'text-green-700 border-green-200',
    red: 'text-red-700 border-red-200',
    purple: 'text-purple-700 border-purple-200',
    teal: 'text-teal-700 border-teal-200',
    indigo: 'text-indigo-700 border-indigo-200',
    amber: 'text-amber-700 border-amber-200',
    orange: 'text-orange-700 border-orange-200',
  };
  const cls = colorMap[color] ?? 'text-gray-700 border-gray-200';
  return (
    <h2 className={`text-sm font-semibold uppercase tracking-wide pb-1 border-b ${cls}`}>
      {title}
    </h2>
  );
}

function StatCard({
  label,
  value,
  color = 'gray',
}: {
  label: string;
  value: number;
  color?: string;
}) {
  const bgMap: Record<string, string> = {
    gray: 'bg-gray-50',
    green: 'bg-green-50',
    red: 'bg-red-50',
    amber: 'bg-amber-50',
    orange: 'bg-orange-50',
    purple: 'bg-purple-50',
    teal: 'bg-teal-50',
  };
  const textMap: Record<string, string> = {
    gray: 'text-gray-800',
    green: 'text-green-800',
    red: 'text-red-800',
    amber: 'text-amber-800',
    orange: 'text-orange-800',
    purple: 'text-purple-800',
    teal: 'text-teal-800',
  };
  return (
    <div className={`rounded-lg px-3 py-2 ${bgMap[color] ?? 'bg-gray-50'}`}>
      <p className="text-xs text-gray-500">{label}</p>
      <p className={`text-lg font-bold ${textMap[color] ?? 'text-gray-800'}`}>
        {value}
      </p>
    </div>
  );
}
