"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { Clock, Plus, Edit, Trash2, Search, MoreHorizontal, Loader2, Calendar, User, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/components/ui/use-toast';
import { useConfirm } from '@/components/ui/confirm-provider';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useSubmitLock } from '@/hooks/useSubmitLock';
import {
  fetchShifts,
  createShift,
  updateShift,
  deleteShift,
  fetchShiftAssignments,
  assignEmployeeToShift,
  updateShiftAssignment,
  deleteShiftAssignment,
  fetchShiftSchedules,
  createShiftSchedule,
  updateShiftSchedule,
  deleteShiftSchedule,
  clearError,
  Shift,
  ShiftAssignment,
  CreateShiftDto,
  UpdateShiftDto,
  ShiftSchedule,
} from '@/store/slices/shiftsSlice';
import { fetchEmployees } from '@/store/slices/employeesSlice';
import { fetchDepartments } from '@/store/slices/organizationSlice';
import AddShiftModal from '@/components/AddShiftModal';
import { shiftDepartmentId, shiftDepartmentName } from '@/lib/shift-department';
import { formatShiftTime, shiftTimeInputValue } from '@/lib/dateUtils';
import { plural } from '@/lib/utils';

// Departments come from the organization, so a new org with no shifts can still create its first one (#70).
// Departments referenced by loaded shifts are merged in, in case the org list is paged.
function useShiftDepartments(orgDepartments: { id: number; name: string }[], shifts: Shift[]) {
  return useMemo(() => {
    const map = new Map<number, { id: number; name: string }>();
    for (const d of orgDepartments) map.set(d.id, { id: d.id, name: d.name });
    for (const s of shifts) {
      if (s.department_id && s.departments && !map.has(s.department_id)) {
        map.set(s.department_id, { id: s.department_id, name: s.departments.name });
      }
    }
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [orgDepartments, shifts]);
}

export default function ShiftManagement() {
  const dispatch = useAppDispatch();
  const confirm = useConfirm();
  const { toast } = useToast();

  // ── Redux selectors ────────────────────────────────────────────────────────
  const shifts        = useAppSelector((s) => s.shifts.shifts ?? []);
  const assignments   = useAppSelector((s) => s.shifts.assignments ?? []);
  const schedules     = useAppSelector((s) => s.shifts.schedules ?? []);
  const shiftsLoading = useAppSelector((s) => s.shifts.isLoading);
  const shiftsError   = useAppSelector((s) => s.shifts.error);

  const allEmployees    = useAppSelector((s) => s.employees.employees ?? []);
  const employeesLoading = useAppSelector((s) => s.employees.isLoading);

  const orgDepartments  = useAppSelector((s) => s.organization.departments) ?? [];

  // ── Departments: organization list plus any referenced by shifts ───────────
  const departments = useShiftDepartments(orgDepartments, shifts);

  // ── Local UI state ─────────────────────────────────────────────────────────
  const submitLock = useSubmitLock();
  const [activeTab, setActiveTab]                     = useState('shifts');
  const [searchTerm, setSearchTerm]                   = useState('');
  const [selectedDepartment, setSelectedDepartment]   = useState<string>('all');
  const [showAddShiftModal, setShowAddShiftModal]     = useState(false);
  const [showEditShiftModal, setShowEditShiftModal]   = useState(false);
  const [showAssignModal, setShowAssignModal]         = useState(false);
  const [showBulkAssignModal, setShowBulkAssignModal] = useState(false);
  const [showEditAssignModal, setShowEditAssignModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal]     = useState(false);
  const [editingShift, setEditingShift]               = useState<Shift | null>(null);
  const [editingAssignment, setEditingAssignment]     = useState<ShiftAssignment | null>(null);
  const [editingSchedule, setEditingSchedule]         = useState<ShiftSchedule | null>(null);
  const [assignmentsLoading, setAssignmentsLoading]   = useState(false);
  const [schedulesLoading, setSchedulesLoading]       = useState(false);

  const [assignForm, setAssignForm] = useState({
    employee_id: '', shift_id: '', start_date: '', end_date: '',
  });
  const [bulkAssignForm, setBulkAssignForm] = useState({
    shift_id: '', start_date: '', end_date: '',
  });
  const [selectedBulkEmployeeIds, setSelectedBulkEmployeeIds] = useState<number[]>([]);
  const [scheduleForm, setScheduleForm] = useState({
    employee_id: '', shift_id: '', date: '',
  });

  // ── Initial loads ──────────────────────────────────────────────────────────
  useEffect(() => {
    dispatch(fetchShifts({ page: 1, limit: 100 }));
    dispatch(fetchEmployees({ page: 1, pageSize: 100 }));
    dispatch(fetchDepartments({ page: 1, limit: 100 }));
  }, [dispatch]);

  useEffect(() => {
    if (activeTab === 'assignments') {
      setAssignmentsLoading(true);
      dispatch(fetchShiftAssignments({ page: 1, limit: 100 })).finally(() => setAssignmentsLoading(false));
    } else if (activeTab === 'schedules') {
      setSchedulesLoading(true);
      dispatch(fetchShiftSchedules({ page: 1, limit: 100 })).finally(() => setSchedulesLoading(false));
    }
  }, [activeTab, dispatch]);

  // Debounced search re-fetch
  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(fetchShifts({ page: 1, limit: 100, search: searchTerm || undefined }));
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm, dispatch]);

  // ── Filtered shifts ────────────────────────────────────────────────────────
  const filteredShifts = useMemo(() => {
    if (selectedDepartment === 'all') return shifts;
    if (selectedDepartment === 'organization') return shifts.filter((s) => !s.department_id);
    const dept = departments.find((d) => d.name === selectedDepartment);
    return shifts.filter((s) => s.department_id === dept?.id);
  }, [shifts, selectedDepartment, departments]);

  // ── Shift handlers ─────────────────────────────────────────────────────────
  const handleAddShift = async (shiftData: {
    department: string; shiftName: string; startTime: string; endTime: string;
    workDays: string[]; description?: string; isActive: boolean;
    breakMinutes?: number; graceTime?: number; effectiveFrom?: string; effectiveTo?: string;
  }) => {
    const department = departments.find((d) => d.name === shiftData.department);
    if (!department) {
      throw new Error('Department not found');
    }
    const today = new Date().toISOString().split('T')[0];
    const dto: CreateShiftDto = {
      name: shiftData.shiftName,
      department_id: department.id,
      start_time: `${today}T${shiftData.startTime}:00Z`,
      end_time: `${today}T${shiftData.endTime}:00Z`,
      is_active: shiftData.isActive,
      break_minutes: shiftData.breakMinutes,
      grace_time: shiftData.graceTime,
      effective_from: shiftData.effectiveFrom || undefined,
      effective_to: shiftData.effectiveTo || undefined,
    };
    const result = await dispatch(createShift(dto));
    if (createShift.rejected.match(result)) {
      throw new Error(result.error.message ?? 'Failed to create shift');
    }
  };

  const handleEditShift = (shift: Shift) => {
    setEditingShift(shift);
    setShowEditShiftModal(true);
  };

  const handleUpdateShift = async (shiftData: {
    department: string; shiftName: string; startTime: string; endTime: string;
    workDays: string[]; description?: string; isActive: boolean;
    breakMinutes?: number; graceTime?: number; effectiveFrom?: string; effectiveTo?: string;
  }) => {
    if (!editingShift) return;
    const today = new Date().toISOString().split('T')[0];
    const dto: UpdateShiftDto = {
      name: shiftData.shiftName,
      department_id: shiftDepartmentId(shiftData.department, departments),
      start_time: `${today}T${shiftData.startTime}:00Z`,
      end_time: `${today}T${shiftData.endTime}:00Z`,
      is_active: shiftData.isActive,
      break_minutes: shiftData.breakMinutes,
      grace_time: shiftData.graceTime,
      effective_from: shiftData.effectiveFrom || undefined,
      effective_to: shiftData.effectiveTo || undefined,
    };
    const result = await dispatch(updateShift({ id: editingShift.id, data: dto }));
    if (updateShift.rejected.match(result)) {
      // AddShiftModal reports success and closes unless this rejects.
      throw new Error(result.error.message ?? 'Failed to update shift');
    }
    setShowEditShiftModal(false);
    setEditingShift(null);
  };

  const handleDeleteShift = async (shiftId: number) => {
    if (!(await confirm({ title: 'Delete this shift?', description: 'This cannot be undone.', confirmLabel: 'Delete shift' }))) return;
    const result = await dispatch(deleteShift(shiftId));
    if (deleteShift.rejected.match(result)) {
      toast({ title: 'Error', description: result.error.message ?? 'Failed to delete shift', variant: 'destructive' });
      return;
    }
    toast({ title: 'Shift Deleted', description: 'Shift has been removed successfully.' });
  };

  // ── Assignment handlers ────────────────────────────────────────────────────
  const handleAssignEmployee = async () => {
    if (!assignForm.employee_id || !assignForm.shift_id || !assignForm.start_date) {
      toast({ title: 'Error', description: 'Please fill in all required fields', variant: 'destructive' });
      return;
    }
    const result = await dispatch(assignEmployeeToShift({
      employee_id: parseInt(assignForm.employee_id),
      shift_id: parseInt(assignForm.shift_id),
      effective_from: new Date(assignForm.start_date).toISOString(),
      effective_to: assignForm.end_date ? new Date(assignForm.end_date).toISOString() : undefined,
    }));
    if (assignEmployeeToShift.rejected.match(result)) {
      toast({ title: 'Error', description: result.error.message ?? 'Failed to assign employee', variant: 'destructive' });
      return;
    }
    setShowAssignModal(false);
    setAssignForm({ employee_id: '', shift_id: '', start_date: '', end_date: '' });
    toast({ title: 'Employee Assigned', description: 'Employee has been assigned to shift successfully.' });
    dispatch(fetchShiftAssignments({ page: 1, limit: 100 }));
  };

  const handleBulkAssignEmployees = async () => {
    if (!bulkAssignForm.shift_id || !bulkAssignForm.start_date || selectedBulkEmployeeIds.length === 0) {
      toast({ title: 'Error', description: 'Please select employees, shift, and start date', variant: 'destructive' });
      return;
    }

    const results = await Promise.all(
      selectedBulkEmployeeIds.map((employeeId) =>
        dispatch(assignEmployeeToShift({
          employee_id: employeeId,
          shift_id: parseInt(bulkAssignForm.shift_id),
          effective_from: new Date(bulkAssignForm.start_date).toISOString(),
          effective_to: bulkAssignForm.end_date ? new Date(bulkAssignForm.end_date).toISOString() : undefined,
        }))
      )
    );

    const successCount = results.filter((action) => !assignEmployeeToShift.rejected.match(action)).length;
    const failedCount = results.length - successCount;

    setShowBulkAssignModal(false);
    setBulkAssignForm({ shift_id: '', start_date: '', end_date: '' });
    setSelectedBulkEmployeeIds([]);
    dispatch(fetchShiftAssignments({ page: 1, limit: 100 }));

    if (failedCount > 0) {
      toast({
        title: 'Bulk assign completed with warnings',
        description: `${successCount} assigned, ${failedCount} failed.`,
        variant: 'destructive',
      });
      return;
    }

    toast({ title: 'Bulk assign successful', description: `${plural(successCount, 'employee')} assigned successfully.` });
  };

  const openEditAssignmentModal = (assignment: ShiftAssignment) => {
    setEditingAssignment(assignment);
    setAssignForm({
      employee_id: assignment.employee_id.toString(),
      shift_id: assignment.shift_id.toString(),
      start_date: assignment.effective_from ? new Date(assignment.effective_from).toISOString().split('T')[0] : '',
      end_date: assignment.effective_to ? new Date(assignment.effective_to).toISOString().split('T')[0] : '',
    });
    setShowEditAssignModal(true);
  };

  const handleUpdateAssignment = async () => {
    if (!editingAssignment || !assignForm.shift_id || !assignForm.start_date) {
      toast({ title: 'Error', description: 'Shift and start date are required', variant: 'destructive' });
      return;
    }

    const result = await dispatch(updateShiftAssignment({
      id: editingAssignment.id,
      data: {
        shift_id: parseInt(assignForm.shift_id),
        effective_from: new Date(assignForm.start_date).toISOString(),
        effective_to: assignForm.end_date ? new Date(assignForm.end_date).toISOString() : undefined,
      },
    }));

    if (updateShiftAssignment.rejected.match(result)) {
      toast({ title: 'Error', description: result.error.message ?? 'Failed to update assignment', variant: 'destructive' });
      return;
    }

    setShowEditAssignModal(false);
    setEditingAssignment(null);
    setAssignForm({ employee_id: '', shift_id: '', start_date: '', end_date: '' });
    toast({ title: 'Assignment Updated', description: 'Employee assignment updated successfully.' });
  };

  const handleDeleteAssignment = async (assignmentId: number) => {
    if (!(await confirm({ title: 'Remove this shift assignment?', description: 'This cannot be undone.', confirmLabel: 'Remove assignment' }))) return;
    const result = await dispatch(deleteShiftAssignment(assignmentId));
    if (deleteShiftAssignment.rejected.match(result)) {
      toast({ title: 'Error', description: result.error.message ?? 'Failed to delete assignment', variant: 'destructive' });
      return;
    }
    toast({ title: 'Assignment Deleted', description: 'Employee assignment removed successfully.' });
  };

  // ── Schedule handlers ──────────────────────────────────────────────────────
  const handleCreateSchedule = async () => {
    if (!scheduleForm.employee_id || !scheduleForm.shift_id || !scheduleForm.date) {
      toast({ title: 'Error', description: 'Please fill in all required fields', variant: 'destructive' });
      return;
    }
    const result = await dispatch(createShiftSchedule({
      employee_id: parseInt(scheduleForm.employee_id),
      shift_id: parseInt(scheduleForm.shift_id),
      date: new Date(scheduleForm.date).toISOString().split('T')[0],
    }));
    if (createShiftSchedule.rejected.match(result)) {
      toast({ title: 'Error', description: result.error.message ?? 'Failed to create schedule', variant: 'destructive' });
      return;
    }
    setShowScheduleModal(false);
    setScheduleForm({ employee_id: '', shift_id: '', date: '' });
    toast({ title: 'Schedule Created', description: 'Shift schedule override has been created successfully.' });
  };

  const handleUpdateSchedule = async () => {
    if (!editingSchedule) return;
    const data: { shift_id?: number; date?: string } = {};
    if (scheduleForm.shift_id) data.shift_id = parseInt(scheduleForm.shift_id);
    if (scheduleForm.date) data.date = new Date(scheduleForm.date).toISOString().split('T')[0];
    const result = await dispatch(updateShiftSchedule({ id: editingSchedule.id, data }));
    if (updateShiftSchedule.rejected.match(result)) {
      toast({ title: 'Error', description: result.error.message ?? 'Failed to update schedule', variant: 'destructive' });
      return;
    }
    setShowScheduleModal(false);
    setEditingSchedule(null);
    setScheduleForm({ employee_id: '', shift_id: '', date: '' });
    toast({ title: 'Schedule Updated', description: 'Shift schedule has been updated successfully.' });
  };

  const handleDeleteSchedule = async (scheduleId: number) => {
    if (!(await confirm({ title: 'Delete this schedule?', description: 'This cannot be undone.', confirmLabel: 'Delete schedule' }))) return;
    const result = await dispatch(deleteShiftSchedule(scheduleId));
    if (deleteShiftSchedule.rejected.match(result)) {
      toast({ title: 'Error', description: result.error.message ?? 'Failed to delete schedule', variant: 'destructive' });
      return;
    }
    toast({ title: 'Schedule Deleted', description: 'Shift schedule has been removed successfully.' });
  };

  // ── Helpers ────────────────────────────────────────────────────────────────

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Shift Management</h1>
          <p className="text-foreground/70 mt-2">Manage shifts, assignments, and schedule overrides</p>
        </div>
      </div>

      {shiftsError && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            {shiftsError}
            <Button variant="ghost" size="sm" className="ml-2" onClick={() => dispatch(clearError())}>
              Dismiss
            </Button>
          </AlertDescription>
        </Alert>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="shifts">Shifts</TabsTrigger>
          <TabsTrigger value="assignments">Assignments</TabsTrigger>
          <TabsTrigger value="schedules">Schedules</TabsTrigger>
        </TabsList>

        {/* Shifts Tab */}
        <TabsContent value="shifts" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="w-5 h-5" />
                    Shifts
                  </CardTitle>
                  <CardDescription>Manage organization and department shifts</CardDescription>
                </div>
                <div className="flex items-center gap-3">
                  <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                    <SelectTrigger aria-label="Filter by department" className="w-[180px]">
                      <SelectValue placeholder="Filter by department" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Departments</SelectItem>
                      <SelectItem value="organization">Organization Level</SelectItem>
                      {departments.map((dept) => (
                        <SelectItem key={dept.id} value={dept.name}>{dept.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button onClick={() => setShowAddShiftModal(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Shift
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Input aria-label="Search shifts"
                    placeholder="Search shifts..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="max-w-sm"
                  />
                  <Search className="w-4 h-4 text-muted-foreground" />
                </div>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Shift Name</TableHead>
                        <TableHead>Department</TableHead>
                        <TableHead>Time</TableHead>
                        <TableHead>Break</TableHead>
                        <TableHead>Grace Time</TableHead>
                        <TableHead>Effective Period</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {shiftsLoading ? (
                        <TableRow>
                          <TableCell colSpan={8} className="text-center py-8">
                            <Loader2 className="w-4 h-4 animate-spin mx-auto" />
                          </TableCell>
                        </TableRow>
                      ) : filteredShifts.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={8} className="text-center py-8">
                            <div className="flex flex-col items-center gap-2">
                              <Clock className="w-8 h-8 text-muted-foreground" />
                              <p className="text-muted-foreground">No shifts found</p>
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredShifts.map((shift) => (
                          <TableRow key={shift.id}>
                            <TableCell className="font-medium">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
                                  <Clock className="w-4 h-4 text-primary" />
                                </div>
                                {shift.name}
                              </div>
                            </TableCell>
                            <TableCell>
                              {shift.department_id ? (
                                <Badge variant="secondary">{shift.departments?.name ?? 'Unknown'}</Badge>
                              ) : (
                                <Badge variant="outline">Organization Level</Badge>
                              )}
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">
                                {formatShiftTime(shift.start_time)} - {formatShiftTime(shift.end_time)}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {shift.break_minutes != null
                                ? <span className="text-sm">{shift.break_minutes} min</span>
                                : <span className="text-sm text-muted-foreground">-</span>}
                            </TableCell>
                            <TableCell>
                              {shift.grace_time != null
                                ? <span className="text-sm">{shift.grace_time} min</span>
                                : <span className="text-sm text-muted-foreground">-</span>}
                            </TableCell>
                            <TableCell>
                              {shift.effective_from || shift.effective_to ? (
                                <div className="text-xs space-y-1">
                                  {shift.effective_from && <div>From: {formatDate(shift.effective_from)}</div>}
                                  {shift.effective_to && <div>To: {formatDate(shift.effective_to)}</div>}
                                </div>
                              ) : (
                                <span className="text-sm text-muted-foreground">-</span>
                              )}
                            </TableCell>
                            <TableCell>
                              <Badge variant={shift.is_active ? 'default' : 'secondary'}>
                                {shift.is_active ? 'Active' : 'Inactive'}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button aria-label={`Actions for ${shift.name}`} variant="ghost" className="h-8 w-8 p-0">
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem onClick={() => handleEditShift(shift)}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Edit Shift
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    onClick={() => handleDeleteShift(shift.id)}
                                    className="text-red-600"
                                  >
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Delete Shift
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Assignments Tab */}
        <TabsContent value="assignments" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <User className="w-5 h-5" />
                    Shift Assignments
                  </CardTitle>
                  <CardDescription>Assign employees to shifts</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" onClick={() => {
                    setBulkAssignForm({ shift_id: '', start_date: '', end_date: '' });
                    setSelectedBulkEmployeeIds([]);
                    setShowBulkAssignModal(true);
                  }}>
                    Bulk Assign
                  </Button>
                  <Button onClick={() => {
                    setAssignForm({ employee_id: '', shift_id: '', start_date: '', end_date: '' });
                    setShowAssignModal(true);
                  }}>
                    <Plus className="w-4 h-4 mr-2" />
                    Assign Employee
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Employee</TableHead>
                      <TableHead>Shift</TableHead>
                      <TableHead>Shift Time</TableHead>
                      <TableHead>Assignment Period</TableHead>
                      <TableHead className="text-right">Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {assignmentsLoading ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8">
                          <Loader2 className="w-4 h-4 animate-spin mx-auto" />
                        </TableCell>
                      </TableRow>
                    ) : assignments.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8">
                          <div className="flex flex-col items-center gap-2">
                            <User className="w-8 h-8 text-muted-foreground" />
                            <p className="text-muted-foreground">No assignments found</p>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      assignments.map((assignment) => (
                        <TableRow key={assignment.id}>
                          <TableCell className="font-medium">
                            {assignment.employees?.users_employees_user_idTousers
                              ? `${assignment.employees.users_employees_user_idTousers.first_name} ${assignment.employees.users_employees_user_idTousers.last_name}`
                              : `Employee #${assignment.employee_id}`}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {assignment.shifts?.name ?? `Shift #${assignment.shift_id}`}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {assignment.shifts ? (
                              <Badge variant="secondary">
                                {formatShiftTime(assignment.shifts.start_time)} - {formatShiftTime(assignment.shifts.end_time)}
                              </Badge>
                            ) : (
                              <span className="text-muted-foreground">-</span>
                            )}
                          </TableCell>
                          <TableCell>
                            {assignment.effective_from || assignment.effective_to ? (
                              <div className="text-xs space-y-1">
                                {assignment.effective_from && <div>From: {formatDate(assignment.effective_from)}</div>}
                                {assignment.effective_to
                                  ? <div>To: {formatDate(assignment.effective_to)}</div>
                                  : <Badge variant="secondary" className="text-xs">Ongoing</Badge>}
                              </div>
                            ) : (
                              <span className="text-sm text-muted-foreground">-</span>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <Badge variant="outline">Active</Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button aria-label="Assignment actions" variant="ghost" className="h-8 w-8 p-0">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={() => openEditAssignmentModal(assignment)}>
                                  <Edit className="mr-2 h-4 w-4" />
                                  Edit Assignment
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleDeleteAssignment(assignment.id)}
                                  className="text-red-600"
                                >
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  Delete Assignment
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Schedules Tab */}
        <TabsContent value="schedules" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="w-5 h-5" />
                    Shift Schedules
                  </CardTitle>
                  <CardDescription>Manage shift schedule overrides</CardDescription>
                </div>
                <Button onClick={() => {
                  setEditingSchedule(null);
                  setScheduleForm({ employee_id: '', shift_id: '', date: '' });
                  setShowScheduleModal(true);
                }}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Schedule
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Employee</TableHead>
                      <TableHead>Shift</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Time</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {schedulesLoading ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8">
                          <Loader2 className="w-4 h-4 animate-spin mx-auto" />
                        </TableCell>
                      </TableRow>
                    ) : schedules.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8">
                          <div className="flex flex-col items-center gap-2">
                            <Calendar className="w-8 h-8 text-muted-foreground" />
                            <p className="text-muted-foreground">No schedules found</p>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      schedules.map((schedule) => (
                        <TableRow key={schedule.id}>
                          <TableCell className="font-medium">
                            {schedule.employees
                              ? `${schedule.employees.first_name} ${schedule.employees.last_name}`
                              : `Employee #${schedule.employee_id}`}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {schedule.shifts?.name ?? `Shift #${schedule.shift_id}`}
                            </Badge>
                          </TableCell>
                          <TableCell>{formatDate(schedule.date)}</TableCell>
                          <TableCell>
                            {schedule.shifts ? (
                              <Badge variant="secondary">
                                {formatShiftTime(schedule.shifts.start_time)} - {formatShiftTime(schedule.shifts.end_time)}
                              </Badge>
                            ) : '-'}
                          </TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button aria-label="Schedule actions" variant="ghost" className="h-8 w-8 p-0">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={() => {
                                  setEditingSchedule(schedule);
                                  setScheduleForm({
                                    employee_id: schedule.employee_id.toString(),
                                    shift_id: schedule.shift_id.toString(),
                                    date: schedule.date,
                                  });
                                  setShowScheduleModal(true);
                                }}>
                                  <Edit className="mr-2 h-4 w-4" />
                                  Edit Schedule
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleDeleteSchedule(schedule.id)}
                                  className="text-red-600"
                                >
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  Delete Schedule
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Add/Edit Shift Modal */}
      <AddShiftModal
        isOpen={showAddShiftModal || showEditShiftModal}
        onClose={() => {
          setShowAddShiftModal(false);
          setShowEditShiftModal(false);
          setEditingShift(null);
        }}
        onAddShift={editingShift ? handleUpdateShift : handleAddShift}
        existingShifts={shifts.map((shift) => ({
          id: shift.id,
          department: shiftDepartmentName(shift, departments),
          shiftName: shift.name,
          startTime: shiftTimeInputValue(shift.start_time),
          endTime: shiftTimeInputValue(shift.end_time),
          workDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
          description: '',
          isActive: shift.is_active ?? false,
          breakMinutes: shift.break_minutes,
          graceTime: shift.grace_time,
          effectiveFrom: shift.effective_from ? new Date(shift.effective_from).toISOString().split('T')[0] : undefined,
          effectiveTo: shift.effective_to ? new Date(shift.effective_to).toISOString().split('T')[0] : undefined,
        }))}
        departments={departments}
        editingShift={editingShift ? {
          id: editingShift.id,
          department: shiftDepartmentName(editingShift, departments),
          shiftName: editingShift.name,
          startTime: shiftTimeInputValue(editingShift.start_time),
          endTime: shiftTimeInputValue(editingShift.end_time),
          workDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
          description: '',
          isActive: editingShift.is_active ?? false,
          breakMinutes: editingShift.break_minutes,
          graceTime: editingShift.grace_time,
          effectiveFrom: editingShift.effective_from ? new Date(editingShift.effective_from).toISOString().split('T')[0] : undefined,
          effectiveTo: editingShift.effective_to ? new Date(editingShift.effective_to).toISOString().split('T')[0] : undefined,
        } : null}
      />

      {/* Assign Employee Modal */}
      <Dialog open={showAssignModal} onOpenChange={setShowAssignModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Employee to Shift</DialogTitle>
            <DialogDescription>
              Assign an employee to a shift with start and optional end date
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="shifts-employee">Employee *</Label>
              <Select value={assignForm.employee_id} onValueChange={(value) => setAssignForm({ ...assignForm, employee_id: value })}>
                <SelectTrigger id="shifts-employee"><SelectValue placeholder="Select employee" /></SelectTrigger>
                <SelectContent>
                  {employeesLoading ? (
                    <SelectItem value="loading" disabled>Loading employees...</SelectItem>
                  ) : allEmployees.length === 0 ? (
                    <SelectItem value="none" disabled>No employees found</SelectItem>
                  ) : (
                    allEmployees.map((emp) => (
                      <SelectItem key={emp.id} value={emp.id.toString()}>
                        {emp.name} {emp.email ? `(${emp.email})` : ''}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="shifts-shift">Shift *</Label>
              <Select value={assignForm.shift_id} onValueChange={(value) => setAssignForm({ ...assignForm, shift_id: value })}>
                <SelectTrigger id="shifts-shift"><SelectValue placeholder="Select shift" /></SelectTrigger>
                <SelectContent>
                  {shifts.map((shift) => (
                    <SelectItem key={shift.id} value={shift.id.toString()}>
                      {shift.name} ({shift.departments?.name ?? 'Organization'})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="shifts-start-date">Start Date *</Label>
              <Input id="shifts-start-date" type="date" value={assignForm.start_date} onChange={(e) => setAssignForm({ ...assignForm, start_date: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="shifts-end-date-optional">End Date (Optional)</Label>
              <Input id="shifts-end-date-optional" type="date" value={assignForm.end_date} onChange={(e) => setAssignForm({ ...assignForm, end_date: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAssignModal(false)}>Cancel</Button>
            <Button onClick={() => submitLock.run(handleAssignEmployee)} disabled={submitLock.pending}>Assign Employee</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bulk Assign Employees Modal */}
      <Dialog open={showBulkAssignModal} onOpenChange={setShowBulkAssignModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Bulk Assign Employees</DialogTitle>
            <DialogDescription>
              Assign multiple employees to the same shift and period in one action
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <p id="bulk-assign-employees" className="text-sm font-medium">Employees *</p>
              <div role="group" aria-labelledby="bulk-assign-employees" className="max-h-44 overflow-y-auto rounded-md border p-3 space-y-2">
                {employeesLoading ? (
                  <p className="text-sm text-muted-foreground">Loading employees...</p>
                ) : allEmployees.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No employees found</p>
                ) : (
                  allEmployees.map((emp) => (
                    <label key={emp.id} className="flex items-center gap-2 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedBulkEmployeeIds.includes(emp.id)}
                        onChange={(e) => {
                          setSelectedBulkEmployeeIds((prev) =>
                            e.target.checked
                              ? [...prev, emp.id]
                              : prev.filter((id) => id !== emp.id)
                          );
                        }}
                      />
                      <span>{emp.name} {emp.email ? `(${emp.email})` : ''}</span>
                    </label>
                  ))
                )}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="shifts-shift-2">Shift *</Label>
              <Select value={bulkAssignForm.shift_id} onValueChange={(value) => setBulkAssignForm({ ...bulkAssignForm, shift_id: value })}>
                <SelectTrigger id="shifts-shift-2"><SelectValue placeholder="Select shift" /></SelectTrigger>
                <SelectContent>
                  {shifts.map((shift) => (
                    <SelectItem key={shift.id} value={shift.id.toString()}>
                      {shift.name} ({shift.departments?.name ?? 'Organization'})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="shifts-start-date-2">Start Date *</Label>
              <Input id="shifts-start-date-2" type="date" value={bulkAssignForm.start_date} onChange={(e) => setBulkAssignForm({ ...bulkAssignForm, start_date: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="shifts-end-date-optional-2">End Date (Optional)</Label>
              <Input id="shifts-end-date-optional-2" type="date" value={bulkAssignForm.end_date} onChange={(e) => setBulkAssignForm({ ...bulkAssignForm, end_date: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowBulkAssignModal(false)}>Cancel</Button>
            <Button onClick={() => submitLock.run(handleBulkAssignEmployees)} disabled={submitLock.pending}>Assign Selected</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Assignment Modal */}
      <Dialog open={showEditAssignModal} onOpenChange={setShowEditAssignModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Assignment</DialogTitle>
            <DialogDescription>
              Update assignment shift and effective dates
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="shifts-employee-2">Employee</Label>
              <Input id="shifts-employee-2"
                value={allEmployees.find((e) => e.id.toString() === assignForm.employee_id)?.name ?? `Employee #${assignForm.employee_id}`}
                disabled
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="shifts-shift-3">Shift *</Label>
              <Select value={assignForm.shift_id} onValueChange={(value) => setAssignForm({ ...assignForm, shift_id: value })}>
                <SelectTrigger id="shifts-shift-3"><SelectValue placeholder="Select shift" /></SelectTrigger>
                <SelectContent>
                  {shifts.map((shift) => (
                    <SelectItem key={shift.id} value={shift.id.toString()}>
                      {shift.name} ({shift.departments?.name ?? 'Organization'})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="shifts-start-date-3">Start Date *</Label>
              <Input id="shifts-start-date-3" type="date" value={assignForm.start_date} onChange={(e) => setAssignForm({ ...assignForm, start_date: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="shifts-end-date-optional-3">End Date (Optional)</Label>
              <Input id="shifts-end-date-optional-3" type="date" value={assignForm.end_date} onChange={(e) => setAssignForm({ ...assignForm, end_date: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowEditAssignModal(false);
              setEditingAssignment(null);
            }}>
              Cancel
            </Button>
            <Button onClick={() => submitLock.run(handleUpdateAssignment)} disabled={submitLock.pending}>Update Assignment</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create/Edit Schedule Modal */}
      <Dialog open={showScheduleModal} onOpenChange={setShowScheduleModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingSchedule ? 'Edit Shift Schedule' : 'Create Shift Schedule Override'}</DialogTitle>
            <DialogDescription>
              {editingSchedule ? 'Update the shift schedule override' : 'Create a one-time shift override for an employee'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="shifts-employee-3">Employee *</Label>
              <Select value={scheduleForm.employee_id} onValueChange={(value) => setScheduleForm({ ...scheduleForm, employee_id: value })}>
                <SelectTrigger id="shifts-employee-3"><SelectValue placeholder="Select employee" /></SelectTrigger>
                <SelectContent>
                  {employeesLoading ? (
                    <SelectItem value="loading" disabled>Loading employees...</SelectItem>
                  ) : allEmployees.length === 0 ? (
                    <SelectItem value="none" disabled>No employees found</SelectItem>
                  ) : (
                    allEmployees.map((emp) => (
                      <SelectItem key={emp.id} value={emp.id.toString()}>
                        {emp.name} {emp.email ? `(${emp.email})` : ''}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="shifts-shift-4">Shift *</Label>
              <Select value={scheduleForm.shift_id} onValueChange={(value) => setScheduleForm({ ...scheduleForm, shift_id: value })}>
                <SelectTrigger id="shifts-shift-4"><SelectValue placeholder="Select shift" /></SelectTrigger>
                <SelectContent>
                  {shifts.map((shift) => (
                    <SelectItem key={shift.id} value={shift.id.toString()}>
                      {shift.name} ({shift.departments?.name ?? 'Organization'})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="shifts-date">Date *</Label>
              <Input id="shifts-date" type="date" value={scheduleForm.date} onChange={(e) => setScheduleForm({ ...scheduleForm, date: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowScheduleModal(false);
              setEditingSchedule(null);
              setScheduleForm({ employee_id: '', shift_id: '', date: '' });
            }}>Cancel</Button>
            <Button onClick={() => submitLock.run(editingSchedule ? handleUpdateSchedule : handleCreateSchedule)} disabled={submitLock.pending}>
              {editingSchedule ? 'Update' : 'Create'} Schedule
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
