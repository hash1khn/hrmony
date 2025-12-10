"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { Clock, Plus, Edit, Trash2, Save, Search, Filter, MoreHorizontal, Loader2, Check, Calendar, User, Users, Building2, AlertTriangle } from 'lucide-react';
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
import { useDepartments } from '@/hooks/useDepartments';
import { useShifts, Shift, CreateShiftDto, UpdateShiftDto } from '@/hooks/useShifts';
import { apiClient } from '@/lib/api';
import AddShiftModal from '@/components/AddShiftModal';

interface ShiftAssignment {
  id: number;
  employee_id: number;
  shift_id: number;
  effective_from: string;
  effective_to?: string | null;
  created_at?: string;
  employees?: {
    user_id: number;
    department_id: number;
    position: string;
    users_employees_user_idTousers?: {
      id: number;
      first_name: string;
      last_name: string;
    };
  };
  shifts?: {
    id: number;
    name: string;
    start_time: string;
    end_time: string;
  };
}

interface ShiftSchedule {
  id: number;
  employee_id: number;
  shift_id: number;
  date: string;
  employees?: {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
  };
  shifts?: {
    id: number;
    name: string;
    start_time: string;
    end_time: string;
  };
}

export default function ShiftManagement() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('shifts');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState<string>('all');

  // Departments
  const departmentsQuery = useMemo(() => ({ page: 1, limit: 50 }), []);
  const {
    departments = [],
    isLoading: departmentsLoading,
  } = useDepartments(departmentsQuery);

  // Shifts
  const shiftsQuery = useMemo(() => ({ 
    page: 1, 
    limit: 100,
    search: searchTerm || undefined 
  }), [searchTerm]);
  
  const {
    shifts,
    isLoading: shiftsLoading,
    error: shiftsError,
    fetchShifts,
    createShift,
    updateShift,
    deleteShift,
  } = useShifts(shiftsQuery);

  // Shift Assignments
  const [assignments, setAssignments] = useState<ShiftAssignment[]>([]);
  const [assignmentsLoading, setAssignmentsLoading] = useState(false);
  const [assignmentsError, setAssignmentsError] = useState<string | null>(null);

  // Shift Schedules
  const [schedules, setSchedules] = useState<ShiftSchedule[]>([]);
  const [schedulesLoading, setSchedulesLoading] = useState(false);
  const [schedulesError, setSchedulesError] = useState<string | null>(null);

  // Employees (from departments)
  const [allEmployees, setAllEmployees] = useState<any[]>([]);
  const [employeesLoading, setEmployeesLoading] = useState(false);

  // Modals
  const [showAddShiftModal, setShowAddShiftModal] = useState(false);
  const [showEditShiftModal, setShowEditShiftModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [editingShift, setEditingShift] = useState<Shift | null>(null);
  const [editingAssignment, setEditingAssignment] = useState<ShiftAssignment | null>(null);
  const [editingSchedule, setEditingSchedule] = useState<ShiftSchedule | null>(null);

  // Form states
  const [assignForm, setAssignForm] = useState({
    employee_id: '',
    shift_id: '',
    start_date: '',
    end_date: '',
  });

  const [scheduleForm, setScheduleForm] = useState({
    employee_id: '',
    shift_id: '',
    date: '',
  });

  // Fetch employees from all departments
  useEffect(() => {
    const fetchAllEmployees = async () => {
      setEmployeesLoading(true);
      try {
        const employeePromises = departments.map(dept => 
          apiClient.getDepartmentEmployees(dept.id)
        );
        const results = await Promise.all(employeePromises);
        const allEmps = results.flatMap(result => {
          const employees = result.data || [];
          // Transform DepartmentEmployee to a simpler structure
          return employees.map((emp: any) => ({
            id: emp.user_id, // Use user_id as the id
            user_id: emp.user_id,
            first_name: emp.users_employees_user_idTousers?.first_name || '',
            last_name: emp.users_employees_user_idTousers?.last_name || '',
            email: emp.users_employees_user_idTousers?.email || '',
            phone: emp.users_employees_user_idTousers?.phone || '',
            position: emp.position,
            department: emp.departments?.name || '',
          }));
        });
        setAllEmployees(allEmps);
      } catch (error) {
        console.error('Error fetching employees:', error);
      } finally {
        setEmployeesLoading(false);
      }
    };

    if (departments.length > 0) {
      fetchAllEmployees();
    }
  }, [departments]);

  // Fetch shift assignments
  const fetchAssignments = async () => {
    setAssignmentsLoading(true);
    setAssignmentsError(null);
    try {
      const response = await apiClient.getShiftAssignments({ page: 1, limit: 100 });
      if (response.data) {
        // Handle paginated response
        const items = Array.isArray(response.data) 
          ? response.data 
          : (response.data as any).items || [];
        setAssignments(items);
      }
    } catch (error) {
      setAssignmentsError(error instanceof Error ? error.message : 'Failed to fetch assignments');
      console.error('Error fetching assignments:', error);
    } finally {
      setAssignmentsLoading(false);
    }
  };

  // Fetch shift schedules
  const fetchSchedules = async () => {
    setSchedulesLoading(true);
    setSchedulesError(null);
    try {
      const response = await apiClient.getShiftSchedules({ page: 1, limit: 100 });
      if (response.data) {
        // Handle paginated response
        const items = Array.isArray(response.data) 
          ? response.data 
          : (response.data as any).items || [];
        setSchedules(items);
      }
    } catch (error) {
      setSchedulesError(error instanceof Error ? error.message : 'Failed to fetch schedules');
      console.error('Error fetching schedules:', error);
    } finally {
      setSchedulesLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'assignments') {
      fetchAssignments();
    } else if (activeTab === 'schedules') {
      fetchSchedules();
    }
  }, [activeTab]);

  // Filter shifts
  const filteredShifts = useMemo(() => {
    let filtered = shifts;
    
    if (selectedDepartment !== 'all') {
      const deptId = departments.find(d => d.name === selectedDepartment)?.id;
      filtered = filtered.filter(shift => 
        shift.department_id === deptId || 
        (selectedDepartment === 'organization' && !shift.department_id)
      );
    }

    return filtered;
  }, [shifts, selectedDepartment, departments]);

  // Handle shift operations
  const handleAddShift = async (shiftData: {
    department: string;
    shiftName: string;
    startTime: string;
    endTime: string;
    workDays: string[];
    description?: string;
    isActive: boolean;
    breakMinutes?: number;
    graceTime?: number;
    effectiveFrom?: string;
    effectiveTo?: string;
  }) => {
    try {
      const department = departments.find(dept => dept.name === shiftData.department);
      if (!department) {
        throw new Error('Department not found');
      }

      const today = new Date().toISOString().split('T')[0];
      const startDateTime = `${today}T${shiftData.startTime}:00Z`;
      const endDateTime = `${today}T${shiftData.endTime}:00Z`;

      await createShift({
        name: shiftData.shiftName,
        department_id: department.id,
        start_time: startDateTime,
        end_time: endDateTime,
        is_active: shiftData.isActive,
        break_minutes: shiftData.breakMinutes,
        grace_time: shiftData.graceTime,
        effective_from: shiftData.effectiveFrom || undefined,
        effective_to: shiftData.effectiveTo || undefined,
      });
      
      await fetchShifts();
      toast({
        title: "Shift Added",
        description: `${shiftData.shiftName} has been created successfully.`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create shift",
        variant: "destructive",
      });
      throw error;
    }
  };

  const handleEditShift = (shift: Shift) => {
    setEditingShift(shift);
    setShowEditShiftModal(true);
  };

  const handleUpdateShift = async (shiftData: {
    department: string;
    shiftName: string;
    startTime: string;
    endTime: string;
    workDays: string[];
    description?: string;
    isActive: boolean;
    breakMinutes?: number;
    graceTime?: number;
    effectiveFrom?: string;
    effectiveTo?: string;
  }) => {
    if (!editingShift) return;

    try {
      const department = departments.find(dept => dept.name === shiftData.department);
      const today = new Date().toISOString().split('T')[0];
      const startDateTime = `${today}T${shiftData.startTime}:00Z`;
      const endDateTime = `${today}T${shiftData.endTime}:00Z`;

      const updateData: UpdateShiftDto = {
        name: shiftData.shiftName,
        department_id: department?.id || null,
        start_time: startDateTime,
        end_time: endDateTime,
        is_active: shiftData.isActive,
        break_minutes: shiftData.breakMinutes,
        grace_time: shiftData.graceTime,
        effective_from: shiftData.effectiveFrom || undefined,
        effective_to: shiftData.effectiveTo || undefined,
      };

      await updateShift(editingShift.id, updateData);
      await fetchShifts();
      setShowEditShiftModal(false);
      setEditingShift(null);
      toast({
        title: "Shift Updated",
        description: `${shiftData.shiftName} has been updated successfully.`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update shift",
        variant: "destructive",
      });
    }
  };

  const handleDeleteShift = async (shiftId: number) => {
    try {
      await deleteShift(shiftId);
      toast({
        title: "Shift Deleted",
        description: "Shift has been removed successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete shift",
        variant: "destructive",
      });
    }
  };

  // Handle assignment operations
  const handleAssignEmployee = async () => {
    if (!assignForm.employee_id || !assignForm.shift_id || !assignForm.start_date) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    try {
      // Convert date to ISO 8601 format
      const effectiveFrom = new Date(assignForm.start_date).toISOString();
      const effectiveTo = assignForm.end_date 
        ? new Date(assignForm.end_date).toISOString() 
        : undefined;

      await apiClient.assignEmployeeToShift({
        employee_id: parseInt(assignForm.employee_id),
        shift_id: parseInt(assignForm.shift_id),
        effective_from: effectiveFrom,
        effective_to: effectiveTo,
      });

      await fetchAssignments();
      setShowAssignModal(false);
      setAssignForm({ employee_id: '', shift_id: '', start_date: '', end_date: '' });
      toast({
        title: "Employee Assigned",
        description: "Employee has been assigned to shift successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to assign employee",
        variant: "destructive",
      });
    }
  };

  // Handle schedule operations
  const handleCreateSchedule = async () => {
    if (!scheduleForm.employee_id || !scheduleForm.shift_id || !scheduleForm.date) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    try {
      // Convert date to ISO 8601 format (YYYY-MM-DD)
      const scheduleDate = new Date(scheduleForm.date).toISOString().split('T')[0];
      
      await apiClient.createShiftSchedule({
        employee_id: parseInt(scheduleForm.employee_id),
        shift_id: parseInt(scheduleForm.shift_id),
        date: scheduleDate,
      });

      await fetchSchedules();
      setShowScheduleModal(false);
      setScheduleForm({ employee_id: '', shift_id: '', date: '' });
      toast({
        title: "Schedule Created",
        description: "Shift schedule override has been created successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create schedule",
        variant: "destructive",
      });
    }
  };

  const handleUpdateSchedule = async () => {
    if (!editingSchedule) return;

    try {
      const updateData: any = {};
      if (scheduleForm.shift_id) {
        updateData.shift_id = parseInt(scheduleForm.shift_id);
      }
      if (scheduleForm.date) {
        // Convert date to ISO 8601 format (YYYY-MM-DD)
        updateData.date = new Date(scheduleForm.date).toISOString().split('T')[0];
      }

      await apiClient.updateShiftSchedule(editingSchedule.id, updateData);

      await fetchSchedules();
      setShowScheduleModal(false);
      setEditingSchedule(null);
      setScheduleForm({ employee_id: '', shift_id: '', date: '' });
      toast({
        title: "Schedule Updated",
        description: "Shift schedule has been updated successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update schedule",
        variant: "destructive",
      });
    }
  };

  const handleDeleteSchedule = async (scheduleId: number) => {
    try {
      await apiClient.deleteShiftSchedule(scheduleId);
      await fetchSchedules();
      toast({
        title: "Schedule Deleted",
        description: "Shift schedule has been removed successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete schedule",
        variant: "destructive",
      });
    }
  };

  const formatTime = (timeString: string) => {
    const date = new Date(timeString);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Shift Management</h1>
          <p className="text-foreground/70 mt-2">Manage shifts, assignments, and schedule overrides</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="shifts">Shifts</TabsTrigger>
          <TabsTrigger value="assignments">Assignments</TabsTrigger>
          <TabsTrigger value="schedules">Schedules</TabsTrigger>
        </TabsList>

        {/* Shifts Tab */}
        <TabsContent value="shifts" className="space-y-6">
          <Card className="frosted-glass">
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
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Filter by department" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Departments</SelectItem>
                      <SelectItem value="organization">Organization Level</SelectItem>
                      {departments.map((dept) => (
                        <SelectItem key={dept.id} value={dept.name}>
                          {dept.name}
                        </SelectItem>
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
                  <Input
                    placeholder="Search shifts..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="max-w-sm"
                  />
                  <Search className="w-4 h-4 text-muted-foreground" />
                </div>

                {shiftsError && (
                  <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>{shiftsError}</AlertDescription>
                  </Alert>
                )}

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
                                <Badge variant="secondary">
                                  {shift.departments?.name || 'Unknown'}
                                </Badge>
                              ) : (
                                <Badge variant="outline">Organization Level</Badge>
                              )}
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">
                                {formatTime(shift.start_time)} - {formatTime(shift.end_time)}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {shift.break_minutes !== undefined && shift.break_minutes !== null ? (
                                <span className="text-sm">{shift.break_minutes} min</span>
                              ) : (
                                <span className="text-sm text-muted-foreground">-</span>
                              )}
                            </TableCell>
                            <TableCell>
                              {shift.grace_time !== undefined && shift.grace_time !== null ? (
                                <span className="text-sm">{shift.grace_time} min</span>
                              ) : (
                                <span className="text-sm text-muted-foreground">-</span>
                              )}
                            </TableCell>
                            <TableCell>
                              {shift.effective_from || shift.effective_to ? (
                                <div className="text-xs space-y-1">
                                  {shift.effective_from && (
                                    <div>From: {formatDate(shift.effective_from)}</div>
                                  )}
                                  {shift.effective_to && (
                                    <div>To: {formatDate(shift.effective_to)}</div>
                                  )}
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
                                  <Button variant="ghost" className="h-8 w-8 p-0">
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
          <Card className="frosted-glass">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <User className="w-5 h-5" />
                    Shift Assignments
                  </CardTitle>
                  <CardDescription>Assign employees to shifts</CardDescription>
                </div>
                <Button onClick={() => {
                  setEditingAssignment(null);
                  setAssignForm({ employee_id: '', shift_id: '', start_date: '', end_date: '' });
                  setShowAssignModal(true);
                }}>
                  <Plus className="w-4 h-4 mr-2" />
                  Assign Employee
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {assignmentsError && (
                <Alert variant="destructive" className="mb-4">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>{assignmentsError}</AlertDescription>
                </Alert>
              )}

              <div className="rounded-md border">
                <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Employee</TableHead>
                        <TableHead>Shift</TableHead>
                        <TableHead>Shift Time</TableHead>
                        <TableHead>Assignment Period</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                  <TableBody>
                    {assignmentsLoading ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8">
                          <Loader2 className="w-4 h-4 animate-spin mx-auto" />
                        </TableCell>
                      </TableRow>
                    ) : assignments.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8">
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
                              {assignment.shifts?.name || `Shift #${assignment.shift_id}`}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {assignment.shifts ? (
                              <Badge variant="secondary">
                                {formatTime(assignment.shifts.start_time)} - {formatTime(assignment.shifts.end_time)}
                              </Badge>
                            ) : (
                              <span className="text-muted-foreground">-</span>
                            )}
                          </TableCell>
                          <TableCell>
                            {assignment.effective_from || assignment.effective_to ? (
                              <div className="text-xs space-y-1">
                                {assignment.effective_from && (
                                  <div>From: {formatDate(assignment.effective_from)}</div>
                                )}
                                {assignment.effective_to ? (
                                  <div>To: {formatDate(assignment.effective_to)}</div>
                                ) : (
                                  <Badge variant="secondary" className="text-xs">Ongoing</Badge>
                                )}
                              </div>
                            ) : (
                              <span className="text-sm text-muted-foreground">-</span>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <Badge variant="outline">Active</Badge>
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
          <Card className="frosted-glass">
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
              {schedulesError && (
                <Alert variant="destructive" className="mb-4">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>{schedulesError}</AlertDescription>
                </Alert>
              )}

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
                              {schedule.shifts?.name || `Shift #${schedule.shift_id}`}
                            </Badge>
                          </TableCell>
                          <TableCell>{formatDate(schedule.date)}</TableCell>
                          <TableCell>
                            {schedule.shifts ? (
                              <Badge variant="secondary">
                                {formatTime(schedule.shifts.start_time)} - {formatTime(schedule.shifts.end_time)}
                              </Badge>
                            ) : '-'}
                          </TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0">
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
        existingShifts={shifts.map(shift => ({
          id: shift.id,
          department: shift.departments?.name || 'Unknown',
          shiftName: shift.name,
          startTime: formatTime(shift.start_time),
          endTime: formatTime(shift.end_time),
          workDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
          description: '',
          isActive: shift.is_active || false,
          breakMinutes: shift.break_minutes,
          graceTime: shift.grace_time,
          effectiveFrom: shift.effective_from ? new Date(shift.effective_from).toISOString().split('T')[0] : undefined,
          effectiveTo: shift.effective_to ? new Date(shift.effective_to).toISOString().split('T')[0] : undefined
        }))}
        departments={departments}
        editingShift={editingShift ? {
          id: editingShift.id,
          department: editingShift.departments?.name || 'Unknown',
          shiftName: editingShift.name,
          startTime: formatTime(editingShift.start_time),
          endTime: formatTime(editingShift.end_time),
          workDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
          description: '',
          isActive: editingShift.is_active || false,
          breakMinutes: editingShift.break_minutes,
          graceTime: editingShift.grace_time,
          effectiveFrom: editingShift.effective_from ? new Date(editingShift.effective_from).toISOString().split('T')[0] : undefined,
          effectiveTo: editingShift.effective_to ? new Date(editingShift.effective_to).toISOString().split('T')[0] : undefined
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
              <Label>Employee *</Label>
              <Select value={assignForm.employee_id} onValueChange={(value) => 
                setAssignForm({ ...assignForm, employee_id: value })
              }>
                <SelectTrigger>
                  <SelectValue placeholder="Select employee" />
                </SelectTrigger>
                <SelectContent>
                  {employeesLoading ? (
                    <SelectItem value="loading" disabled>Loading employees...</SelectItem>
                  ) : allEmployees.length === 0 ? (
                    <SelectItem value="none" disabled>No employees found</SelectItem>
                  ) : (
                    allEmployees.map((emp) => (
                      <SelectItem key={emp.id || emp.user_id} value={(emp.id || emp.user_id)?.toString() || ''}>
                        {emp.first_name} {emp.last_name} {emp.email ? `(${emp.email})` : ''}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Shift *</Label>
              <Select value={assignForm.shift_id} onValueChange={(value) => 
                setAssignForm({ ...assignForm, shift_id: value })
              }>
                <SelectTrigger>
                  <SelectValue placeholder="Select shift" />
                </SelectTrigger>
                <SelectContent>
                  {shifts.map((shift) => (
                    <SelectItem key={shift.id} value={shift.id.toString()}>
                      {shift.name} ({shift.departments?.name || 'Organization'})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Start Date *</Label>
              <Input
                type="date"
                value={assignForm.start_date}
                onChange={(e) => setAssignForm({ ...assignForm, start_date: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>End Date (Optional)</Label>
              <Input
                type="date"
                value={assignForm.end_date}
                onChange={(e) => setAssignForm({ ...assignForm, end_date: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAssignModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleAssignEmployee}>
              Assign Employee
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create/Edit Schedule Modal */}
      <Dialog open={showScheduleModal} onOpenChange={setShowScheduleModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingSchedule ? 'Edit Shift Schedule' : 'Create Shift Schedule Override'}
            </DialogTitle>
            <DialogDescription>
              {editingSchedule 
                ? 'Update the shift schedule override'
                : 'Create a one-time shift override for an employee'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Employee *</Label>
              <Select value={scheduleForm.employee_id} onValueChange={(value) => 
                setScheduleForm({ ...scheduleForm, employee_id: value })
              }>
                <SelectTrigger>
                  <SelectValue placeholder="Select employee" />
                </SelectTrigger>
                <SelectContent>
                  {employeesLoading ? (
                    <SelectItem value="loading" disabled>Loading employees...</SelectItem>
                  ) : allEmployees.length === 0 ? (
                    <SelectItem value="none" disabled>No employees found</SelectItem>
                  ) : (
                    allEmployees.map((emp) => (
                      <SelectItem key={emp.id || emp.user_id} value={(emp.id || emp.user_id)?.toString() || ''}>
                        {emp.first_name} {emp.last_name} {emp.email ? `(${emp.email})` : ''}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Shift *</Label>
              <Select value={scheduleForm.shift_id} onValueChange={(value) => 
                setScheduleForm({ ...scheduleForm, shift_id: value })
              }>
                <SelectTrigger>
                  <SelectValue placeholder="Select shift" />
                </SelectTrigger>
                <SelectContent>
                  {shifts.map((shift) => (
                    <SelectItem key={shift.id} value={shift.id.toString()}>
                      {shift.name} ({shift.departments?.name || 'Organization'})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Date *</Label>
              <Input
                type="date"
                value={scheduleForm.date}
                onChange={(e) => setScheduleForm({ ...scheduleForm, date: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowScheduleModal(false);
              setEditingSchedule(null);
              setScheduleForm({ employee_id: '', shift_id: '', date: '' });
            }}>
              Cancel
            </Button>
            <Button onClick={editingSchedule ? handleUpdateSchedule : handleCreateSchedule}>
              {editingSchedule ? 'Update' : 'Create'} Schedule
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

