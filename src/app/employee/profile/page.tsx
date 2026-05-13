'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  CheckCircle2,
  XCircle,
  Clock3,
  Loader2,
  Save,
  X,
  Camera,
  TrendingUp,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchMyPayrolls } from '@/store/slices/payrollSlice';
import { fetchMyEmployee } from '@/store/slices/employeesSlice';
import { fetchMyLeaveBalances, fetchMyLeaves } from '@/store/slices/leaveSlice';
import { apiClient } from '@/lib/api';
import { useToast } from '@/components/ui/use-toast';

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
    const period = new Date(latest.period_start).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    lines.push(
      ``,
      `── Latest Payroll (${period}) ──────────────`,
      `Gross Salary    : PKR ${Number(latest.gross_salary ?? 0).toLocaleString('en-PK', { minimumFractionDigits: 2 })}`,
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
  const color = pct >= 90 ? 'bg-red-500' : pct >= 60 ? 'bg-amber-500' : 'bg-[hsl(var(--employee-primary))]';
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm">
        <span className="font-medium text-foreground">{name}</span>
        <span className="text-muted-foreground text-xs">{remaining} remaining / {allocated} total</span>
      </div>
      <div className="h-2 rounded-full bg-muted overflow-hidden">
        <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <p className="text-xs text-muted-foreground">{used} days used ({pct}%)</p>
    </div>
  );
}

// ─── mini status badge ────────────────────────────────────────────────────────

function LeaveStatusBadge({ status }: { status: string }) {
  if (status === 'approved') return <Badge variant="outline" className="text-xs border-green-500 text-green-700 bg-green-50"><CheckCircle2 className="h-3 w-3 mr-1" />Approved</Badge>;
  if (status === 'rejected') return <Badge variant="outline" className="text-xs border-red-400 text-red-700 bg-red-50"><XCircle className="h-3 w-3 mr-1" />Rejected</Badge>;
  return <Badge variant="outline" className="text-xs border-yellow-400 text-yellow-700 bg-yellow-50"><Clock3 className="h-3 w-3 mr-1" />Pending</Badge>;
}

// ─── info row ────────────────────────────────────────────────────────────────

function InfoRow({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-9 h-9 flex-shrink-0 flex items-center justify-center rounded-lg bg-[hsl(var(--employee-primary))]/10">
        <Icon className="w-4 h-4 text-[hsl(var(--employee-primary))]" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-medium text-foreground break-words">{value || <span className="italic text-muted-foreground">Not provided</span>}</p>
      </div>
    </div>
  );
}

// ─── main page ────────────────────────────────────────────────────────────────

