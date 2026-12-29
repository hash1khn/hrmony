"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Clock, 
   
   
   
   
  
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
  
  Info,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { StatTile } from '@/components/StatTile';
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useShifts } from '@/hooks/useShifts';
import { useFeature } from '@/lib/features';
import { AttendanceQueryDto, AttendanceStatus, OvertimeStatus } from '@/types/attendance.types';
import { useToast } from '@/components/ui/use-toast';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchAttendances, updateAttendance as updateAttendanceThunk } from '@/store/slices/attendanceSlice';
import { fetchDepartments } from '@/store/slices/organizationSlice';
import { fetchEmployees } from '@/store/slices/employeesSlice';
import { fetchHRManagers } from '@/store/slices/hrManagersSlice';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { formatAttendanceUserRole } from '@/lib/attendanceScope';
import { formatClock, formatHours, matchesSearch } from '@/lib/attendanceCsvExport';
import { useAttendanceExport } from '@/hooks/useAttendanceExport';
import { MarkAttendanceForUserDialog } from '@/components/attendance/MarkAttendanceForUserDialog';
import { OvertimeSettingsCard } from '@/components/attendance/OvertimeSettingsCard';
import { OvertimeCell, OVERTIME_STATUSES, OVERTIME_STATUS_LABELS } from '@/components/attendance/OvertimeCell';
import { useViewerUserId } from '@/hooks/useViewerUserId';
import { localDateString, localDateStringDaysAgo, toDateTimeLocalValue } from '@/lib/dateUtils';
import { StatusBadge } from "@/components/StatusBadge";
import { locationNote } from "@/lib/utils";

