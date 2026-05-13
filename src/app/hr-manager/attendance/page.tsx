"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { motion } from "framer-motion";
import { 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Calendar,
  CalendarDays,
  Download,
  Search,
  Edit,
  MoreHorizontal,
  TrendingUp,
  UserCheck,
  UserX,
  Timer,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Info,
  Ticket,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { useTheme } from '@/hooks/useTheme';
import { useShifts } from '@/hooks/useShifts';
import { Attendance, AttendanceQueryDto, AttendanceStatus, UpdateAttendanceDto } from '@/types/attendance.types';
import { useToast } from '@/components/ui/use-toast';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchAttendances, updateAttendance as updateAttendanceThunk } from '@/store/slices/attendanceSlice';
import { fetchDepartments } from '@/store/slices/organizationSlice';
import { fetchEmployees } from '@/store/slices/employeesSlice';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { formatAttendanceUserRole, isEmployeeUserRole } from '@/lib/attendanceScope';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { MyAttendanceSelfService } from '@/components/attendance/MyAttendanceSelfService';
import { MarkAttendanceForUserDialog } from '@/components/attendance/MarkAttendanceForUserDialog';
import KPICard from '@/components/KPICard';
import LeaveManagement from '@/components/LeaveManagement';
import TicketManagement from '@/components/TicketManagement';
import { cn } from '@/lib/utils';