export default function EmployeeProfilePage() {
  const router = useRouter();
  const { user } = useAuth();
  const dispatch = useAppDispatch();
  const { toast } = useToast();

  const rawEmployee = useAppSelector((s) => s.employees.myEmployee);
  const myEmployeeLoading = useAppSelector((s) => s.employees.myEmployeeLoading);
  const myLeaveBalances = useAppSelector((s) => s.leave.myLeaveBalances) ?? [];
  const myLeaves = useAppSelector((s) => s.leave.myLeaves) ?? [];
  const myPayrolls = useAppSelector((s) => s.payroll.myPayrolls) ?? [];
  const payrollLoading = useAppSelector((s) => s.payroll.isLoading);

  const [showEditDialog, setShowEditDialog] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editForm, setEditForm] = useState({ first_name: '', last_name: '', phone: '', date_of_birth: '', image_url: '' });

  useEffect(() => {
    dispatch(fetchMyEmployee());
    dispatch(fetchMyLeaveBalances(new Date().getFullYear()));
    dispatch(fetchMyLeaves(undefined));
    dispatch(fetchMyPayrolls(undefined));
  }, [dispatch]);

  const employee: Employee | undefined = useMemo(
    () => rawEmployee ? mapApiToEmployee(rawEmployee, user) : undefined,
    [rawEmployee, user],
  );

  const latestPayroll = myPayrolls[0] ?? null;

  const fmtPKR = (v: number | null | undefined) =>
    v == null ? '—' : `PKR ${Number(v).toLocaleString('en-PK', { minimumFractionDigits: 2 })}`;

  const recentLeaves = useMemo(() => [...myLeaves].slice(0, 4), [myLeaves]);

  const openEdit = () => {
    if (!employee) return;
    setEditForm({
      first_name: employee.firstName,
      last_name: employee.lastName,
      phone: employee.phone,
      date_of_birth: employee.dob,
      image_url: employee.avatar,
    });
    setShowEditDialog(true);
  };

  const saveEdit = async () => {
    setSaving(true);
    try {
      const body: Record<string, string> = {};
      if (editForm.first_name.trim()) body.first_name = editForm.first_name.trim();
      if (editForm.last_name.trim()) body.last_name = editForm.last_name.trim();
      if (editForm.phone.trim()) body.phone = editForm.phone.trim();
      if (editForm.date_of_birth) body.date_of_birth = editForm.date_of_birth;
      if (editForm.image_url.trim()) body.image_url = editForm.image_url.trim();
      await apiClient.updateProfile(body);
      toast({ title: 'Profile updated', description: 'Your changes have been saved.' });
      setShowEditDialog(false);
      dispatch(fetchMyEmployee());
    } catch (e) {
      toast({ title: 'Update failed', description: e instanceof Error ? e.message : 'Could not save profile.', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  // ── guards ────────────────────────────────────────────────────────────────

  if (!user) {
    return (
      <div className="container mx-auto p-6">
        <Card><CardContent className="p-8 text-center">
          <p className="text-muted-foreground mb-4">You need to be logged in to view your profile.</p>
          <Button onClick={() => router.push('/login')}>Go to Login</Button>
        </CardContent></Card>
      </div>
    );
  }

  if (myEmployeeLoading) {
    return (
      <div className="container mx-auto p-6 space-y-4">
        {[1, 2, 3].map(i => <div key={i} className="h-32 rounded-2xl bg-muted animate-pulse" />)}
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="container mx-auto p-6">
        <Card><CardContent className="p-8 text-center">
          <p className="text-muted-foreground mb-4">Your employee profile could not be found.</p>
          <Button onClick={() => router.back()}>Go Back</Button>
        </CardContent></Card>
      </div>
    );
  }

  const statusColor = employee.status === 'Active'
    ? 'border-green-400 text-green-700 bg-green-50'
    : employee.status === 'On Leave'
    ? 'border-yellow-400 text-yellow-700 bg-yellow-50'
    : 'border-gray-300 text-muted-foreground';

  // ── render ────────────────────────────────────────────────────────────────

  return (
    <div className="container mx-auto p-4 sm:p-6 space-y-6">

      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
        className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold text-foreground">My Profile</h1>
          <p className="text-sm text-muted-foreground">View and manage your personal information</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={openEdit} className="gap-2">
            <Edit className="w-4 h-4" /> Edit Profile
          </Button>
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => exportProfileText(employee, myLeaveBalances, latestPayroll)}
          >
            <Download className="w-4 h-4" /> Export
          </Button>
        </div>
      </motion.div>

      {/* Body — 3-column grid */}
      <div className="grid grid-cols-1 lg:grid-cols-7 gap-6 items-start">

        {/* ── Column 1: Identity sidebar ── */}
        <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05, duration: 0.4 }}
          className="lg:col-span-2 space-y-5"
        >
          {/* Avatar + name card */}
          <Card className="overflow-hidden">
            <div className="h-20 bg-gradient-to-br from-[hsl(var(--employee-primary))]/70 to-[hsl(var(--employee-secondary))]/70" />
            <CardContent className="px-6 pb-6 -mt-10">
              <div className="relative w-fit mx-auto mb-3">
                <Avatar className="w-20 h-20 border-4 border-background shadow">
                  <AvatarImage src={employee.avatar} alt={employee.name} />
                  <AvatarFallback className="text-2xl bg-[hsl(var(--employee-primary))]/20 text-[hsl(var(--employee-primary))]">
                    {employee.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <button
                  onClick={openEdit}
                  className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[hsl(var(--employee-primary))] text-white flex items-center justify-center shadow hover:opacity-90"
                  title="Update photo"
                >
                  <Camera className="w-3 h-3" />
                </button>
              </div>
              <div className="text-center space-y-1">
                <h2 className="text-lg font-bold text-foreground">{employee.name}</h2>
                <p className="text-sm text-muted-foreground">{employee.position || employee.department}</p>
                <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                  <Badge variant="outline" className="text-xs bg-muted text-muted-foreground border-border">
                    EMP-{employee.id}
                  </Badge>
                  <Badge variant="outline" className={`text-xs ${statusColor}`}>
                    {employee.status}
                  </Badge>
                </div>
              </div>
              <div className="mt-5 space-y-2 border-t pt-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Department</span>
                  <span className="font-medium text-foreground">{employee.department || '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Joined</span>
                  <span className="font-medium text-foreground">{fmtDate(employee.hireDate)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Personal info card */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <User className="w-4 h-4 text-[hsl(var(--employee-primary))]" />
                Personal Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <InfoRow icon={Mail} label="Email" value={employee.email} />
              <InfoRow icon={Phone} label="Phone" value={employee.phone} />
              <InfoRow icon={Calendar} label="Date of Birth" value={fmtDate(employee.dob)} />
              <InfoRow icon={User} label="Gender" value={employee.gender} />
              <InfoRow icon={FileText} label="CNIC" value={employee.cnic} />
              <InfoRow icon={Briefcase} label="Position" value={employee.position} />
              <InfoRow icon={Building2} label="Department" value={employee.department} />
            </CardContent>
          </Card>
        </motion.div>

        {/* ── Column 2: Leave balances + recent requests ── */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.4 }}
          className="lg:col-span-3 space-y-5"
        >
          {/* Leave balance bars */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[hsl(var(--employee-primary))]" />
                  Leave Balances — {new Date().getFullYear()}
                </CardTitle>
                <Link href="/employee/leave-requests">
                  <Button variant="ghost" size="sm" className="text-xs text-[hsl(var(--employee-primary))]">View all</Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              {myLeaveBalances.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">No leave balance data yet.</p>
              ) : (
                myLeaveBalances.map((b: any) => {
                  const name = (b.leave_types as any)?.name ?? 'Leave';
                  const allocated = (Number(b.total_allocated) || 0) + (Number(b.carried_forward) || 0);
                  const used = Number(b.used) || 0;
                  return <LeaveBalanceBar key={b.id} name={name} used={used} allocated={allocated} />;
                })
              )}
            </CardContent>
          </Card>

          {/* Recent leave requests */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[hsl(var(--employee-primary))]" />
                  Recent Leave Requests
                </CardTitle>
                <Link href="/employee/leave-requests">
                  <Button variant="ghost" size="sm" className="text-xs text-[hsl(var(--employee-primary))]">View all</Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {recentLeaves.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">No leave requests yet.</p>
              ) : (
                <div className="space-y-3">
                  {recentLeaves.map((leave: any) => (
                    <div key={leave.id} className="flex items-center justify-between gap-2 rounded-lg border p-3">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {(leave.leave_types as any)?.name ?? leave.leaveType ?? 'Leave'}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {leave.start_date?.slice(0, 10) ?? ''} → {leave.end_date?.slice(0, 10) ?? ''}
                        </p>
                      </div>
                      <LeaveStatusBadge status={leave.status} />
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* ── Column 3: Payroll + security ── */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.4 }}
          className="lg:col-span-2 space-y-5"
        >
          {/* Payroll summary */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[hsl(var(--employee-primary))]" />
                  Payroll Summary
                </CardTitle>
                <Link href="/employee/payroll">
                  <Button variant="ghost" size="sm" className="text-xs text-[hsl(var(--employee-primary))]">View all</Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {payrollLoading ? (
                <div className="space-y-2">
                  {[1, 2, 3].map(i => <div key={i} className="h-4 rounded bg-muted animate-pulse" />)}
                </div>
              ) : !latestPayroll ? (
                <p className="text-sm text-muted-foreground text-center py-4">No payslip available yet.</p>
              ) : (
                <>
                  <p className="text-xs text-muted-foreground mb-4">
                    Latest: {new Date(latestPayroll.period_start).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                  </p>
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Gross Salary</span>
                      <span className="font-medium text-foreground">{fmtPKR(latestPayroll.gross_salary)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Deductions</span>
                      <span className="font-medium text-red-600">− {fmtPKR(latestPayroll.total_deductions ?? latestPayroll.deductions)}</span>
                    </div>
                  </div>
                  <div className="border-t mt-4 pt-3 flex justify-between items-center">
                    <span className="font-semibold text-sm text-foreground">Net Salary</span>
                    <span className="font-bold text-base text-[hsl(var(--employee-accent))]">{fmtPKR(latestPayroll.net_salary)}</span>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Account & security */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[hsl(var(--employee-primary))]" />
                Account & Security
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Email verified</span>
                <Badge variant="outline" className="text-xs border-green-500 text-green-700 bg-green-50">
                  <CheckCircle2 className="w-3 h-3 mr-1" /> Verified
                </Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Account status</span>
                <Badge variant="outline" className={`text-xs ${statusColor}`}>{employee.status}</Badge>
              </div>
              <div className="flex justify-between items-center text-xs text-muted-foreground">
                <span>Employee since</span>
                <span>{fmtDate(employee.hireDate)}</span>
              </div>
            </CardContent>
          </Card>

          {/* Documents placeholder */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <FileText className="w-4 h-4 text-[hsl(var(--employee-primary))]" />
                Documents
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground text-center py-4">
                No documents uploaded yet.
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* ── Edit Profile Dialog ── */}
      <Dialog open={showEditDialog} onOpenChange={(o) => { if (!saving) setShowEditDialog(o); }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Profile</DialogTitle>
            <DialogDescription>
              Update your personal information. Changes are saved immediately.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="ep-fname">First name</Label>
                <Input
                  id="ep-fname"
                  value={editForm.first_name}
                  onChange={(e) => setEditForm(f => ({ ...f, first_name: e.target.value }))}
                  disabled={saving}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ep-lname">Last name</Label>
                <Input
                  id="ep-lname"
                  value={editForm.last_name}
                  onChange={(e) => setEditForm(f => ({ ...f, last_name: e.target.value }))}
                  disabled={saving}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ep-phone">Phone number</Label>
              <Input
                id="ep-phone"
                type="tel"
                value={editForm.phone}
                onChange={(e) => setEditForm(f => ({ ...f, phone: e.target.value }))}
                disabled={saving}
                placeholder="+92 300 0000000"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ep-dob">Date of birth</Label>
              <Input
                id="ep-dob"
                type="date"
                value={editForm.date_of_birth}
                onChange={(e) => setEditForm(f => ({ ...f, date_of_birth: e.target.value }))}
                disabled={saving}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ep-avatar">Profile photo URL</Label>
              <Input
                id="ep-avatar"
                type="url"
                value={editForm.image_url}
                onChange={(e) => setEditForm(f => ({ ...f, image_url: e.target.value }))}
                disabled={saving}
                placeholder="https://…"
              />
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
