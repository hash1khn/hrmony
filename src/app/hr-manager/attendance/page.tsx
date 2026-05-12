"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { motion } from "framer-motion";
import { 
  Clock, 
  Users, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Calendar,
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

export default function HRManagerAttendance() {
  const { themeClasses, cssVariables } = useTheme();
  const { toast } = useToast();
  const dispatch = useAppDispatch();

  // Redux state
  const attendances = useAppSelector((state) => state.attendance.attendances) ?? [];
  const isLoading = useAppSelector((state) => state.attendance.isLoading);
  const error = useAppSelector((state) => state.attendance.error) ?? null;
  const pagination = useAppSelector((state) => state.attendance.pagination);
  
  // State management
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState<number | undefined>(undefined);
  const [selectedStatus, setSelectedStatus] = useState<AttendanceStatus | undefined>(undefined);
  const [selectedShiftId, setSelectedShiftId] = useState<number | undefined>(undefined);
  const [dateFrom, setDateFrom] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [dateTo, setDateTo] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [selectedEmployeeId] = useState<number | undefined>(undefined);
  const [currentPage, setCurrentPage] = useState(1);
  const pageLimit = 20;
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [selectedAttendance, setSelectedAttendance] = useState<Attendance | null>(null);
  const [updateReason, setUpdateReason] = useState("");
  const [updateCheckIn, setUpdateCheckIn] = useState("");
  const [updateCheckOut, setUpdateCheckOut] = useState("");

  // Fetch departments from Redux & shifts from hook
  const departments = useAppSelector((state) => state.organization.departments) ?? [];
  const { shifts } = useShifts();

  useEffect(() => {
    dispatch(fetchDepartments({ page: 1, limit: 100 }));
  }, [dispatch]);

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
    const headers = ["Employee", "Department", "Date", "Check In", "Check Out", "Hours", "Status", "Late Minutes"];
    const rows = filteredAttendance.map(record => {
      const employee = record.employees?.users_employees_user_idTousers;
      const name = employee ? `${employee.first_name} ${employee.last_name}` : "Unknown";
      const dept = getDeptName(record.employees?.department_id);
      const date = new Date(record.date).toLocaleDateString();
      const ci = record.check_in_time ? new Date(record.check_in_time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }) : "-";
      const co = record.check_out_time ? new Date(record.check_out_time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }) : "-";
      const hours = calculateHours(record.check_in_time, record.check_out_time);
      return [name, dept, date, ci, co, hours, record.status || "-", record.late_minutes ?? 0];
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

      const result = await dispatch(updateAttendanceThunk({ id: selectedAttendance.id, data: updateData }));
      if (updateAttendanceThunk.rejected.match(result)) {
        throw new Error(result.error.message || 'Failed to update attendance');
      }
      // Re-fetch to refresh data
      dispatch(fetchAttendances(attendanceQuery));
      setShowUpdateModal(false);
      setUpdateReason("");
      setUpdateCheckIn("");
      setUpdateCheckOut("");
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className={`text-3xl font-bold ${themeClasses.primaryText}`}>Attendance Management</h1>
          <p className="text-foreground/70 mt-2">
            Monitor and manage employee attendance, track hours, and identify patterns
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className={themeClasses.secondaryButton} onClick={exportToCSV}>
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
        >
          <Card className={`frosted-glass ${themeClasses.gradientCard}`}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-[hsl(var(--theme-primary))]/10 rounded-full flex items-center justify-center">
                  <Users className={`w-6 h-6 ${themeClasses.primaryIcon}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{totalEmployees}</p>
                  <p className="text-sm text-foreground/70">Total Employees</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <Card className={`frosted-glass ${themeClasses.gradientCard}`}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-[hsl(var(--theme-primary))]/10 rounded-full flex items-center justify-center">
                  <UserCheck className={`w-6 h-6 ${themeClasses.primaryIcon}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{presentEmployees}</p>
                  <p className="text-sm text-foreground/70">Present Today</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <Card className={`frosted-glass ${themeClasses.gradientCard}`}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-[hsl(var(--theme-accent))]/10 rounded-full flex items-center justify-center">
                  <Clock className={`w-6 h-6 ${themeClasses.primaryIcon}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{lateEmployees}</p>
                  <p className="text-sm text-foreground/70">Late Arrivals</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          <Card className={`frosted-glass ${themeClasses.gradientCard}`}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-[hsl(var(--theme-primary))]/10 rounded-full flex items-center justify-center">
                  <TrendingUp className={`w-6 h-6 ${themeClasses.primaryIcon}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{attendanceRate}%</p>
                  <p className="text-sm text-foreground/70">Attendance Rate</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="records">Attendance Records</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Today's Summary */}
            <Card className="frosted-glass overflow-hidden">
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
                        <div className="text-sm font-medium text-foreground/80">Total Employees</div>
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
            <Card className="frosted-glass">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Timer className="w-5 h-5" />
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Button className={`w-full ${themeClasses.primaryButton}`}>
                    <Clock className="w-4 h-4 mr-2" />
                    Mark Attendance
                  </Button>
                  <Button variant="outline" className={`w-full ${themeClasses.secondaryButton}`}>
                    <Download className="w-4 h-4 mr-2" />
                    Export Today&apos;s Data
                  </Button>
                  <Button variant="outline" className={`w-full ${themeClasses.secondaryButton}`}>
                    <AlertTriangle className="w-4 h-4 mr-2" />
                    Send Reminders
                  </Button>
                  <Button variant="outline" className={`w-full ${themeClasses.secondaryButton}`}>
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
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col gap-4">
                <div className="flex gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-foreground/50" />
                    <Input
                      placeholder="Search employees..."
                      className="pl-10"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <select
                    className="px-3 py-2 border border-input rounded-md min-w-[150px] bg-background"
                    value={selectedDepartment || ""}
                    onChange={(e) => setSelectedDepartment(e.target.value ? parseInt(e.target.value) : undefined)}
                  >
                    <option value="">All Departments</option>
                    {departments.map((dept) => (
                      <option key={dept.id} value={dept.id}>{dept.name}</option>
                    ))}
                  </select>
                  <select
                    className="px-3 py-2 border border-input rounded-md min-w-[120px] bg-background"
                    value={selectedStatus || ""}
                    onChange={(e) => { setSelectedStatus(e.target.value ? e.target.value as AttendanceStatus : undefined); setCurrentPage(1); }}
                  >
                    <option value="">All Statuses</option>
                    {Object.values(AttendanceStatus).map((status) => (
                      <option key={status} value={status}>{status.replace('_', ' ').toUpperCase()}</option>
                    ))}
                  </select>
                  <select
                    className="px-3 py-2 border border-input rounded-md min-w-[140px] bg-background"
                    value={selectedShiftId || ""}
                    onChange={(e) => { setSelectedShiftId(e.target.value ? parseInt(e.target.value) : undefined); setCurrentPage(1); }}
                  >
                    <option value="">All Shifts</option>
                    {shifts.map((shift) => (
                      <option key={shift.id} value={shift.id}>{shift.name}</option>
                    ))}
                  </select>
                  <Input
                    type="date"
                    className="px-3 py-2 border border-input rounded-md min-w-[150px]"
                    value={dateFrom}
                    onChange={(e) => { setDateFrom(e.target.value); setCurrentPage(1); }}
                    placeholder="From Date"
                  />
                  <Input
                    type="date"
                    className="px-3 py-2 border border-input rounded-md min-w-[150px]"
                    value={dateTo}
                    onChange={(e) => { setDateTo(e.target.value); setCurrentPage(1); }}
                    placeholder="To Date"
                  />
                </div>
                {error && (
                  <p className="text-sm text-red-600">{error}</p>
                )}
                <p className="text-sm text-muted-foreground">
                  Showing {filteredAttendance.length} of {pagination.total} records
                  {isLoading && " (Loading...)"}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Attendance Table */}
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-[hsl(var(--theme-primary))]/10 hover:bg-[hsl(var(--theme-primary))]/15 rounded-t-lg">
                    <TableHead className={`${themeClasses.primaryText} font-semibold rounded-tl-lg`}>Employee</TableHead>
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
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8">
                        Loading attendance records...
                      </TableCell>
                    </TableRow>
                  ) : filteredAttendance.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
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
                      
                      return (
                        <TableRow key={record.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="w-8 h-8">
                                <AvatarFallback className="text-xs">
                                  {initials}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <div className="font-medium">{employeeName}</div>
                                <div className="text-sm text-foreground/70">ID: {record.employee_id}</div>
                              </div>
                            </div>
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
                                  onClick={() => {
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
                  disabled={!pagination.hasPrev || isLoading}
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
                        disabled={isLoading}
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
                  disabled={!pagination.hasNext || isLoading}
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
            <Card className="frosted-glass">
              <CardHeader>
                <CardTitle>Daily Attendance Report</CardTitle>
                <CardDescription>Generate daily attendance summary</CardDescription>
              </CardHeader>
              <CardContent>
                <Button className={`w-full ${themeClasses.primaryButton}`}>
                  <Download className="w-4 h-4 mr-2" />
                  Generate Report
                </Button>
              </CardContent>
            </Card>

            <Card className="frosted-glass">
              <CardHeader>
                <CardTitle>Monthly Summary</CardTitle>
                <CardDescription>Monthly attendance trends and patterns</CardDescription>
              </CardHeader>
              <CardContent>
                <Button className={`w-full ${themeClasses.primaryButton}`}>
                  <Download className="w-4 h-4 mr-2" />
                  Generate Report
                </Button>
              </CardContent>
            </Card>

            <Card className="frosted-glass">
              <CardHeader>
                <CardTitle>Department Analysis</CardTitle>
                <CardDescription>Department-wise attendance analysis</CardDescription>
              </CardHeader>
              <CardContent>
                <Button className={`w-full ${themeClasses.primaryButton}`}>
                  <Download className="w-4 h-4 mr-2" />
                  Generate Report
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings" className="space-y-6">
          <Card className="frosted-glass">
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
                setSelectedAttendance(null);
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpdateAttendance}
              disabled={!updateReason || isLoading}
              className={themeClasses.primaryButton}
            >
              {isLoading ? "Updating..." : "Update Record"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
