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
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/hooks/useTheme';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchMyPayrolls, fetchMyPayrollById } from '@/store/slices/payrollSlice';
import { PayrollWithDetails, PayslipViewModel } from '@/types/payroll.types';
import { mapToPayslipViewModel } from '@/lib/payroll-mapper';
import { apiClient } from '@/lib/api';
import { AttendanceViewType } from '@/types/attendance.types';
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

// ── Loading skeleton ───────────────────────────────────────────────────────

function ListSkeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="h-24 rounded-2xl bg-white/40 backdrop-blur-sm border border-white/20 animate-pulse"
        />
      ))}
    </div>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────

export default function EmployeePayrollPage() {
  const { user } = useAuth();
  const { themeClasses, cssVariables } = useTheme();
  const dispatch = useAppDispatch();
  const myPayrolls = useAppSelector((state) => state.payroll.myPayrolls) ?? [];
  const isLoading = useAppSelector((state) => state.payroll.isLoading);

  useEffect(() => {
    dispatch(fetchMyPayrolls(undefined));
  }, [dispatch]);

  const [selectedPayrollId, setSelectedPayrollId] = useState<number | null>(null);
  const [selectedPayroll, setSelectedPayroll] = useState<PayrollWithDetails | null>(null);
  const [payslipVM, setPayslipVM] = useState<PayslipViewModel | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const handleViewPayslip = async (id: number) => {
    setSelectedPayrollId(id);
    setDetailLoading(true);
    setPayslipVM(null);

    try {
      const result = await dispatch(fetchMyPayrollById(id));
      if (!fetchMyPayrollById.fulfilled.match(result)) {
        setSelectedPayroll(null);
        return;
      }

      const payroll = result.payload as PayrollWithDetails;
      setSelectedPayroll(payroll);

      // Derive year/month from period
      const periodDate = new Date(payroll.period_start);
      const year = periodDate.getFullYear();
      const month = periodDate.getMonth() + 1;
      const monthlyDate = `${year}-${String(month).padStart(2, '0')}-01`;

      // Fetch package, leave balances, and attendance in parallel
      const [pkgRes, lbRes, attRes] = await Promise.allSettled([
        apiClient.getEmployeePackage(payroll.employee_id),
        apiClient.getLeaveBalances({ year }),
        apiClient.getMyAttendance({ view: AttendanceViewType.MONTHLY, date: monthlyDate }),
      ]);

      const pkg = pkgRes.status === 'fulfilled' ? pkgRes.value?.data : null;
      const leaveBalances = lbRes.status === 'fulfilled' ? (lbRes.value?.data ?? []) : [];
      const attSummary = attRes.status === 'fulfilled' ? attRes.value?.data?.summary : null;

      const employeeDetails = {
        firstName: user?.first_name ?? '',
        lastName: user?.last_name ?? '',
        designation: payroll.position ?? '',
        department: payroll.department ?? '',
      };

      const vm = mapToPayslipViewModel(payroll, employeeDetails, {
        attendanceSummary: attSummary ?? undefined,
        leaveBalances,
        employeePackage: pkg,
      });
      setPayslipVM(vm);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleBack = () => {
    setSelectedPayrollId(null);
    setSelectedPayroll(null);
    setPayslipVM(null);
  };

  // ── Detail view ──────────────────────────────────────────────────────────
  if (selectedPayrollId !== null) {
    return (
      <div className="max-w-3xl mx-auto space-y-6" style={cssVariables as React.CSSProperties}>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBack}
            className={`gap-1 ${themeClasses.primaryText}`}
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Payslips
          </Button>
          {payslipVM && !detailLoading && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.print()}
              className={`gap-1 ml-auto print:hidden ${themeClasses.secondaryButton}`}
            >
              <Printer className="w-4 h-4" />
              Print
            </Button>
          )}
        </div>

        {detailLoading ? (
          <div className="space-y-3">
            <div className="h-48 rounded-2xl bg-white/40 backdrop-blur-sm border border-white/20 animate-pulse" />
            <div className="h-64 rounded-2xl bg-white/40 backdrop-blur-sm border border-white/20 animate-pulse" />
          </div>
        ) : payslipVM ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <PakistanPayslip data={payslipVM} />
          </motion.div>
        ) : (
          <Card className={`frosted-glass ${themeClasses.gradientCard} rounded-2xl border border-white/20 shadow-xl`}>
            <CardContent className="py-12 text-center text-muted-foreground">
              Failed to load payslip. Please try again.
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  // ── List view ────────────────────────────────────────────────────────────
  return (
    <div className="max-w-4xl mx-auto space-y-6 sm:space-y-8" style={cssVariables as React.CSSProperties}>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="mb-2">
          <h1 className={`text-2xl sm:text-3xl font-bold ${themeClasses.primaryText}`}>My Payslips</h1>
          <p className="text-foreground/70 mt-2 text-sm">
            View and download your released salary slips
          </p>
        </div>

        {isLoading ? (
          <ListSkeleton />
        ) : myPayrolls.length === 0 ? (
          <Card className={`frosted-glass ${themeClasses.gradientCard} rounded-2xl border border-white/20 shadow-xl`}>
            <CardContent className="py-16 flex flex-col items-center gap-3 text-center">
              <FileText className={`w-12 h-12 ${themeClasses.primaryIcon} opacity-35`} />
              <p className="text-foreground font-medium">No payslips available yet</p>
              <p className="text-muted-foreground text-sm max-w-md">
                Your payslips will appear here once payroll has been processed and released.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {myPayrolls.map((payroll) => (
              <motion.div
                key={payroll.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.25 }}
              >
                <Card
                  className={`frosted-glass ${themeClasses.gradientCard} rounded-2xl border border-white/20 shadow-lg hover:shadow-xl transition-all duration-300`}
                >
                  <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[hsl(var(--theme-primary))]/10 flex items-center justify-center shrink-0 border border-white/30">
                      <Calendar className={`w-6 h-6 ${themeClasses.primaryIcon}`} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-foreground text-sm sm:text-base">
                          {periodLabel(payroll.period_start)}
                        </span>
                        <Badge
                          variant={
                            payroll.status === 'paid'
                              ? 'default'
                              : payroll.status === 'processed'
                                ? 'secondary'
                                : 'outline'
                          }
                          className="capitalize text-xs"
                        >
                          {payroll.status}
                        </Badge>
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Wallet className={`w-3.5 h-3.5 shrink-0 ${themeClasses.primaryIcon}`} />
                          Gross:{' '}
                          <strong className="text-foreground">{fmtPKR(payroll.gross_salary)}</strong>
                        </span>
                        <span className="flex items-center gap-1">
                          <TrendingDown className="w-3.5 h-3.5 shrink-0 opacity-80" />
                          Deductions:{' '}
                          <strong className="text-foreground">
                            {fmtPKR(payroll.total_deductions ?? payroll.deductions)}
                          </strong>
                        </span>
                        <span className={`flex items-center gap-1 font-semibold ${themeClasses.primaryText}`}>
                          Net: <strong>{fmtPKR(payroll.net_salary)}</strong>
                        </span>
                      </div>
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      className={`shrink-0 gap-1 text-sm rounded-xl ${themeClasses.secondaryButton}`}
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
