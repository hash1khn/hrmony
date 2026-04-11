'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  FileText,
  TrendingDown,
  Wallet,
  Calendar,
  ChevronRight,
  Printer,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/hooks/useTheme';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchMyPayrolls, fetchMyPayrollById } from '@/store/slices/payrollSlice';
import { PayrollWithDetails } from '@/types/payroll.types';
import { mapToPayslipViewModel } from '@/lib/payroll-mapper';
import PakistanPayslip from '@/components/PakistanPayslip';

// ── Helpers ────────────────────────────────────────────────────────────────

function fmtPKR(amount: number | null | undefined): string {
  if (amount == null) return '—';
  return `PKR ${Number(amount).toLocaleString('en-PK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function periodLabel(periodStart: string): string {
  return new Date(periodStart).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

function statusVariant(status: string): 'default' | 'secondary' | 'outline' {
  if (status === 'paid') return 'default';
  if (status === 'processed') return 'secondary';
  return 'outline';
}

// ── Loading skeleton ───────────────────────────────────────────────────────

function ListSkeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="h-20 rounded-xl bg-gray-100 animate-pulse"
        />
      ))}
    </div>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────

export default function EmployeePayrollPage() {
  const { user } = useAuth();
  const { cssVariables } = useTheme();
  const dispatch = useAppDispatch();
  const myPayrolls = useAppSelector((state) => state.payroll.myPayrolls) ?? [];
  const isLoading = useAppSelector((state) => state.payroll.isLoading);

  useEffect(() => {
    dispatch(fetchMyPayrolls(undefined));
  }, [dispatch]);

  const [selectedPayrollId, setSelectedPayrollId] = useState<number | null>(null);
  const [selectedPayroll, setSelectedPayroll] = useState<PayrollWithDetails | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const handleViewPayslip = async (id: number) => {
    setSelectedPayrollId(id);
    setDetailLoading(true);
    const result = await dispatch(fetchMyPayrollById(id));
    if (fetchMyPayrollById.fulfilled.match(result)) {
      setSelectedPayroll(result.payload);
    }
    setDetailLoading(false);
  };

  const handleBack = () => {
    setSelectedPayrollId(null);
    setSelectedPayroll(null);
  };

  // ── Detail view ──────────────────────────────────────────────────────────
  if (selectedPayrollId !== null) {
    // Build employee details from auth context + joined payroll fields
    const employeeDetails = {
      firstName: user?.first_name ?? '',
      lastName: user?.last_name ?? '',
      designation: selectedPayroll?.position ?? '',
      department: selectedPayroll?.department ?? '',
    };

    return (
      <div style={cssVariables as React.CSSProperties} className="max-w-3xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Button variant="ghost" size="sm" onClick={handleBack} className="gap-1">
            <ArrowLeft className="w-4 h-4" />
            Back to Payslips
          </Button>
          {selectedPayroll && !detailLoading && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.print()}
              className="gap-1 ml-auto print:hidden"
            >
              <Printer className="w-4 h-4" />
              Print
            </Button>
          )}
        </div>

        {detailLoading ? (
          <div className="space-y-3">
            <div className="h-48 rounded-xl bg-gray-100 animate-pulse" />
            <div className="h-64 rounded-xl bg-gray-100 animate-pulse" />
          </div>
        ) : selectedPayroll ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <PakistanPayslip
              payslip={mapToPayslipViewModel(selectedPayroll, employeeDetails)}
              showPrintButton={false}
            />
          </motion.div>
        ) : (
          <Card className="shadow rounded-2xl">
            <CardContent className="py-12 text-center text-gray-500">
              Failed to load payslip. Please try again.
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  // ── List view ────────────────────────────────────────────────────────────
  return (
    <div style={cssVariables as React.CSSProperties} className="max-w-4xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        {/* Page header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">My Payslips</h1>
          <p className="text-gray-500 text-sm mt-1">
            View and download your released salary slips
          </p>
        </div>

        {/* Content */}
        {isLoading ? (
          <ListSkeleton />
        ) : myPayrolls.length === 0 ? (
          <Card className="shadow rounded-2xl">
            <CardContent className="py-16 flex flex-col items-center gap-3 text-center">
              <FileText className="w-12 h-12 text-gray-300" />
              <p className="text-gray-500 font-medium">No payslips available yet</p>
              <p className="text-gray-400 text-sm">
                Your payslips will appear here once payroll has been processed and released.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {myPayrolls.map((payroll) => (
              <motion.div
                key={payroll.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.25 }}
              >
                <Card className="shadow-sm rounded-xl hover:shadow-md transition-shadow">
                  <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center gap-4">
                    {/* Period icon */}
                    <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                      <Calendar className="w-5 h-5 text-blue-600" />
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-gray-900 text-sm">
                          {periodLabel(payroll.period_start)}
                        </span>
                        <Badge variant={statusVariant(payroll.status)} className="capitalize text-xs">
                          {payroll.status}
                        </Badge>
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1.5 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <Wallet className="w-3 h-3" />
                          Gross: <strong className="text-gray-700">{fmtPKR(payroll.gross_salary)}</strong>
                        </span>
                        <span className="flex items-center gap-1">
                          <TrendingDown className="w-3 h-3" />
                          Deductions: <strong className="text-gray-700">{fmtPKR(payroll.total_deductions ?? payroll.deductions)}</strong>
                        </span>
                        <span className="flex items-center gap-1 text-green-700">
                          <span className="font-semibold">Net:</span>
                          <strong>{fmtPKR(payroll.net_salary)}</strong>
                        </span>
                      </div>
                    </div>

                    {/* Action */}
                    <Button
                      variant="outline"
                      size="sm"
                      className="shrink-0 gap-1 text-sm"
                      onClick={() => handleViewPayslip(payroll.id)}
                    >
                      View Payslip
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
