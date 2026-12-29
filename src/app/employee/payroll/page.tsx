'use client';

import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  FileText,
  TrendingDown,
  Wallet,
  Calendar,
  ChevronRight,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ErrorState } from '@/components/ui/data-states';
import { StatusBadge } from '@/components/StatusBadge';
import { useAuth } from '@/contexts/AuthContext';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchMyPayrolls, fetchMyPayrollById } from '@/store/slices/payrollSlice';
import { PayrollWithDetails, PayslipViewModel } from '@/types/payroll.types';
import { mapToPayslipViewModel, payrollGross, payrollPeriod } from '@/lib/payroll-mapper';
import { apiClient } from '@/lib/api';
import { AttendanceViewType } from '@/types/attendance.types';
import PrintPayslipButton from '@/components/payroll/PrintPayslipButton';
import PakistanPayslip from '@/components/PakistanPayslip';
import { formatPKR } from '@/lib/format-pkr';

// ── Loading skeleton ───────────────────────────────────────────────────────

function ListSkeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="h-24 rounded-2xl bg-muted/40 border animate-pulse"
        />
      ))}
    </div>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────

export default function EmployeePayrollPage() {
  // useSearchParams needs a Suspense boundary for static rendering
  return (
    <Suspense fallback={<ListSkeleton />}>
      <EmployeePayroll />
    </Suspense>
  );
}

function EmployeePayroll() {
  const { user } = useAuth();
  const dispatch = useAppDispatch();
  const myPayrolls = useAppSelector((state) => state.payroll.myPayrolls) ?? [];
  const isLoading = useAppSelector((state) => state.payroll.isLoading);

  useEffect(() => {
    dispatch(fetchMyPayrolls(undefined));
  }, [dispatch]);

  // The open payslip lives in the URL, so it can be linked to and Back returns to the list.
  const payslipParam = Number(useSearchParams().get('payslip'));
  const selectedPayrollId = Number.isInteger(payslipParam) && payslipParam > 0 ? payslipParam : null;
  const [payslipVM, setPayslipVM] = useState<PayslipViewModel | null>(null);
  const payslipRef = useRef<HTMLDivElement>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const latestRequest = useRef(0);
  const firstName = user?.first_name ?? '';
  const lastName = user?.last_name ?? '';

  const loadPayslip = useCallback(async (id: number) => {
    const request = ++latestRequest.current;
    setLoadFailed(false);
    setPayslipVM(null);

    try {
      const result = await dispatch(fetchMyPayrollById(id));
      if (request !== latestRequest.current) return;
      if (!fetchMyPayrollById.fulfilled.match(result)) {
        setLoadFailed(true);
        return;
      }

      const payroll = result.payload as PayrollWithDetails;
      const { year, month } = payrollPeriod(payroll);
      const monthlyDate = `${year}-${String(month).padStart(2, '0')}-01`;

      // The employee package is left out: its endpoint is admin and HR only.
      const [lbRes, attRes] = await Promise.allSettled([
        apiClient.getLeaveBalances({ year }),
        apiClient.getMyAttendance({ view: AttendanceViewType.MONTHLY, date: monthlyDate }),
      ]);
      if (request !== latestRequest.current) return;

      const leaveBalances = lbRes.status === 'fulfilled' ? (lbRes.value?.data ?? []) : [];
      const attSummary = attRes.status === 'fulfilled' ? attRes.value?.data?.summary : null;

      setPayslipVM(
        mapToPayslipViewModel(
          payroll,
          { firstName, lastName, designation: payroll.position ?? '', department: payroll.department ?? '' },
          { attendanceSummary: attSummary ?? undefined, leaveBalances },
        ),
      );
    } catch {
      if (request === latestRequest.current) setLoadFailed(true);
    }
  }, [dispatch, firstName, lastName]);

  useEffect(() => {
    if (selectedPayrollId !== null) void loadPayslip(selectedPayrollId);
  }, [selectedPayrollId, loadPayslip]);

  // ── Detail view ──────────────────────────────────────────────────────────
  if (selectedPayrollId !== null) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center gap-3">
          <Button asChild variant="ghost" size="sm" className="gap-1 text-primary">
            <Link href="/employee/payroll">
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Back to payslips
            </Link>
          </Button>
          {payslipVM && (
            <PrintPayslipButton target={payslipRef} payslip={payslipVM} className="ml-auto" />
          )}
        </div>

        {!payslipVM && !loadFailed ? (
          <div className="space-y-3">
            <div className="h-48 rounded-2xl bg-muted/40 border animate-pulse" />
            <div className="h-64 rounded-2xl bg-muted/40 border animate-pulse" />
          </div>
        ) : payslipVM ? (
          <div ref={payslipRef}>
            <PakistanPayslip data={payslipVM} />
          </div>
        ) : (
          <Card className="rounded-2xl">
            <CardContent>
              <ErrorState title="This payslip could not be loaded." onRetry={() => void loadPayslip(selectedPayrollId)} />
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  // ── List view ────────────────────────────────────────────────────────────
  return (
    <div className="max-w-4xl mx-auto space-y-6 sm:space-y-8">
      <div>
        <div className="mb-2">
          <h1 className="text-2xl font-semibold text-foreground">My Payslips</h1>
          <p className="text-foreground/70 mt-2 text-sm">
            View and print your released salary slips
          </p>
        </div>

        {isLoading ? (
          <ListSkeleton />
        ) : myPayrolls.length === 0 ? (
          <Card className="rounded-2xl">
            <CardContent className="py-16 flex flex-col items-center gap-3 text-center">
              <FileText className="w-12 h-12 text-primary opacity-35" />
              <p className="text-foreground font-medium">No payslips available yet</p>
              <p className="text-muted-foreground text-sm max-w-md">
                Your payslips will appear here once payroll has been processed and released.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {myPayrolls.map((payroll) => (
              <Card key={payroll.id}>
                  <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 border">
                      <Calendar className="w-6 h-6 text-primary" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-foreground text-sm sm:text-base">
                          {payrollPeriod(payroll).label}
                        </span>
                        <StatusBadge status={payroll.status} />
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Wallet className="w-3.5 h-3.5 shrink-0 text-primary" />
                          Gross:{' '}
                          <strong className="text-foreground">{formatPKR(payrollGross(payroll))}</strong>
                        </span>
                        <span className="flex items-center gap-1">
                          <TrendingDown className="w-3.5 h-3.5 shrink-0 opacity-80" />
                          Deductions:{' '}
                          <strong className="text-foreground">
                            {formatPKR(payroll.total_deductions ?? payroll.deductions)}
                          </strong>
                        </span>
                        <span className="flex items-center gap-1 font-semibold text-primary">
                          Net: <strong>{formatPKR(payroll.net_salary)}</strong>
                        </span>
                      </div>
                    </div>

                    <Button asChild variant="outline" size="sm" className="shrink-0 gap-1">
                      <Link
                        href={`/employee/payroll?payslip=${payroll.id}`}
                        aria-label={`View payslip for ${payrollPeriod(payroll).label}`}
                      >
                        View payslip
                        <ChevronRight className="w-4 h-4" aria-hidden="true" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