export default function AdminAttendance() {
  const { toast } = useToast();
  const dispatch = useAppDispatch();
  const viewerUserId = useViewerUserId();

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
  const [selectedOvertime, setSelectedOvertime] = useState<OvertimeStatus | undefined>(undefined);
  const [dateFrom, setDateFrom] = useState<string>(() => localDateStringDaysAgo(30));
  const [dateTo, setDateTo] = useState<string>(
    localDateString()
  );
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | undefined>(undefined);
  const [currentPage, setCurrentPage] = useState(1);
  const pageLimit = 20;
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [selectedAttendance, setSelectedAttendance] = useState<any>(null);
  const [updateReason, setUpdateReason] = useState("");
  const [updateCheckIn, setUpdateCheckIn] = useState("");
  const [updateCheckOut, setUpdateCheckOut] = useState("");
  const [updateShiftId, setUpdateShiftId] = useState("");
  const [mainTab, setMainTab] = useState("overview");
  const [showMarkForUser, setShowMarkForUser] = useState(false);

  // Fetch departments from Redux & shifts from hook
  const departments = useAppSelector((state) => state.organization.departments) ?? [];
  const rosterEmployees = useAppSelector((state) => state.employees.employees) ?? [];
  const hrManagers = useAppSelector((state) => state.hrManagers.hrManagers) ?? [];
  const shiftsOn = useFeature('shifts');
  const { shifts } = useShifts(undefined, shiftsOn);

  const userFilterOptions = useMemo(() => {
    const m = new Map<number, { id: number; name: string; email: string; role?: string }>();
    for (const e of rosterEmployees) {
      m.set(e.id, {
        id: e.id,
        name: e.name,
        email: e.email,
        role: e.role,
      });
    }
    for (const h of hrManagers) {
      if (!m.has(h.id)) {
        m.set(h.id, {
          id: h.id,
          name: h.name,
          email: h.email,
          role: 'hr_manager',
        });
      }
    }
    return [...m.values()].sort((a, b) => a.name.localeCompare(b.name));
  }, [rosterEmployees, hrManagers]);

  useEffect(() => {
    dispatch(fetchDepartments({ page: 1, limit: 100 }));
  }, [dispatch]);

  useEffect(() => {
    dispatch(fetchEmployees({ page: 1, pageSize: 100, filters: {} }));
  }, [dispatch]);

  useEffect(() => {
    dispatch(fetchHRManagers({ page: 1, pageSize: 100, filters: {} }));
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
    overtime_status: selectedOvertime,
    from: dateFrom,
    to: dateTo,
    page: currentPage,
    limit: pageLimit,
  }), [selectedDepartment, selectedStatus, selectedEmployeeId, selectedShiftId, selectedOvertime, dateFrom, dateTo, currentPage]);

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
    includeLocation: true,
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
      const updateData: any = {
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Attendance Management</h1>
          <p className="text-foreground/70 mt-2">
            Monitor and manage employee attendance across the organization
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={exportCsv} disabled={exporting}>
            <Download className="w-4 h-4 mr-2" />
            {exporting ? "Exporting..." : "Export CSV"}
          </Button>
        </div>
      </div>

      <Alert>
        <Info className="h-4 w-4" />
        <AlertTitle>Administrator access</AlertTitle>
        <AlertDescription>
          You can query and update attendance for any account in your organization.
          The Account role column shows each person's account type. HR managers only see employees.
        </AlertDescription>
      </Alert>

      {/* Statistics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
        <StatTile label="Total records" value={totalEmployees} hint="On this page" />
        <StatTile label="Present" value={presentEmployees} hint="On this page" />
        <StatTile label="Late arrivals" value={lateEmployees} hint="On this page" />
        <StatTile label="Attendance rate" value={`${attendanceRate}%`} hint="On this page" />
      </div>

      <Tabs value={mainTab} onValueChange={setMainTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 gap-1 h-auto min-h-10">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="records">All records</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="overflow-hidden">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-xl">
                                    Summary of this page
                </CardTitle>
                <CardDescription className="text-sm text-foreground/60">
                  Counts for the rows loaded with the current filters.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground/80">Attendance rate (this page)</span>
                    <span className="text-2xl font-bold text-primary">
                      {attendanceRate}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full" style={{ width: `${attendanceRate}%` }} />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div
                    className="text-center p-4 bg-green-50 rounded-xl border border-green-200"
                  >
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                      <UserCheck className="w-6 h-6 text-green-600" />
                    </div>
                    <div className="text-2xl font-bold text-green-600">{presentEmployees}</div>
                    <div className="text-xs text-green-600 font-medium">Present</div>
                  </div>
                  <div
                    className="text-center p-4 bg-yellow-50 rounded-xl border border-yellow-200"
                  >
                    <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-2">
                      <Clock className="w-6 h-6 text-yellow-600" />
                    </div>
                    <div className="text-2xl font-bold text-yellow-600">{lateEmployees}</div>
                    <div className="text-xs text-yellow-600 font-medium">Late</div>
                  </div>
                  <div
                    className="text-center p-4 bg-red-50 rounded-xl border border-red-200"
                  >
                    <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-2">
                      <UserX className="w-6 h-6 text-red-600" />
                    </div>
                    <div className="text-2xl font-bold text-red-600">{absentEmployees}</div>
                    <div className="text-xs text-red-600 font-medium">Absent</div>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Timer className="w-5 h-5" />
                  Quick actions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Button type="button" className="w-full" onClick={() => setMainTab('records')}>
                    <Clock className="w-4 h-4 mr-2" />
                    Open all records
                  </Button>
                  <Button type="button" variant="outline" className="w-full" onClick={() => { setMainTab('records'); setShowMarkForUser(true); }}>
                    <Clock className="w-4 h-4 mr-2" />
                    Record attendance for user
                  </Button>
                  <Button type="button" variant="outline" className="w-full" onClick={exportCsv} disabled={exporting}>
                    <Download className="w-4 h-4 mr-2" />
                    {exporting ? "Exporting..." : "Export CSV (current filters)"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="records" className="space-y-6">
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap gap-4 items-end">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-foreground/50" />
                <Input aria-label="Search employees"
                  placeholder="Search employees..."
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <select aria-label="Filter by department"
                className="px-3 py-2 border border-input rounded-md min-w-[150px] bg-background"
                value={selectedDepartment || ""}
                onChange={(e) => { setSelectedDepartment(e.target.value ? parseInt(e.target.value) : undefined); setCurrentPage(1); }}
              >
                <option value="">All Departments</option>
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.id}>{dept.name}</option>
                ))}
              </select>
              <select aria-label="Filter by status"
                className="px-3 py-2 border border-input rounded-md min-w-[120px] bg-background"
                value={selectedStatus || ""}
                onChange={(e) => { setSelectedStatus(e.target.value ? e.target.value as AttendanceStatus : undefined); setCurrentPage(1); }}
              >
                <option value="">All Statuses</option>
                {Object.values(AttendanceStatus).map((status) => (
                  <option key={status} value={status}>{status.replace('_', ' ').toUpperCase()}</option>
                ))}
              </select>
              {shiftsOn && (
                <select
                  aria-label="Filter by shift"
                  className="px-3 py-2 border border-input rounded-md min-w-[140px] bg-background"
                  value={selectedShiftId || ""}
                  onChange={(e) => { setSelectedShiftId(e.target.value ? parseInt(e.target.value) : undefined); setCurrentPage(1); }}
                >
                  <option value="">All Shifts</option>
                  {shifts.map((shift) => (
                    <option key={shift.id} value={shift.id}>{shift.name}</option>
                  ))}
                </select>
              )}
              <select
                aria-label="Overtime filter"
                className="px-3 py-2 border border-input rounded-md min-w-[140px] bg-background"
                value={selectedOvertime || ""}
                onChange={(e) => { setSelectedOvertime(e.target.value ? e.target.value as OvertimeStatus : undefined); setCurrentPage(1); }}
              >
                <option value="">All Overtime</option>
                {OVERTIME_STATUSES.map((s) => (
                  <option key={s} value={s}>{OVERTIME_STATUS_LABELS[s]}</option>
                ))}
              </select>
              <Input aria-label="From date"
                type="date"
                className="px-3 py-2 border border-input rounded-md min-w-[150px]"
                value={dateFrom}
                onChange={(e) => { setDateFrom(e.target.value); setCurrentPage(1); }}
                placeholder="From Date"
              />
              <Input aria-label="To date"
                type="date"
                className="px-3 py-2 border border-input rounded-md min-w-[150px]"
                value={dateTo}
                onChange={(e) => { setDateTo(e.target.value); setCurrentPage(1); }}
                placeholder="To Date"
              />
            </div>
            <div className="flex flex-wrap gap-4 items-center">
              <Label htmlFor="attendance-filter-by-user" className="text-sm text-muted-foreground shrink-0">Filter by user</Label>
              <select id="attendance-filter-by-user"
                className="px-3 py-2 border border-input rounded-md min-w-[220px] max-w-md flex-1 bg-background"
                value={selectedEmployeeId ?? ""}
                onChange={(e) => {
                  const v = e.target.value;
                  setSelectedEmployeeId(v ? parseInt(v, 10) : undefined);
                  setCurrentPage(1);
                }}
              >
                <option value="">All users</option>
                {userFilterOptions.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} — {u.email} ({formatAttendanceUserRole(u.role)})
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-wrap gap-3 items-center">
              <Button type="button" onClick={() => setShowMarkForUser(true)}>
                <Clock className="w-4 h-4 mr-2" />
                Record attendance for someone else
              </Button>
            </div>
            {error && (
              <p className="text-sm text-red-600">{error}</p>
            )}
            <p className="text-sm text-muted-foreground">
              Showing {filteredAttendance.length} of {pagination.total} records
              {listLoading && " (Loading...)"}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Attendance Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-primary/20 hover:bg-primary/30 rounded-t-lg">
                <TableHead className="text-primary font-semibold rounded-tl-lg">Employee</TableHead>
                <TableHead className="text-primary font-semibold">Account role</TableHead>
                <TableHead className="text-primary font-semibold">Department</TableHead>
                <TableHead className="text-primary font-semibold">Date</TableHead>
                <TableHead className="text-primary font-semibold">Check In</TableHead>
                <TableHead className="text-primary font-semibold">Check Out</TableHead>
                <TableHead className="text-primary font-semibold">Total Hours</TableHead>
                <TableHead className="text-primary font-semibold">Overtime</TableHead>
                <TableHead className="text-primary font-semibold">Status</TableHead>
                <TableHead className="text-primary font-semibold">Location</TableHead>
                <TableHead className="text-right text-primary font-semibold rounded-tr-lg">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {listLoading ? (
                <TableRow>
                  <TableCell colSpan={11} className="text-center py-8">
                    Loading attendance records...
                  </TableCell>
                </TableRow>
              ) : filteredAttendance.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={11} className="text-center py-8 text-muted-foreground">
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
                        <div className="font-medium">
                          {new Date(record.date).toLocaleDateString('en-US', { 
                            weekday: 'short', 
                            year: 'numeric', 
                            month: 'short', 
                            day: 'numeric',
                            timeZone: 'UTC'
                          })}
                        </div>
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
                      <TableCell>
                        <OvertimeCell
                          record={record}
                          // Hidden on the viewer's own row (the API answers 403) and while the viewer is unknown; shown if the lookup failed, the API still refuses.
                          canDecide={viewerUserId === null || (viewerUserId !== undefined && record.employee_id !== viewerUserId)}
                          onDecided={() => dispatch(fetchAttendances(attendanceQuery))}
                        />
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

        <TabsContent value="settings" className="space-y-6">
          <OvertimeSettingsCard />
        </TabsContent>
      </Tabs>

      <MarkAttendanceForUserDialog
        open={showMarkForUser}
        onOpenChange={setShowMarkForUser}
        employeeOptions={userFilterOptions}
        onSuccess={() => {
          dispatch(fetchAttendances(attendanceQuery));
        }}
        title="Record attendance for a user"
        description="You can record check-in or check-out for anyone in the organization who has an employee profile."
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
            {shiftsOn && (
              <div className="space-y-2">
                <Label htmlFor="shiftPatch">Shift</Label>
                <select
                  id="shiftPatch"
                  className="w-full px-3 py-2 border border-input rounded-md bg-background"
                  value={updateShiftId}
                  onChange={(e) => setUpdateShiftId(e.target.value)}
                >
                  <option value="">Unchanged / clear selection to keep as-is</option>
                  {shifts.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
            )}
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

