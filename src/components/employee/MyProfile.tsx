'use client';

import { leaveAllocated, mergeLeaveTypesWithBalanceRecords } from '@/lib/leaveBalanceApi';
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from "@/components/ui/button";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import EmployeeDocuments from "@/components/employee/EmployeeDocuments";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Edit,
  Mail,
  Phone,
  Briefcase,
  Calendar,
  User,
  Building2,
  Download,
  FileText,
  
  
  
  Loader2,
  Save,
  X,
  Camera,
  
  ShieldCheck,
  CreditCard,
  ChevronRight,
  CalendarDays,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchMyPayrolls } from '@/store/slices/payrollSlice';
import { fetchMyEmployee } from '@/store/slices/employeesSlice';
import { fetchMyLeaveBalances, fetchMyLeaves } from '@/store/slices/leaveSlice';
import { apiClient } from '@/lib/api';
import { useFeature } from '@/lib/features';
import { payrollGross, payrollPeriod } from '@/lib/payroll-mapper';
import { useToast } from '@/components/ui/use-toast';
import { ChangePasswordForm } from '@/components/settings/ChangePasswordForm';
import { NotificationPreferencesCard } from '@/components/settings/NotificationPreferencesCard';
import { NOTIFICATION_CATEGORIES } from '@/types/notification.types';
import { buildProfileUpdate, type ProfileEditErrors, type ProfileEditForm } from '@/lib/profileEditForm';
import { localToday } from '@/components/employees/employeeEditForm';
import { StatusBadge } from '@/components/StatusBadge';
import { formatPKR } from '@/lib/format-pkr';

// ─── types ───────────────────────────────────────────────────────────────────

interface Employee {
  id: string;
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  department: string;
  position: string;
  status: string;
  hireDate: string;
  avatar: string;
  employmentStatus: string;
  gender: string;
  dob: string;
  cnic?: string | null;
}

// ─── helpers ─────────────────────────────────────────────────────────────────

function mapApiToEmployee(raw: any, authUser: any): Employee {
  const u = raw?.users_employees_user_idTousers ?? {};
  const dept = raw?.departments ?? {};
  const firstName = u.first_name ?? authUser?.first_name ?? '';
  const lastName = u.last_name ?? authUser?.last_name ?? '';
  const statusMap: Record<string, string> = {
    employed: 'Active', probation: 'Probation', on_leave: 'On Leave',
    resigned: 'Terminated', terminated: 'Terminated',
  };
  return {
    id: String(raw?.user_id ?? u.id ?? ''),
    name: `${firstName} ${lastName}`.trim() || 'Unknown',
    firstName,
    lastName,
    email: u.email ?? authUser?.email ?? '',
    phone: u.phone ?? authUser?.phone ?? '',
    department: dept.name ?? '',
    position: raw?.position ?? '',
    status: statusMap[raw?.employment_status ?? ''] ?? 'Active',
    hireDate: raw?.hire_date ? new Date(raw.hire_date).toISOString().split('T')[0] : '',
    avatar: u.image_url ?? '',
    employmentStatus: raw?.employment_status ?? '',
    gender: u.gender ?? '',
    dob: u.date_of_birth ? new Date(u.date_of_birth).toISOString().split('T')[0] : '',
    cnic: u.cnic ?? null,
  };
}

const EMPTY_FORM: ProfileEditForm = { first_name: '', last_name: '', phone: '', date_of_birth: '', image_url: '' };

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return <p id={id} role="alert" className="text-xs text-destructive">{message}</p>;
}

function fmtDate(iso: string) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
}

