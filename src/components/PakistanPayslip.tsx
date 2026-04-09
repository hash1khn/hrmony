'use client';

import React from 'react';
import { PayslipViewModel } from '@/types/payroll.types';
import { Button } from '@/components/ui/button';
import { Printer } from 'lucide-react';

interface PakistanPayslipProps {
  payslip: PayslipViewModel;
  /** Company / organisation name — shown at the top of the slip */
  companyName?: string;
  /** Whether to show the Print button */
  showPrintButton?: boolean;
}

function fmt(amount: number): string {
  return `PKR ${amount.toLocaleString('en-PK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function PakistanPayslip({
  payslip,
  companyName = 'HRMony',
  showPrintButton = true,
}: PakistanPayslipProps) {
  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden print:shadow-none print:rounded-none">
      {/* ── Header ── */}
      <div className="bg-gradient-to-r from-blue-700 to-blue-900 text-white px-8 py-6 print:bg-blue-800">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-wide">{companyName}</h1>
            <p className="text-blue-200 text-sm mt-1">Pay Slip</p>
          </div>
          <div className="text-right">
            <p className="text-lg font-semibold">{payslip.period}</p>
            {showPrintButton && (
              <Button
                variant="outline"
                size="sm"
                className="mt-2 text-white border-white hover:bg-white hover:text-blue-800 print:hidden"
                onClick={() => window.print()}
              >
                <Printer className="w-4 h-4 mr-1" />
                Print
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* ── Employee Info ── */}
      <div className="px-8 py-5 border-b border-gray-200 bg-gray-50">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <p className="text-gray-500 text-xs uppercase tracking-wide">Employee Name</p>
            <p className="font-semibold text-gray-900 mt-0.5">{payslip.employeeName}</p>
          </div>
          <div>
            <p className="text-gray-500 text-xs uppercase tracking-wide">Employee ID</p>
            <p className="font-semibold text-gray-900 mt-0.5">{payslip.employeeId}</p>
          </div>
          <div>
            <p className="text-gray-500 text-xs uppercase tracking-wide">Designation</p>
            <p className="font-semibold text-gray-900 mt-0.5">{payslip.designation || '—'}</p>
          </div>
          <div>
            <p className="text-gray-500 text-xs uppercase tracking-wide">Department</p>
            <p className="font-semibold text-gray-900 mt-0.5">{payslip.department || '—'}</p>
          </div>
          {payslip.cnic && (
            <div>
              <p className="text-gray-500 text-xs uppercase tracking-wide">CNIC</p>
              <p className="font-semibold text-gray-900 mt-0.5">{payslip.cnic}</p>
            </div>
          )}
        </div>
      </div>

      {/* ── Earnings & Deductions ── */}
      <div className="px-8 py-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Earnings */}
        <div>
          <h2 className="text-sm font-semibold text-green-700 uppercase tracking-wide mb-3 border-b border-green-200 pb-1">
            Earnings
          </h2>
          <div className="space-y-2">
            {payslip.earnings.length === 0 ? (
              <p className="text-gray-400 text-sm">No earnings lines</p>
            ) : (
              payslip.earnings.map((e, i) => (
                <div key={i} className="flex justify-between text-sm">
                  <span className="text-gray-700">{e.name}</span>
                  <span className="font-medium text-gray-900">{fmt(e.amount)}</span>
                </div>
              ))
            )}
          </div>
          <div className="mt-4 pt-3 border-t border-gray-200 flex justify-between text-sm font-semibold">
            <span className="text-gray-800">Total Earnings</span>
            <span className="text-green-700">{fmt(payslip.totalEarnings)}</span>
          </div>
        </div>

        {/* Deductions */}
        <div>
          <h2 className="text-sm font-semibold text-red-700 uppercase tracking-wide mb-3 border-b border-red-200 pb-1">
            Deductions
          </h2>
          <div className="space-y-2">
            {payslip.deductions.length === 0 ? (
              <p className="text-gray-400 text-sm">No deductions</p>
            ) : (
              payslip.deductions.map((d, i) => (
                <div key={i} className="flex justify-between text-sm">
                  <span className="text-gray-700">{d.name}</span>
                  <span className="font-medium text-gray-900">{fmt(d.amount)}</span>
                </div>
              ))
            )}
          </div>
          <div className="mt-4 pt-3 border-t border-gray-200 flex justify-between text-sm font-semibold">
            <span className="text-gray-800">Total Deductions</span>
            <span className="text-red-700">{fmt(payslip.totalDeductions)}</span>
          </div>
        </div>
      </div>

      {/* ── Net Salary Banner ── */}
      <div className="mx-8 mb-6 rounded-xl bg-blue-50 border border-blue-200 px-6 py-4 flex items-center justify-between">
        <div>
          <p className="text-xs text-blue-600 uppercase tracking-wide font-medium">Net Salary</p>
          <p className="text-2xl font-bold text-blue-800 mt-0.5">{fmt(payslip.netSalary)}</p>
        </div>
        <div className="text-right text-sm text-gray-500">
          <p>Gross: {fmt(payslip.grossSalary)}</p>
          <p className="mt-0.5">Period: {payslip.period}</p>
        </div>
      </div>

      {/* ── Footer ── */}
      <div className="px-8 pb-5 text-xs text-gray-400 text-center border-t border-gray-100 pt-3">
        This is a computer-generated payslip and does not require a signature.
      </div>
    </div>
  );
}
