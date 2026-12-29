"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Clock, 
   
   
  AlertTriangle, 
  
  Download,
  Search,
  Edit,
  MoreHorizontal,
  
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
import { useShifts } from '@/hooks/useShifts';
import { useFeature } from '@/lib/features';
import { Attendance, AttendanceQueryDto, AttendanceStatus, UpdateAttendanceDto } from '@/types/attendance.types';
import { useToast } from '@/components/ui/use-toast';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchAttendances, updateAttendance as updateAttendanceThunk } from '@/store/slices/attendanceSlice';
import { fetchDepartments } from '@/store/slices/organizationSlice';
import { fetchEmployees } from '@/store/slices/employeesSlice';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { formatAttendanceUserRole, isEmployeeUserRole } from '@/lib/attendanceScope';
import { formatClock, formatHours, matchesSearch } from '@/lib/attendanceCsvExport';
import { useAttendanceExport } from '@/hooks/useAttendanceExport';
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
import { StatTile } from "@/components/StatTile";
import { cn } from '@/lib/utils';
import { localDateString, localDateStringDaysAgo, toDateTimeLocalValue } from '@/lib/dateUtils';
import { StatusBadge } from "@/components/StatusBadge";
import { locationNote } from "@/lib/utils";

export default function HRManagerAttendance() {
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
  const [dateFrom, setDateFrom] = useState<string>(() => localDateStringDaysAgo(30));
  const [dateTo, setDateTo] = useState<string>(
    localDateString()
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
  const shiftsOn = useFeature('shifts');
  const { shifts } = useShifts(undefined, shiftsOn);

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
  const filteredAttendance = attendances.filter((record) => matchesSearch(record, searchTerm));

  // Calculate statistics
  const totalEmployees = attendances.length;
  const presentEmployees = attendances.filter(r => r.status === AttendanceStatus.PRESENT).length;
  const lateEmployees = attendances.filter(r => r.status === AttendanceStatus.LATE).length;
  const absentEmployees = attendances.filter(r => r.status === AttendanceStatus.ABSENT).length;
  const attendanceRate = totalEmployees > 0 
    ? (((presentEmployees + lateEmployees) / totalEmployees) * 100).toFixed(1) 
    : "0";

  // Helper functions
  const getDeptName = (deptId: number | null | undefined) => {
    if (!deptId) return "N/A";
    return departments.find(d => d.id === deptId)?.name || `Dept #${deptId}`;
  };

  const { pending: exporting, exportCsv } = useAttendanceExport({
    query: attendanceQuery,
    searchTerm,
    filename: `attendance_${dateFrom}_to_${dateTo}.csv`,
    departmentName: getDeptName,
    includeLocation: false,
  });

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
        title: "Attendance updated",
      });
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to update attendance",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-xl border bg-card p-6 shadow-sm sm:p-8">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold text-foreground">Attendance Management</h1>
          <p className="mt-2 max-w-2xl text-sm text-foreground/70 sm:text-base">
            Monitor and manage employee attendance, track hours, and identify patterns
          </p>
        </div>
        <div className="flex shrink-0 gap-3">
          <Button
            variant="outline"
            className={cn('rounded-xl bg-card shadow-sm')}
            onClick={exportCsv}
            disabled={exporting}
          >
            <Download className="mr-2 h-4 w-4" />
            {exporting ? "Exporting..." : "Export CSV"}
          </Button>
        </div>
      </div>

      {/* Statistics — dashboard-style KPIs */}
      <div className="grid grid-cols-2 gap-3 sm:gap-6 xl:grid-cols-4">
        <StatTile
          label="Records"
          value={totalEmployees}
          hint="On this page"
        />
        <StatTile
          label="Present"
          value={presentEmployees}
          hint="On this page"
        />
        <StatTile
          label="Late arrivals"
          value={lateEmployees}
          hint="On this page"
        />
        <StatTile
          label="Attendance rate"
          value={`${attendanceRate}%`}
          hint="Present or late, on this page"
        />
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="self" className="space-y-6">
        <TabsList className={cn(
          "bg-card border h-auto w-full gap-1.5 rounded-2xl p-1.5 shadow-sm",
          "grid grid-cols-2 lg:grid-cols-4 min-h-10",
        )}>
          <TabsTrigger value="self" className="rounded-xl px-3 py-2.5 text-sm data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-md sm:px-4">
            My attendance
          </TabsTrigger>
          <TabsTrigger value="overview" className="rounded-xl px-3 py-2.5 text-sm data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-md sm:px-4">
            Overview
          </TabsTrigger>
          <TabsTrigger value="records" className="rounded-xl px-3 py-2.5 text-sm data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-md sm:px-4">
            Team records
          </TabsTrigger>
          <TabsTrigger value="reports" className="rounded-xl px-3 py-2.5 text-sm data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-md sm:px-4">
            Reports
          </TabsTrigger>
        </TabsList>

        <TabsContent value="self" className="space-y-6">
          <MyAttendanceSelfService embedded />
        </TabsContent>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Today's Summary */}
            <Card className="overflow-hidden rounded-2xl">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-xl">
                                    Summary of this page
                </CardTitle>
                <CardDescription className="text-sm text-foreground/60">
                  Counts for the rows loaded with the current filters.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Attendance Rate Progress */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground/80">Overall Attendance Rate</span>
                    <span className="text-2xl font-bold text-primary">
                      {attendanceRate}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                    <div 
                      className="h-full bg-primary rounded-full" style={{ width: `${attendanceRate}%` }} />
                  </div>
                </div>

                {/* Status Breakdown */}
                <div className="grid grid-cols-3 gap-4">
                  <div 
                    className="text-center p-4 bg-primary/10 rounded-xl border border-primary/20"
                  >
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2">
                      <UserCheck className="w-6 h-6 text-primary" />
                    </div>
                    <div className="text-2xl font-bold text-primary">{presentEmployees}</div>
                    <div className="text-xs text-primary font-medium">Present</div>
                  </div>

                  <div 
                    className="text-center p-4 bg-accent/10 rounded-xl border border-accent/20"
                  >
                    <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-2">
                      <Clock className="w-6 h-6 text-primary" />
                    </div>
                    <div className="text-2xl font-bold text-primary">{lateEmployees}</div>
                    <div className="text-xs text-primary font-medium">Late</div>
                  </div>

                  <div 
                    className="text-center p-4 bg-[hsl(var(--theme-secondary))]/10 rounded-xl border border-[hsl(var(--theme-secondary))]/20"
                  >
                    <div className="w-12 h-12 bg-[hsl(var(--theme-secondary))]/10 rounded-full flex items-center justify-center mx-auto mb-2">
                      <UserX className="w-6 h-6 text-[hsl(var(--theme-secondary))]" />
                    </div>
                    <div className="text-2xl font-bold text-[hsl(var(--theme-secondary))]">{absentEmployees}</div>
                    <div className="text-xs text-[hsl(var(--theme-secondary))] font-medium">Absent</div>
                  </div>
                </div>

              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="overflow-hidden rounded-2xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Timer className="w-5 h-5" />
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Button
                    className="w-full"
                    onClick={() => setShowMarkForUser(true)}
                  >
                    <Clock className="w-4 h-4 mr-2" />
                    Mark Attendance
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={exportCsv}
                    disabled={exporting}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    {exporting ? "Exporting..." : "Export Data"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Attendance Records Tab */}
        <TabsContent value="records" className="space-y-6">
          {/* Filters */}
          <Card className="overflow-hidden rounded-2xl">
            <CardContent className="p-6">
              <div className="flex flex-col gap-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                  <div className="space-y-1.5 lg:col-span-2 xl:col-span-1">
                    <Label htmlFor="attendance-search" className="text-sm">Search</Label>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-foreground/40" />
                      <Input id="attendance-search"
                        placeholder="Name or email..."
                        className="pl-9 h-10 bg-background/50 border-foreground/10 focus:border-primary/50 transition-all font-medium"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="attendance-department" className="text-sm">Department</Label>
                    <select id="attendance-department"
                      className="w-full h-10 px-3 py-2 text-base md:text-sm border border-foreground/10 rounded-md bg-background/50 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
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
                    <Label htmlFor="attendance-status" className="text-sm">Status</Label>
                    <select id="attendance-status"
                      className="w-full h-10 px-3 py-2 text-base md:text-sm border border-foreground/10 rounded-md bg-background/50 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                      value={selectedStatus || ""}
                      onChange={(e) => { setSelectedStatus(e.target.value ? e.target.value as AttendanceStatus : undefined); setCurrentPage(1); }}
                    >
                      <option value="">All Statuses</option>
                      {Object.values(AttendanceStatus).map((status) => (
                        <option key={status} value={status}>{status.replace('_', ' ').toUpperCase()}</option>
                      ))}
                    </select>
                  </div>

                  {shiftsOn && <div className="space-y-1.5">
                    <Label htmlFor="attendance-shift" className="text-sm">Shift</Label>
                    <select id="attendance-shift"
                      className="w-full h-10 px-3 py-2 text-base md:text-sm border border-foreground/10 rounded-md bg-background/50 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                      value={selectedShiftId || ""}
                      onChange={(e) => { setSelectedShiftId(e.target.value ? parseInt(e.target.value) : undefined); setCurrentPage(1); }}
                    >
                      <option value="">All Shifts</option>
                      {shifts.map((shift) => (
                        <option key={shift.id} value={shift.id}>{shift.name}</option>
                      ))}
                    </select>
                  </div>}

                  <div className="space-y-1.5">
                    <Label htmlFor="attendance-from" className="text-sm">From</Label>
                    <Input id="attendance-from"
                      type="date"
                      className="h-10 bg-background/50 border-foreground/10 focus:border-primary/50 transition-all font-medium"
                      value={dateFrom}
                      onChange={(e) => { setDateFrom(e.target.value); setCurrentPage(1); }}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="attendance-to" className="text-sm">To</Label>
                    <Input id="attendance-to"
                      type="date"
                      className="h-10 bg-background/50 border-foreground/10 focus:border-primary/50 transition-all font-medium"
                      value={dateTo}
                      onChange={(e) => { setDateTo(e.target.value); setCurrentPage(1); }}
                    />
                  </div>
                </div>

                <div className="flex flex-col md:flex-row gap-4 items-start md:items-end justify-between border-t border-foreground/5 pt-6">
                  <div className="space-y-1.5 flex-1 w-full max-w-md">
                    <Label htmlFor="attendance-filter-specific-employee" className="text-sm">Filter Specific Employee</Label>
                    <select id="attendance-filter-specific-employee"
                      className="w-full h-10 px-3 py-2 text-base md:text-sm border border-foreground/10 rounded-md bg-background/50 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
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
                      className="flex-1 md:flex-none"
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

                <div className="flex items-center justify-between rounded-md border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${listLoading ? 'bg-amber-500' : 'bg-emerald-500'}`} />
                    <span>{listLoading ? "Updating…" : "Up to date"}</span>
                  </div>
                  <span>
                    Showing <strong>{filteredAttendance.length}</strong> of <strong>{pagination.total}</strong>
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Attendance Table */}
          <Card className="overflow-hidden rounded-2xl">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="border-b border-border/60 bg-primary/5 hover:bg-muted/40">
                    <TableHead className="text-primary font-semibold rounded-tl-lg">Employee</TableHead>
                    <TableHead className="text-primary font-semibold">Account role</TableHead>
                    <TableHead className="text-primary font-semibold">Department</TableHead>
                    <TableHead className="text-primary font-semibold">Check In</TableHead>
                    <TableHead className="text-primary font-semibold">Check Out</TableHead>
                    <TableHead className="text-primary font-semibold">Total Hours</TableHead>
                    <TableHead className="text-primary font-semibold">Status</TableHead>
                    <TableHead className="text-primary font-semibold">Location</TableHead>
                    <TableHead className="text-right text-primary font-semibold rounded-tr-lg">Actions</TableHead>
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
                      const hours = formatHours(record.check_in_time, record.check_out_time);
                      const accountRole = employee?.role;
                      const canHrEdit = isEmployeeUserRole(accountRole);
                      
                      return (
                        <TableRow
                          key={record.id}
                          className="border-b border-border/40 transition-colors hover:bg-muted"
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
                              <span className="font-mono text-sm">{formatClock(record.check_in_time)}</span>
                              {record.late_minutes > 0 && (
                                <Badge variant="destructive" className="text-xs">
                                  +{record.late_minutes}m
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className="font-mono text-sm">{formatClock(record.check_out_time)}</span>
                          </TableCell>
                          <TableCell>
                            <span className="font-mono text-sm">{hours}</span>
                          </TableCell>
                          <TableCell><StatusBadge status={record.status} /></TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-foreground/50" />
                              <span className="text-sm">{locationNote(record.notes) ?? "—"}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm" aria-label="Record actions">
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
            <Card className="overflow-hidden rounded-2xl">
              <CardHeader>
                <CardTitle>Export Filtered Data</CardTitle>
                <CardDescription>Download all attendance records matching the filters as CSV</CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  className="w-full"
                  onClick={exportCsv}
                  disabled={exporting}
                >
                  <Download className="w-4 h-4 mr-2" />
                  {exporting ? "Exporting..." : "Export CSV (all matching rows)"}
                </Button>
              </CardContent>
            </Card>
          </div>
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
                value={updateCheckIn ? toDateTimeLocalValue(updateCheckIn) : ""}
                onChange={(e) => setUpdateCheckIn(e.target.value ? new Date(e.target.value).toISOString() : "")}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="checkOut">Check Out Time</Label>
              <Input
                id="checkOut"
                type="datetime-local"
                value={updateCheckOut ? toDateTimeLocalValue(updateCheckOut) : ""}
                onChange={(e) => setUpdateCheckOut(e.target.value ? new Date(e.target.value).toISOString() : "")}
              />
            </div>
            {shiftsOn && <div className="space-y-2">
              <Label htmlFor="shiftUpdate" >Shift</Label>
              <select
                id="shiftUpdate"
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-base md:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                value={updateShiftId}
                onChange={(e) => setUpdateShiftId(e.target.value)}
              >
                <option value="">Keep the assigned shift</option>
                {shifts.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>}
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
            >
              {mutationLoading ? "Updating..." : "Update Record"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