function exportProfileText(emp: Employee, balances: any[], latest: any) {
  const lines = [
    `HRMony — Employee Profile Export`,
    `Generated: ${new Date().toLocaleString()}`,
    ``,
    `── Personal ──────────────────────────────`,
    `Name       : ${emp.name}`,
    `Email      : ${emp.email}`,
    `Phone      : ${emp.phone || '—'}`,
    `Date of Birth: ${fmtDate(emp.dob)}`,
    `Gender     : ${emp.gender || '—'}`,
    `CNIC       : ${emp.cnic || '—'}`,
    ``,
    `── Employment ────────────────────────────`,
    `Department : ${emp.department || '—'}`,
    `Position   : ${emp.position || '—'}`,
    `Status     : ${emp.status}`,
    `Hire Date  : ${fmtDate(emp.hireDate)}`,
    ``,
    `── Leave Balances ────────────────────────`,
    ...balances.map((b: any) => {
      const name = b.leave_types?.name ?? 'Leave';
      const allocated = (Number(b.total_allocated) || 0) + (Number(b.carried_forward) || 0);
      const used = Number(b.used) || 0;
      return `${name.padEnd(18)}: ${used} used / ${allocated} allocated`;
    }),
  ];
  if (latest) {
    const period = payrollPeriod(latest).label;
    lines.push(
      ``,
      `── Latest Payroll (${period}) ──────────────`,
      `Gross Salary    : PKR ${payrollGross(latest).toLocaleString('en-PK', { minimumFractionDigits: 2 })}`,
      `Total Deductions: PKR ${Number(latest.total_deductions ?? latest.deductions ?? 0).toLocaleString('en-PK', { minimumFractionDigits: 2 })}`,
      `Net Salary      : PKR ${Number(latest.net_salary ?? 0).toLocaleString('en-PK', { minimumFractionDigits: 2 })}`,
    );
  }
  const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `profile-${emp.name.replace(/\s+/g, '-')}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}

// ─── leave balance bar ────────────────────────────────────────────────────────

function LeaveBalanceBar({ name, used, allocated }: { name: string; used: number; allocated: number }) {
  const pct = allocated > 0 ? Math.min(100, Math.round((used / allocated) * 100)) : 0;
  const remaining = Math.max(0, allocated - used);
  const color = pct >= 90 ? 'bg-red-500' : pct >= 60 ? 'bg-amber-500' : 'bg-primary';
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <span className="font-semibold text-foreground">{name}</span>
        <span className="text-muted-foreground text-xs font-medium">{remaining} remaining / {allocated} total</span>
      </div>
      <div className="h-2.5 rounded-full bg-muted/40 border overflow-hidden">
        <div
          className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <p className="text-xs text-muted-foreground">{used} days used ({pct}%)</p>
    </div>
  );
}

// ─── info row ────────────────────────────────────────────────────────────────

function InfoRow({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-2xl bg-muted/40 border hover:bg-muted transition-colors">
      <div className="w-9 h-9 flex-shrink-0 flex items-center justify-center rounded-xl bg-primary/10">
        <Icon className="w-4 h-4 text-primary" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground font-medium">{label}</p>
        <p className="text-sm font-semibold text-foreground break-words">
          {value || <span className="italic text-muted-foreground font-normal">Not provided</span>}
        </p>
      </div>
    </div>
  );
}

// ─── section header ───────────────────────────────────────────────────────────

function SectionHeader({
  icon: Icon,
  title,
  href,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  href?: string;
}) {
  return (
    <div className="flex items-center justify-between mb-5">
      <div className="flex items-center gap-3">
        <Icon className="h-5 w-5 text-primary" />
        <h2 className="text-lg font-bold text-gray-900">{title}</h2>
      </div>
      {href && (
        <Button asChild variant="ghost" size="sm" className="gap-1">
          <Link href={href} aria-label={`View all: ${title}`}>
            View all <ChevronRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </Button>
      )}
    </div>
  );
}

// ─── glass panel ─────────────────────────────────────────────────────────────

const GLASS_SURFACE = "bg-card shadow-sm border";

function GlassPanel({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`${GLASS_SURFACE} rounded-xl p-6 ${className}`}>
      {children}
    </div>
  );
}

// ─── main page ────────────────────────────────────────────────────────────────

interface MyProfileProps {
  leaveHref: string;
  /** Left out for HR managers: the API gives own payslips and documents to employees only. */
  payrollHref?: string;
}

export function MyProfile({ leaveHref, payrollHref }: MyProfileProps) {
  const router = useRouter();
  const { user } = useAuth();
  const dispatch = useAppDispatch();
  const { toast } = useToast();

  const rawEmployee = useAppSelector((s) => s.employees.myEmployee);
  const myEmployeeLoading = useAppSelector((s) => s.employees.myEmployeeLoading);
  const rawLeaveBalances = useAppSelector((s) => s.leave.myLeaveBalances);
  const myLeaveBalances = useMemo(
    () => mergeLeaveTypesWithBalanceRecords([], rawLeaveBalances ?? [], new Date().getFullYear()),
    [rawLeaveBalances],
  );
  const myLeaves = useAppSelector((s) => s.leave.myLeaves) ?? [];
  const myPayrolls = useAppSelector((s) => s.payroll.myPayrolls) ?? [];
  const payrollLoading = useAppSelector((s) => s.payroll.isLoading);

  const [showEditDialog, setShowEditDialog] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editForm, setEditForm] = useState<ProfileEditForm>(EMPTY_FORM);
  const [initialForm, setInitialForm] = useState<ProfileEditForm>(EMPTY_FORM);
  const [editErrors, setEditErrors] = useState<ProfileEditErrors>({});

  const loadEmployee = useCallback(() => {
    dispatch(fetchMyEmployee(payrollHref ? undefined : { fromUserProfile: true }));
  }, [dispatch, payrollHref]);

  const leaveOn = useFeature("leave");
  const payrollOn = useFeature("payroll") && !!payrollHref;

  useEffect(() => {
    loadEmployee();
    if (leaveOn) {
      dispatch(fetchMyLeaveBalances(new Date().getFullYear()));
      dispatch(fetchMyLeaves(undefined));
    }
    if (payrollOn) dispatch(fetchMyPayrolls(undefined));
  }, [dispatch, loadEmployee, leaveOn, payrollOn]);

  const employee: Employee | undefined = useMemo(
    () => rawEmployee ? mapApiToEmployee(rawEmployee, user) : undefined,
    [rawEmployee, user],
  );

  const latestPayroll = myPayrolls[0] ?? null;


  const recentLeaves = useMemo(() => [...myLeaves].slice(0, 4), [myLeaves]);

  const openEdit = () => {
    if (!employee) return;
    const current: ProfileEditForm = {
      first_name: employee.firstName,
      last_name: employee.lastName,
      phone: employee.phone,
      date_of_birth: employee.dob,
      image_url: employee.avatar,
    };
    setInitialForm(current);
    setEditForm(current);
    setEditErrors({});
    setShowEditDialog(true);
  };

  const changeField = (key: keyof ProfileEditForm, value: string) => {
    setEditForm((f) => ({ ...f, [key]: value }));
    setEditErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const saveEdit = async () => {
    const { data, errors } = buildProfileUpdate(initialForm, editForm);
    setEditErrors(errors);
    if (Object.keys(errors).length > 0) return;
    if (Object.keys(data).length === 0) {
      setShowEditDialog(false);
      return;
    }
    setSaving(true);
    try {
      await apiClient.updateProfile(data);
      toast({ title: 'Profile updated', description: 'Your changes have been saved.' });
      setShowEditDialog(false);
      loadEmployee();
    } catch (e) {
      toast({ title: 'Update failed', description: e instanceof Error ? e.message : 'Could not save profile.', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  // ── guards ────────────────────────────────────────────────────────────────

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <GlassPanel className="text-center max-w-sm">
          <p className="text-muted-foreground mb-4">You need to be logged in to view your profile.</p>
          <Button onClick={() => router.push('/login')}>Go to Login</Button>
        </GlassPanel>
      </div>
    );
  }

  if (myEmployeeLoading) {
    return (
      <div className="space-y-6">
        <div className="h-48 rounded-xl bg-muted/40 animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-7 gap-6">
          {[1, 2, 3].map(i => <div key={i} className="h-64 rounded-xl bg-muted/40 animate-pulse lg:col-span-2" />)}
        </div>
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="mx-auto max-w-lg space-y-6">
        <GlassPanel>
          <h1 className="text-2xl font-semibold text-foreground">
            {`${user.first_name ?? ''} ${user.last_name ?? ''}`.trim() || user.email}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">{user.email}</p>
          <p className="text-muted-foreground mt-4">
            Your employee details could not be loaded. If you have no employee record yet, ask your administrator to add one.
          </p>
          <Button className="mt-4" variant="outline" onClick={loadEmployee}>Try again</Button>
        </GlassPanel>
        <GlassPanel>
          <SectionHeader icon={ShieldCheck} title="Change password" />
          <ChangePasswordForm />
        </GlassPanel>
      </div>
    );
  }

  // ── render ────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6">

      {/* ── Hero card ─────────────────────────────────────────────────────── */}
      <div>
        <div className="relative bg-card rounded-xl shadow-sm border overflow-hidden">
          {/* Gradient banner */}
          <div className="h-36 bg-primary relative">
            {/* action buttons top-right */}
            <div className="absolute top-4 right-4 flex gap-2">
              <Button
                size="sm"
                variant="secondary"
                className="gap-1.5 bg-background text-foreground hover:bg-muted"
                onClick={openEdit}
              >
                <Edit className="w-3.5 h-3.5" /> Edit Profile
              </Button>
              <Button
                size="sm"
                variant="secondary"
                className="gap-1.5 bg-background text-foreground hover:bg-muted"
                onClick={() => exportProfileText(employee, myLeaveBalances, latestPayroll)}
              >
                <Download className="w-3.5 h-3.5" /> Export
              </Button>
            </div>
          </div>

          {/* Avatar + identity row */}
          <div className="px-6 pb-6">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-12">
              {/* Avatar */}
              <div className="relative flex-shrink-0">
                <Avatar className="w-24 h-24 border-4 border-white shadow-xl">
                  <AvatarImage src={employee.avatar} alt={employee.name} />
                  <AvatarFallback className="text-3xl font-bold bg-muted text-primary">
                    {employee.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <button
                  onClick={openEdit}
                  className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center shadow-lg hover:opacity-90 border-2 border-white"
                  aria-label="Change photo link"
                >
                  <Camera className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Name + meta */}
              <div className="flex-1 sm:pb-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-semibold text-foreground">{employee.name}</h1>
                  <StatusBadge status={employee.status} />
                </div>
                <p className="text-muted-foreground text-sm mt-0.5">{employee.position || '—'}</p>
                <div className="flex flex-wrap gap-3 mt-2 text-xs text-muted-foreground">
                  {employee.department && (
                    <span className="flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5" /> {employee.department}
                    </span>
                  )}
                  {employee.hireDate && (
                    <span className="flex items-center gap-1">
                      <CalendarDays className="w-3.5 h-3.5" /> Joined {fmtDate(employee.hireDate)}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <User className="w-3.5 h-3.5" /> EMP-{employee.id}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── 3-column body ─────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-7 gap-6 items-start">

        {/* ── Column 1: Personal Information ──────────────────────────────── */}
        <div
          className="lg:col-span-2"
        >
          <GlassPanel>
            <SectionHeader icon={User} title="Personal Information" />
            <div className="space-y-2">
              <InfoRow icon={Mail} label="Email" value={employee.email} />
              <InfoRow icon={Phone} label="Phone" value={employee.phone} />
              <InfoRow icon={Calendar} label="Date of Birth" value={fmtDate(employee.dob)} />
              <InfoRow icon={User} label="Gender" value={employee.gender} />
              <InfoRow icon={FileText} label="CNIC" value={employee.cnic} />
              <InfoRow icon={Briefcase} label="Position" value={employee.position} />
              {(payrollHref || employee.department) && (
                <InfoRow icon={Building2} label="Department" value={employee.department} />
              )}
            </div>
          </GlassPanel>
        </div>

        {/* ── Column 2: Leave Balances + Recent Requests ───────────────────── */}
        {leaveOn && <div
          className="lg:col-span-3 space-y-6"
        >
          {/* Leave balance bars */}
          <GlassPanel>
            <SectionHeader
              icon={CalendarDays}
              title={`Leave Balances — ${new Date().getFullYear()}`}
              href={leaveHref}
            />
            {myLeaveBalances.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">No leave balance data yet.</p>
            ) : (
              <div className="space-y-5">
                {myLeaveBalances.map((b) => (
                  <LeaveBalanceBar key={b.id} name={b.leave_types?.name ?? 'Leave'} used={b.used} allocated={leaveAllocated(b)} />
                ))}
              </div>
            )}
          </GlassPanel>

          {/* Recent leave requests */}
          <GlassPanel>
            <SectionHeader
              icon={Calendar}
              title="Recent Leave Requests"
              href={leaveHref}
            />
            {recentLeaves.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">No leave requests yet.</p>
            ) : (
              <div className="space-y-3">
                {recentLeaves.map((leave: any) => (
                  <div
                    key={leave.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border bg-muted/40 p-3.5 hover:bg-muted transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">
                        {(leave.leave_types as any)?.name ?? leave.leaveType ?? 'Leave'}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {leave.start_date?.slice(0, 10) ?? ''} → {leave.end_date?.slice(0, 10) ?? ''}
                      </p>
                    </div>
                    <StatusBadge status={leave.status} />
                  </div>
                ))}
              </div>
            )}
          </GlassPanel>
        </div>}

        {/* ── Column 3: Payroll + Security + Documents ─────────────────────── */}
        <div
          className={`${leaveOn ? "lg:col-span-2" : "lg:col-span-5"} space-y-6`}
        >
          {/* Payroll summary */}
          {payrollOn && <GlassPanel>
            <SectionHeader
              icon={CreditCard}
              title="Payroll Summary"
              href={payrollHref}
            />
            {payrollLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map(i => <div key={i} className="h-5 rounded-xl bg-muted/40 animate-pulse" />)}
              </div>
            ) : !latestPayroll ? (
              <p className="text-sm text-muted-foreground text-center py-6">No payslip available yet.</p>
            ) : (
              <>
                <p className="text-xs text-muted-foreground mb-4 font-medium">
                  Latest: {payrollPeriod(latestPayroll).label}
                </p>
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 rounded-2xl bg-muted/40 border">
                    <span className="text-sm text-muted-foreground">Gross Salary</span>
                    <span className="text-sm font-semibold text-foreground">{formatPKR(payrollGross(latestPayroll))}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 rounded-2xl bg-red-50/60 border border-red-100">
                    <span className="text-sm text-muted-foreground">Deductions</span>
                    <span className="text-sm font-semibold text-red-600">− {formatPKR(latestPayroll.total_deductions ?? latestPayroll.deductions)}</span>
                  </div>
                </div>
                <div className="mt-4 p-4 rounded-2xl bg-primary/5 border border-primary/20">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-sm text-foreground">Net Salary</span>
                    <span className="font-bold text-lg text-primary">{formatPKR(latestPayroll.net_salary)}</span>
                  </div>
                </div>
              </>
            )}
          </GlassPanel>}

          {/* Account & Security */}
          <GlassPanel>
            <SectionHeader
              icon={ShieldCheck}
              title="Account"
            />
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 rounded-2xl bg-muted/40 border">
                <span className="text-sm text-muted-foreground">Account status</span>
                <StatusBadge status={employee.status} />
              </div>
              <div className="flex justify-between items-center p-3 rounded-2xl bg-muted/40 border">
                <span className="text-sm text-muted-foreground">Employee since</span>
                <span className="text-xs font-medium text-foreground">{fmtDate(employee.hireDate)}</span>
              </div>
            </div>
          </GlassPanel>

          <GlassPanel>
            <SectionHeader icon={ShieldCheck} title="Change password" />
            <ChangePasswordForm />
          </GlassPanel>

          {/* Documents */}
          {payrollHref && <GlassPanel>
            <SectionHeader
              icon={FileText}
              title="Documents"
            />
            <EmployeeDocuments employeeId={Number(employee.id)} hrView={false} />
          </GlassPanel>}
        </div>
      </div>

      <NotificationPreferencesCard
        scope="user"
        categories={NOTIFICATION_CATEGORIES}
        className={GLASS_SURFACE}
      />

      {/* ── Edit Profile Dialog ────────────────────────────────────────────── */}
      <Dialog open={showEditDialog} onOpenChange={(o) => { if (!saving) setShowEditDialog(o); }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Profile</DialogTitle>
            <DialogDescription>
              Update your personal information, then choose Save changes.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-2">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="ep-fname">First name</Label>
                <Input
                  id="ep-fname"
                  value={editForm.first_name}
                  onChange={(e) => changeField('first_name', e.target.value)}
                  disabled={saving}
                  aria-invalid={!!editErrors.first_name}
                  aria-describedby={editErrors.first_name ? 'ep-fname-error' : undefined}
                />
                <FieldError id="ep-fname-error" message={editErrors.first_name} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ep-lname">Last name</Label>
                <Input
                  id="ep-lname"
                  value={editForm.last_name}
                  onChange={(e) => changeField('last_name', e.target.value)}
                  disabled={saving}
                  aria-invalid={!!editErrors.last_name}
                  aria-describedby={editErrors.last_name ? 'ep-lname-error' : undefined}
                />
                <FieldError id="ep-lname-error" message={editErrors.last_name} />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ep-phone">Phone number</Label>
              <Input
                id="ep-phone"
                type="tel"
                value={editForm.phone}
                onChange={(e) => changeField('phone', e.target.value)}
                disabled={saving}
                aria-invalid={!!editErrors.phone}
                aria-describedby={editErrors.phone ? 'ep-phone-error' : undefined}
                placeholder="+92 300 0000000"
              />
              <FieldError id="ep-phone-error" message={editErrors.phone} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ep-dob">Date of birth</Label>
              <Input
                id="ep-dob"
                type="date"
                value={editForm.date_of_birth}
                onChange={(e) => changeField('date_of_birth', e.target.value)}
                disabled={saving}
                aria-invalid={!!editErrors.date_of_birth}
                aria-describedby={editErrors.date_of_birth ? 'ep-dob-error' : undefined}
                min="1900-01-01"
                max={localToday()}
              />
              <FieldError id="ep-dob-error" message={editErrors.date_of_birth} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ep-avatar">Profile photo URL</Label>
              <Input
                id="ep-avatar"
                type="url"
                value={editForm.image_url}
                onChange={(e) => changeField('image_url', e.target.value)}
                disabled={saving}
                aria-invalid={!!editErrors.image_url}
                aria-describedby={editErrors.image_url ? 'ep-avatar-error' : undefined}
                placeholder="https://…"
              />
              <FieldError id="ep-avatar-error" message={editErrors.image_url} />
              {editForm.image_url && (
                <div className="flex items-center gap-2 mt-1">
                  <Avatar className="h-10 w-10 border">
                    <AvatarImage src={editForm.image_url} />
                    <AvatarFallback className="text-xs">
                      {editForm.first_name?.[0]}{editForm.last_name?.[0]}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-xs text-muted-foreground">Preview</span>
                </div>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" disabled={saving} onClick={() => setShowEditDialog(false)}>
              <X className="w-4 h-4 mr-1" /> Cancel
            </Button>
            <Button disabled={saving} onClick={() => void saveEdit()}>
              {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              Save changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