export default function HRManagerAttendance() {
  const { themeClasses, cssVariables } = useTheme();
  const { toast } = useToast();
  const dispatch = useAppDispatch();

  // Redux state
  const attendances = useAppSelector((state) => state.attendance.attendances) ?? [];
  const listLoading = useAppSelector((state) => state.attendance.listLoading);
  const mutationLoading = useAppSelector((state) => state.attendance.mutationLoading);
  const error = useAppSelector((state) => state.attendance.error) ?? null;
  const pagination = useAppSelector((state) => state.attendance.pagination);
  
  // State management
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState<number | undefined>(undefined);
  const [selectedStatus, setSelectedStatus] = useState<AttendanceStatus | undefined>(undefined);
  const [selectedShiftId, setSelectedShiftId] = useState<number | undefined>(undefined);
  const [dateFrom, setDateFrom] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().split('T')[0];
  });
  const [dateTo, setDateTo] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | undefined>(undefined);
  const [currentPage, setCurrentPage] = useState(1);
  const pageLimit = 20;
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [selectedAttendance, setSelectedAttendance] = useState<Attendance | null>(null);
  const [updateReason, setUpdateReason] = useState("");
  const [updateCheckIn, setUpdateCheckIn] = useState("");
  const [updateCheckOut, setUpdateCheckOut] = useState("");
  const [updateShiftId, setUpdateShiftId] = useState("");
  const [showMarkForUser, setShowMarkForUser] = useState(false);

  // Fetch departments from Redux & shifts from hook
  const departments = useAppSelector((state) => state.organization.departments) ?? [];
  const rosterEmployees = useAppSelector((state) => state.employees.employees) ?? [];
  const { shifts } = useShifts();

  const employeesForAttendanceFilter = useMemo(
    () =>
      [...rosterEmployees]
        .filter((e) => isEmployeeUserRole(e.role))
        .sort((a, b) => a.name.localeCompare(b.name)),
    [rosterEmployees],
  );

  useEffect(() => {
    dispatch(fetchDepartments({ page: 1, limit: 100 }));
  }, [dispatch]);

  useEffect(() => {
    dispatch(fetchEmployees({ page: 1, pageSize: 100, filters: {} }));
  }, [dispatch]);

  React.useEffect(() => {
    if (showUpdateModal && selectedAttendance) {
      setUpdateShiftId(selectedAttendance.shifts?.id ? String(selectedAttendance.shifts.id) : "");
    }
  }, [showUpdateModal, selectedAttendance]);

  // Build query for attendance (memoized to prevent unnecessary re-renders)
  const attendanceQuery: AttendanceQueryDto = useMemo(() => ({
    department_id: selectedDepartment,
    status: selectedStatus,
    employee_id: selectedEmployeeId,
    shift_id: selectedShiftId,
    from: dateFrom,
    to: dateTo,
    page: currentPage,
    limit: pageLimit,
  }), [selectedDepartment, selectedStatus, selectedEmployeeId, selectedShiftId, dateFrom, dateTo, currentPage]);

  // Fetch attendances via Redux
  React.useEffect(() => {
    dispatch(fetchAttendances(attendanceQuery));
  }, [dispatch, attendanceQuery]);

  // Filter attendances by search term
  const filteredAttendance = attendances.filter((record) => {
    if (!searchTerm) return true;
    const employee = record.employees?.users_employees_user_idTousers;
    if (!employee) return false;
    const name = `${employee.first_name} ${employee.last_name}`.toLowerCase();
    const email = employee.email?.toLowerCase() || "";
    return name.includes(searchTerm.toLowerCase()) || email.includes(searchTerm.toLowerCase());
  });

  // Calculate statistics
  const totalEmployees = attendances.length;
  const presentEmployees = attendances.filter(r => r.status === AttendanceStatus.PRESENT).length;
  const lateEmployees = attendances.filter(r => r.status === AttendanceStatus.LATE).length;
  const absentEmployees = attendances.filter(r => r.status === AttendanceStatus.ABSENT).length;
  const attendanceRate = totalEmployees > 0 
    ? (((presentEmployees + lateEmployees) / totalEmployees) * 100).toFixed(1) 
    : "0";

  // Helper functions
  const formatTime = (timeString: string | null) => {
    if (!timeString) return "-";
    return new Date(timeString).toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const calculateHours = (checkIn: string | null, checkOut: string | null) => {
    if (!checkIn || !checkOut) return "0h 0m";
    const checkInTime = new Date(checkIn);
    const checkOutTime = new Date(checkOut);
    const diffMs = checkOutTime.getTime() - checkInTime.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    return `${diffHours}h ${diffMinutes}m`;
  };

  const getDeptName = (deptId: number | null | undefined) => {
    if (!deptId) return "N/A";
    return departments.find(d => d.id === deptId)?.name || `Dept #${deptId}`;
  };

  const exportToCSV = () => {
    const headers = ["Employee", "Account role", "Department", "Date", "Check In", "Check Out", "Hours", "Status", "Late Minutes"];
    const rows = filteredAttendance.map(record => {
      const employee = record.employees?.users_employees_user_idTousers;
      const name = employee ? `${employee.first_name} ${employee.last_name}` : "Unknown";
      const roleLabel = formatAttendanceUserRole(employee?.role);
      const dept = getDeptName(record.employees?.department_id);
      const date = new Date(record.date).toLocaleDateString();
      const ci = record.check_in_time ? new Date(record.check_in_time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }) : "-";
      const co = record.check_out_time ? new Date(record.check_out_time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }) : "-";
      const hours = calculateHours(record.check_in_time, record.check_out_time);
      return [name, roleLabel, dept, date, ci, co, hours, record.status || "-", record.late_minutes ?? 0];
    });
    const csv = [headers, ...rows].map(row => row.map(v => `"${v}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `attendance_${dateFrom}_to_${dateTo}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleUpdateAttendance = async () => {
    if (!selectedAttendance || !updateReason) {
      toast({
        title: "Error",
        description: "Please provide a reason for the update",
        variant: "destructive",
      });
      return;
    }

    try {
      const updateData: UpdateAttendanceDto = {
        reason: updateReason,
      };

      if (updateCheckIn) {
        updateData.check_in_time = new Date(updateCheckIn).toISOString();
      }
      if (updateCheckOut) {
        updateData.check_out_time = new Date(updateCheckOut).toISOString();
      }
      if (updateShiftId) {
        const si = parseInt(updateShiftId, 10);
        if (!Number.isNaN(si)) updateData.shift_id = si;
      }

      const result = await dispatch(updateAttendanceThunk({ id: selectedAttendance.id, data: updateData }));
      if (updateAttendanceThunk.rejected.match(result)) {
        throw new Error((result.payload as string) || result.error.message || 'Failed to update attendance');
      }
      // Re-fetch to refresh data
      dispatch(fetchAttendances(attendanceQuery));
      setShowUpdateModal(false);
      setUpdateReason("");
      setUpdateCheckIn("");
      setUpdateCheckOut("");
      setUpdateShiftId("");
      setSelectedAttendance(null);
      toast({
        title: "Success",
        description: "Attendance record updated successfully",
      });
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to update attendance",
        variant: "destructive",
      });
    }
  };

  const getStatusBadge = (status: AttendanceStatus) => {
    switch (status) {
      case AttendanceStatus.PRESENT:
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-[hsl(var(--theme-primary))] shadow-none hover:bg-transparent"><CheckCircle className="w-3 h-3 mr-1" />Present</Badge>;
      case AttendanceStatus.LATE:
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-[hsl(var(--theme-primary))] shadow-none hover:bg-transparent"><Clock className="w-3 h-3 mr-1" />Late</Badge>;
      case AttendanceStatus.ABSENT:
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-[hsl(var(--theme-secondary))] shadow-none hover:bg-transparent"><XCircle className="w-3 h-3 mr-1" />Absent</Badge>;
      case AttendanceStatus.HALF_DAY:
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-[hsl(var(--theme-primary))] shadow-none hover:bg-transparent"><Clock className="w-3 h-3 mr-1" />Half Day</Badge>;
      case AttendanceStatus.ON_LEAVE:
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-[hsl(var(--theme-primary))] shadow-none hover:bg-transparent"><Calendar className="w-3 h-3 mr-1" />On Leave</Badge>;
      case AttendanceStatus.HOLIDAY:
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-[hsl(var(--theme-primary))] shadow-none hover:bg-transparent"><Calendar className="w-3 h-3 mr-1" />Holiday</Badge>;
      case AttendanceStatus.WEEKEND:
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-gray-800 shadow-none hover:bg-transparent"><Calendar className="w-3 h-3 mr-1" />Weekend</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-8" style={cssVariables}>
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-3xl border border-white/20 bg-white/60 p-6 shadow-xl backdrop-blur-sm sm:p-8">
        <div className="min-w-0">
          <h1 className={cn('text-2xl font-bold sm:text-3xl', themeClasses.primaryText)}>Attendance Management</h1>
          <p className="mt-2 max-w-2xl text-sm text-foreground/70 sm:text-base">
            Monitor and manage employee attendance, track hours, and identify patterns
          </p>
        </div>
        <div className="flex shrink-0 gap-3">
          <Button
            variant="outline"
            className={cn(themeClasses.secondaryButton, 'rounded-xl border-white/40 bg-white/50 shadow-sm backdrop-blur-sm')}
            onClick={exportToCSV}
          >
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Statistics — dashboard-style KPIs */}
      <div className="grid grid-cols-2 gap-3 sm:gap-6 xl:grid-cols-4">
        <KPICard
          title="Rows on this page"
          value={totalEmployees}
          description="Loaded attendance rows"
          trend="Current filter"
          interactiveImage="users"
          animationDelay={0}
        />
        <KPICard
          title="Present"
          value={presentEmployees}
          description="Present in this view"
          trend="Status count"
          interactiveImage="present"
          animationDelay={200}
        />
        <KPICard
          title="Late arrivals"
          value={lateEmployees}
          description="Late in this view"
          trend="Punctuality"
          interactiveImage="late"
          animationDelay={400}
        />
        <KPICard
          title="Attendance rate"
          value={Number(attendanceRate)}
          description="Present + late vs rows"
          trend="Percentage"
          interactiveImage="managers"
          animationDelay={600}
        />
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="self" className="space-y-6">
        <TabsList className={cn(
          "frosted-glass h-auto w-full gap-1.5 rounded-2xl border border-white/20 p-1.5 shadow-lg",
          "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 min-h-10",
        )}>
          <TabsTrigger value="self" className="rounded-xl px-3 py-2.5 text-sm data-[state=active]:bg-white/90 data-[state=active]:text-foreground data-[state=active]:shadow-md sm:px-4">
            My attendance
          </TabsTrigger>
          <TabsTrigger value="overview" className="rounded-xl px-3 py-2.5 text-sm data-[state=active]:bg-white/90 data-[state=active]:text-foreground data-[state=active]:shadow-md sm:px-4">
            Overview
          </TabsTrigger>
          <TabsTrigger value="records" className="rounded-xl px-3 py-2.5 text-sm data-[state=active]:bg-white/90 data-[state=active]:text-foreground data-[state=active]:shadow-md sm:px-4">
            Team records
          </TabsTrigger>
          <TabsTrigger value="reports" className="rounded-xl px-3 py-2.5 text-sm data-[state=active]:bg-white/90 data-[state=active]:text-foreground data-[state=active]:shadow-md sm:px-4">
            Reports
          </TabsTrigger>
          <TabsTrigger value="settings" className="rounded-xl px-3 py-2.5 text-sm data-[state=active]:bg-white/90 data-[state=active]:text-foreground data-[state=active]:shadow-md sm:px-4">
            Settings
          </TabsTrigger>
        </TabsList>

        <TabsContent value="self" className="space-y-6">
          <MyAttendanceSelfService
            embedded
            markTabLeftSlot={
              <div className="flex min-w-0 flex-col gap-6">
                <div className="rounded-3xl border border-white/20 bg-white/60 p-6 shadow-xl backdrop-blur-sm sm:p-8">
                  <div className="mb-6 flex items-center gap-3">
                    <div className="rounded-xl bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-accent))] p-2">
                      <CalendarDays className="h-5 w-5 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900">Leave Management</h2>
                  </div>
                  <LeaveManagement />
                </div>
                <div className="rounded-3xl border border-white/20 bg-white/60 p-6 shadow-xl backdrop-blur-sm sm:p-8">
                  <div className="mb-6 flex items-center gap-3">
                    <div className="rounded-xl bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-secondary))] p-2">
                      <Ticket className="h-5 w-5 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900">Ticket Management</h2>
                  </div>
                  <TicketManagement />
                </div>
              </div>
            }
          />
        </TabsContent>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Today's Summary */}
            <Card className="frosted-glass overflow-hidden rounded-2xl border border-white/20 shadow-xl">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-xl">
                  <div className="w-8 h-8 bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-accent))] rounded-lg flex items-center justify-center">
                    <Calendar className="w-4 h-4 text-white" />
                  </div>
                  Today&apos;s Summary
                </CardTitle>
                <CardDescription className="text-sm text-foreground/60">
                  Real-time attendance overview for {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Attendance Rate Progress */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground/80">Overall Attendance Rate</span>
                    <span className="text-2xl font-bold bg-gradient-to-r from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-accent))] bg-clip-text text-transparent">
                      {attendanceRate}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
                    <motion.div 
                      className="h-full bg-gradient-to-r from-[hsl(var(--theme-primary))] via-[hsl(var(--theme-accent))] to-[hsl(var(--theme-secondary))] rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${attendanceRate}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                    />
                  </div>
                </div>

                {/* Status Breakdown */}
                <div className="grid grid-cols-3 gap-4">
                  <motion.div 
                    className="text-center p-4 bg-[hsl(var(--theme-primary))]/10 rounded-xl border border-[hsl(var(--theme-primary))]/20"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 }}
                  >
                    <div className="w-12 h-12 bg-[hsl(var(--theme-primary))]/10 rounded-full flex items-center justify-center mx-auto mb-2">
                      <UserCheck className="w-6 h-6 text-[hsl(var(--theme-primary))]" />
                    </div>
                    <div className="text-2xl font-bold text-[hsl(var(--theme-primary))]">{presentEmployees}</div>
                    <div className="text-xs text-[hsl(var(--theme-primary))] font-medium">Present</div>
                  </motion.div>

                  <motion.div 
                    className="text-center p-4 bg-[hsl(var(--theme-accent))]/10 rounded-xl border border-[hsl(var(--theme-accent))]/20"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 }}
                  >
                    <div className="w-12 h-12 bg-[hsl(var(--theme-accent))]/10 rounded-full flex items-center justify-center mx-auto mb-2">
                      <Clock className="w-6 h-6 text-[hsl(var(--theme-primary))]" />
                    </div>
                    <div className="text-2xl font-bold text-[hsl(var(--theme-primary))]">{lateEmployees}</div>
                    <div className="text-xs text-[hsl(var(--theme-primary))] font-medium">Late</div>
                  </motion.div>

                  <motion.div 
                    className="text-center p-4 bg-[hsl(var(--theme-secondary))]/10 rounded-xl border border-[hsl(var(--theme-secondary))]/20"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4 }}
                  >
                    <div className="w-12 h-12 bg-[hsl(var(--theme-secondary))]/10 rounded-full flex items-center justify-center mx-auto mb-2">
                      <UserX className="w-6 h-6 text-[hsl(var(--theme-secondary))]" />
                    </div>
                    <div className="text-2xl font-bold text-[hsl(var(--theme-secondary))]">{absentEmployees}</div>
                    <div className="text-xs text-[hsl(var(--theme-secondary))] font-medium">Absent</div>
                  </motion.div>
                </div>

                {/* Quick Stats */}
                <div className="bg-gradient-to-r from-[hsl(var(--theme-primary))]/10 to-[hsl(var(--theme-accent))]/10 rounded-xl p-4 border border-[hsl(var(--theme-primary))]/20">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-accent))] rounded-lg flex items-center justify-center">
                        <TrendingUp className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-foreground/80">People in view</div>
                        <div className="text-xs text-foreground/60">Active workforce</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-foreground">{totalEmployees}</div>
                      <div className="text-xs text-foreground/60">100% coverage</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="frosted-glass overflow-hidden rounded-2xl border border-white/20 shadow-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Timer className="w-5 h-5" />
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Button
                    className={`w-full ${themeClasses.primaryButton}`}
                    onClick={() => setShowMarkForUser(true)}
                  >
                    <Clock className="w-4 h-4 mr-2" />
                    Mark Attendance
                  </Button>
                  <Button
                    variant="outline"
                    className={`w-full ${themeClasses.secondaryButton}`}
                    onClick={exportToCSV}
                    disabled={filteredAttendance.length === 0}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export Data
                  </Button>
                  <Button
                    variant="outline"
                    className={`w-full ${themeClasses.secondaryButton}`}
                    disabled
                    title="Coming soon"
                  >
                    <AlertTriangle className="w-4 h-4 mr-2" />
                    Send Reminders
                  </Button>
                  <Button
                    variant="outline"
                    className={`w-full ${themeClasses.secondaryButton}`}
                    disabled
                    title="Coming soon"
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Approve Manual Corrections
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Attendance Records Tab */}
        <TabsContent value="records" className="space-y-6">
          {/* Filters */}
          <Card className="frosted-glass overflow-hidden rounded-2xl border border-white/20 shadow-xl">
            <CardContent className="p-6">
              <div className="flex flex-col gap-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                  <div className="space-y-1.5 lg:col-span-2 xl:col-span-1">
                    <Label className="text-xs font-semibold uppercase tracking-wider text-foreground/50 ml-1">Search</Label>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-foreground/40" />
                      <Input
                        placeholder="Name or email..."
                        className="pl-9 h-10 bg-background/50 border-foreground/10 focus:border-primary/50 transition-all font-medium"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold uppercase tracking-wider text-foreground/50 ml-1">Department</Label>
                    <select
                      className="w-full h-10 px-3 py-2 text-sm border border-foreground/10 rounded-md bg-background/50 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                      value={selectedDepartment || ""}
                      onChange={(e) => { setSelectedDepartment(e.target.value ? parseInt(e.target.value) : undefined); setCurrentPage(1); }}
                    >
                      <option value="">All Departments</option>
                      {departments.map((dept) => (
                        <option key={dept.id} value={dept.id}>{dept.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold uppercase tracking-wider text-foreground/50 ml-1">Status</Label>
                    <select
                      className="w-full h-10 px-3 py-2 text-sm border border-foreground/10 rounded-md bg-background/50 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                      value={selectedStatus || ""}
                      onChange={(e) => { setSelectedStatus(e.target.value ? e.target.value as AttendanceStatus : undefined); setCurrentPage(1); }}
                    >
                      <option value="">All Statuses</option>
                      {Object.values(AttendanceStatus).map((status) => (
                        <option key={status} value={status}>{status.replace('_', ' ').toUpperCase()}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold uppercase tracking-wider text-foreground/50 ml-1">Shift</Label>
                    <select
                      className="w-full h-10 px-3 py-2 text-sm border border-foreground/10 rounded-md bg-background/50 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                      value={selectedShiftId || ""}
                      onChange={(e) => { setSelectedShiftId(e.target.value ? parseInt(e.target.value) : undefined); setCurrentPage(1); }}
                    >
                      <option value="">All Shifts</option>
                      {shifts.map((shift) => (
                        <option key={shift.id} value={shift.id}>{shift.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold uppercase tracking-wider text-foreground/50 ml-1">From</Label>
                    <Input
                      type="date"
                      className="h-10 bg-background/50 border-foreground/10 focus:border-primary/50 transition-all font-medium"
                      value={dateFrom}
                      onChange={(e) => { setDateFrom(e.target.value); setCurrentPage(1); }}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold uppercase tracking-wider text-foreground/50 ml-1">To</Label>
                    <Input
                      type="date"
                      className="h-10 bg-background/50 border-foreground/10 focus:border-primary/50 transition-all font-medium"
                      value={dateTo}
                      onChange={(e) => { setDateTo(e.target.value); setCurrentPage(1); }}
                    />
                  </div>
                </div>

                <div className="flex flex-col md:flex-row gap-4 items-start md:items-end justify-between border-t border-foreground/5 pt-6">
                  <div className="space-y-1.5 flex-1 w-full max-w-md">
                    <Label className="text-xs font-semibold uppercase tracking-wider text-foreground/50 ml-1">Filter Specific Employee</Label>
                    <select
                      className="w-full h-10 px-3 py-2 text-sm border border-foreground/10 rounded-md bg-background/50 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                      value={selectedEmployeeId ?? ""}
                      onChange={(e) => {
                        const v = e.target.value;
                        setSelectedEmployeeId(v ? parseInt(v, 10) : undefined);
                        setCurrentPage(1);
                      }}
                    >
                      <option value="">All Employees</option>
                      {employeesForAttendanceFilter.map((emp) => (
                        <option key={emp.id} value={emp.id}>
                          {emp.name} ({emp.email})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex gap-3 w-full md:w-auto">
                    <Button 
                      type="button" 
                      className={`flex-1 md:flex-none ${themeClasses.primaryButton} shadow-lg shadow-primary/20 font-bold`}
                      onClick={() => setShowMarkForUser(true)}
                    >
                      <Clock className="w-4 h-4 mr-2" />
                      Record Attendance
                    </Button>
                  </div>
                </div>

                {error && (
                  <Alert variant="destructive" className="bg-red-50/50 border-red-200 text-red-800">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <div className="flex items-center justify-between text-xs font-bold uppercase tracking-widest text-foreground/40 bg-foreground/5 px-4 py-3 rounded-xl border border-white/50">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${listLoading ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`} />
                    <span>{listLoading ? "Syncing Logic..." : "Terminal Connected"}</span>
                  </div>
                  <span>
                    Logs: <strong>{filteredAttendance.length}</strong> / <strong>{pagination.total}</strong>
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Attendance Table */}
          <Card className="frosted-glass overflow-hidden rounded-2xl border border-white/20 shadow-xl">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="border-b border-border/60 bg-[hsl(var(--theme-primary))]/5 hover:bg-muted/40">
                    <TableHead className={`${themeClasses.primaryText} font-semibold rounded-tl-lg`}>Employee</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Account role</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Department</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Check In</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Check Out</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Total Hours</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Status</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Location</TableHead>
                    <TableHead className={`text-right ${themeClasses.primaryText} font-semibold rounded-tr-lg`}>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {listLoading ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-8">
                        Loading attendance records...
                      </TableCell>
                    </TableRow>
                  ) : filteredAttendance.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                        No attendance records found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredAttendance.map((record) => {
                      const employee = record.employees?.users_employees_user_idTousers;
                      const employeeName = employee 
                        ? `${employee.first_name} ${employee.last_name}` 
                        : "Unknown";
                      const initials = employee 
                        ? `${employee.first_name?.[0] || ''}${employee.last_name?.[0] || ''}`.toUpperCase()
                        : "??";
                      const hours = calculateHours(record.check_in_time, record.check_out_time);
                      const accountRole = employee?.role;
                      const canHrEdit = isEmployeeUserRole(accountRole);
                      
                      return (
                        <TableRow
                          key={record.id}
                          className="border-b border-border/40 transition-colors hover:bg-white/40"
                        >
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="w-8 h-8">
                                <AvatarFallback className="text-xs">
                                  {initials}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <div className="font-medium">{employeeName}</div>
                                <div className="text-sm text-foreground/70">User ID: {record.employee_id}</div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="font-normal">
                              {formatAttendanceUserRole(accountRole)}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <span className="text-sm font-medium">{getDeptName(record.employees?.department_id)}</span>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-sm">{formatTime(record.check_in_time)}</span>
                              {record.late_minutes > 0 && (
                                <Badge variant="destructive" className="text-xs">
                                  +{record.late_minutes}m
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className="font-mono text-sm">{formatTime(record.check_out_time)}</span>
                          </TableCell>
                          <TableCell>
                            <span className="font-mono text-sm">{hours}</span>
                          </TableCell>
                          <TableCell>{getStatusBadge(record.status)}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-foreground/50" />
                              <span className="text-sm">{record.notes || "Office"}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <MoreHorizontal className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                  disabled={!canHrEdit}
                                  onClick={() => {
                                    if (!canHrEdit) return;
                                    setSelectedAttendance(record);
                                    setUpdateCheckIn(record.check_in_time || "");
                                    setUpdateCheckOut(record.check_out_time || "");
                                    setShowUpdateModal(true);
                                  }}
                                >
                                  <Edit className="w-4 h-4 mr-2" />
                                  Edit Record
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex items-center justify-between px-2">
              <p className="text-sm text-muted-foreground">
                Page {pagination.page} of {pagination.pages} &mdash; {pagination.total} total records
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={!pagination.hasPrev || listLoading}
                >
                  <ChevronLeft className="w-4 h-4 mr-1" />
                  Previous
                </Button>
                <div className="flex gap-1">
                  {Array.from({ length: Math.min(pagination.pages, 7) }, (_, i) => {
                    const page = pagination.pages <= 7 ? i + 1 :
                      currentPage <= 4 ? i + 1 :
                      currentPage >= pagination.pages - 3 ? pagination.pages - 6 + i :
                      currentPage - 3 + i;
                    return (
                      <Button
                        key={page}
                        variant={page === currentPage ? "default" : "outline"}
                        size="sm"
                        className="w-8 h-8 p-0"
                        onClick={() => setCurrentPage(page)}
                        disabled={listLoading}
                      >
                        {page}
                      </Button>
                    );
                  })}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.min(pagination.pages, p + 1))}
                  disabled={!pagination.hasNext || listLoading}
                >
                  Next
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </div>
          )}
        </TabsContent>

        {/* Reports Tab */}
        <TabsContent value="reports" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="frosted-glass overflow-hidden rounded-2xl border border-white/20 shadow-xl">
              <CardHeader>
                <CardTitle>Export Filtered Data</CardTitle>
                <CardDescription>Download currently loaded attendance records as CSV</CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  className={`w-full ${themeClasses.primaryButton}`}
                  onClick={exportToCSV}
                  disabled={filteredAttendance.length === 0}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Export CSV ({filteredAttendance.length} rows)
                </Button>
              </CardContent>
            </Card>

            <Card className="frosted-glass overflow-hidden rounded-2xl border border-white/20 shadow-xl">
              <CardHeader>
                <CardTitle>Monthly Summary</CardTitle>
                <CardDescription>Use the History tab with the Monthly view filter</CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" className="w-full" disabled title="Coming soon">
                  <Info className="w-4 h-4 mr-2" />
                  Coming Soon
                </Button>
              </CardContent>
            </Card>

            <Card className="frosted-glass overflow-hidden rounded-2xl border border-white/20 shadow-xl">
              <CardHeader>
                <CardTitle>Department Analysis</CardTitle>
                <CardDescription>Department-wise attendance analysis</CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" className="w-full" disabled title="Coming soon">
                  <Info className="w-4 h-4 mr-2" />
                  Coming Soon
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings" className="space-y-6">
          <Card className="frosted-glass overflow-hidden rounded-2xl border border-white/20 shadow-xl">
            <CardHeader>
              <CardTitle>Attendance Settings</CardTitle>
              <CardDescription>Configure attendance policies and rules</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="workHours">Standard Work Hours</Label>
                  <Input id="workHours" placeholder="8 hours" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lateThreshold">Late Arrival Threshold (minutes)</Label>
                  <Input id="lateThreshold" placeholder="15 minutes" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="overtimeThreshold">Overtime Threshold (hours)</Label>
                  <Input id="overtimeThreshold" placeholder="8 hours" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="workDays">Working Days per Week</Label>
                  <Input id="workDays" placeholder="5 days" />
                </div>
              </div>
              <div className="flex justify-end gap-3">
                <Button variant="outline">Cancel</Button>
                <Button className={themeClasses.primaryButton}>Save Settings</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <MarkAttendanceForUserDialog
        open={showMarkForUser}
        onOpenChange={setShowMarkForUser}
        employeeOptions={employeesForAttendanceFilter.map((e) => ({
          id: e.id,
          name: e.name,
          email: e.email,
          role: e.role,
        }))}
        onSuccess={() => {
          dispatch(fetchAttendances(attendanceQuery));
        }}
        title="Record attendance for an employee"
        description="You can only record attendance for users with the employee role."
      />

      {/* Update Attendance Modal */}
      <Dialog open={showUpdateModal} onOpenChange={setShowUpdateModal}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Update Attendance Record</DialogTitle>
            <DialogDescription>
              Update the attendance record. All changes will be logged with a reason.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="checkIn">Check In Time</Label>
              <Input
                id="checkIn"
                type="datetime-local"
                value={updateCheckIn ? new Date(updateCheckIn).toISOString().slice(0, 16) : ""}
                onChange={(e) => setUpdateCheckIn(e.target.value ? new Date(e.target.value).toISOString() : "")}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="checkOut">Check Out Time</Label>
              <Input
                id="checkOut"
                type="datetime-local"
                value={updateCheckOut ? new Date(updateCheckOut).toISOString().slice(0, 16) : ""}
                onChange={(e) => setUpdateCheckOut(e.target.value ? new Date(e.target.value).toISOString() : "")}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="shiftUpdate" className="text-xs font-bold uppercase tracking-widest text-foreground/40 italic">Phase Loop</Label>
              <select
                id="shiftUpdate"
                className="w-full h-12 px-4 border-none rounded-2xl bg-foreground/5 font-black appearance-none outline-none focus:ring-2 ring-primary/20 transition-all cursor-pointer"
                value={updateShiftId}
                onChange={(e) => setUpdateShiftId(e.target.value)}
              >
                <option value="">Auto Resolve</option>
                {shifts.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="reason">Reason for Update *</Label>
              <Textarea
                id="reason"
                placeholder="Please provide a reason for this update..."
                value={updateReason}
                onChange={(e) => setUpdateReason(e.target.value)}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowUpdateModal(false);
                setUpdateReason("");
                setUpdateCheckIn("");
                setUpdateCheckOut("");
                setUpdateShiftId("");
                setSelectedAttendance(null);
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpdateAttendance}
              disabled={!updateReason || mutationLoading}
              className={themeClasses.primaryButton}
            >
              {mutationLoading ? "Updating..." : "Update Record"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
