"use client";

import { useState, useEffect, useMemo } from 'react';
import { Users, Clock, Plus, Edit, Trash2, AlertTriangle, Settings, MoreHorizontal, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/components/ui/use-toast';
import { useConfirm } from '@/components/ui/confirm-provider';
import { useShifts } from '@/hooks/useShifts';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchDepartments } from '@/store/slices/organizationSlice';
import { plural } from '@/lib/utils';
import { formatShiftTime, shiftTimeInputValue } from '@/lib/dateUtils';
import AddShiftModal, { type ShiftForm } from '@/components/AddShiftModal';
import { shiftDepartmentId, shiftDepartmentName } from '@/lib/shift-department';
import { StatusBadge } from "@/components/StatusBadge";

export function ShiftsTab() {
  const confirm = useConfirm();
  const { toast } = useToast();
  const dispatch = useAppDispatch();

  const {
    departments = [],
  } = useAppSelector((state) => ({
    ...state.organization,
    departments: state.organization.departments ?? [],
  }));

  useEffect(() => {
    dispatch(fetchDepartments({ page: 1, limit: 50 }));
  }, [dispatch]);

  // Memoize query objects to prevent unnecessary re-renders
  const shiftsQuery = useMemo(() => ({ page: 1, limit: 100 }), []);

  // Shifts API integration
  const {
    shifts: apiShifts,
    isLoading: shiftsLoading,
    error: shiftsError,
    fetchShifts,
    createShift: createShiftApi,
    updateShift: updateShiftApi,
    deleteShift: deleteShiftApi,
  } = useShifts(shiftsQuery);

  const [showAddShiftModal, setShowAddShiftModal] = useState(false);
  const [editingShift, setEditingShift] = useState<ShiftForm | null>(null);

  const toShiftForm = (shift: (typeof apiShifts)[number]): ShiftForm => ({
    id: shift.id,
    department: shiftDepartmentName(shift, departments),
    shiftName: shift.name,
    startTime: shiftTimeInputValue(shift.start_time),
    endTime: shiftTimeInputValue(shift.end_time),
    workDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    description: '',
    isActive: shift.is_active || false,
    breakMinutes: shift.break_minutes,
    graceTime: shift.grace_time,
    effectiveFrom: shift.effective_from?.slice(0, 10),
    effectiveTo: shift.effective_to?.slice(0, 10),
  });

  const shiftPayload = (shiftData: Omit<ShiftForm, 'id'>) => {
    const today = new Date().toISOString().split('T')[0];
    return {
      name: shiftData.shiftName,
      department_id: shiftDepartmentId(shiftData.department, departments),
      start_time: `${today}T${shiftData.startTime}:00Z`,
      end_time: `${today}T${shiftData.endTime}:00Z`,
      is_active: shiftData.isActive,
      break_minutes: shiftData.breakMinutes,
      grace_time: shiftData.graceTime,
      effective_from: shiftData.effectiveFrom,
      effective_to: shiftData.effectiveTo,
    };
  };

  const updateShiftFromForm = async (shiftData: Omit<ShiftForm, 'id'>) => {
    if (!editingShift) return;
    const payload = shiftPayload(shiftData);
    await updateShiftApi(editingShift.id, {
      ...payload,
      break_minutes: payload.break_minutes ?? 0,
      grace_time: payload.grace_time ?? 0,
      effective_from: payload.effective_from || null,
      effective_to: payload.effective_to || null,
    });
    await fetchShifts();
  };

  const addShift = async (shiftData: Omit<ShiftForm, 'id'>) => {
    const payload = shiftPayload(shiftData);
    await createShiftApi({ ...payload, department_id: payload.department_id ?? undefined });
    await fetchShifts();
  };

  const handleDeleteShift = async (shiftId: number) => {
    if (!(await confirm({ title: 'Delete this shift?', description: 'This cannot be undone.', confirmLabel: 'Delete shift' }))) return;
    try {
      await deleteShiftApi(shiftId);
      toast({
        title: "Shift Deleted",
        description: "Shift has been removed.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete shift",
        variant: "destructive",
      });
    }
  };

  const orgWideShifts = apiShifts.filter(shift => shift.department_id == null);
  const shiftGroups = [
    ...(orgWideShifts.length > 0 ? [{ key: 'org', title: 'Organization-wide shifts', shifts: orgWideShifts }] : []),
    ...departments.map(dept => ({
      key: `dept-${dept.id}`,
      title: /department$/i.test(dept.name) ? dept.name : `${dept.name} Department`,
      shifts: apiShifts.filter(shift => shift.department_id === dept.id),
    })),
  ];

  return (
    <>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Department Shifts & Working Hours
              </CardTitle>
              <CardDescription>Configure different working hours for departments and shifts</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                  </div>
                  <Button onClick={() => { setEditingShift(null); setShowAddShiftModal(true); }}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Shift
                  </Button>
                </div>

                {shiftsError && (
                  <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      {shiftsError}
                    </AlertDescription>
                  </Alert>
                )}

                <div className="space-y-6">
                  {shiftGroups.map((group) => {
                    return (
                      <Card key={group.key}>
                        <CardHeader className="pb-3">
                          <CardTitle className="text-lg flex items-center gap-2">
                            <Users className="w-5 h-5" />
                            {group.title}
                            <Badge variant="outline" className="ml-auto">
                              {plural(group.shifts.length, 'shift')}
                            </Badge>
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          {shiftsLoading ? (
                            <div className="flex items-center justify-center py-8">
                              <Loader2 className="w-4 h-4 animate-spin" />
                            </div>
                          ) : group.shifts.length > 0 ? (
                            <div className="rounded-md border">
                              <Table>
                                <TableHeader>
                                  <TableRow>
                                    <TableHead>Shift Name</TableHead>
                                    <TableHead>Time</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                  </TableRow>
                                </TableHeader>
                                <TableBody>
                                  {group.shifts.map((shift) => {
                                    const startTime = formatShiftTime(shift.start_time);
                                    const endTime = formatShiftTime(shift.end_time);
                                    return (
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
                                          <Badge variant="outline">
                                            {startTime} - {endTime}
                                          </Badge>
                                        </TableCell>
                                        <TableCell>
                                          <StatusBadge status={shift.is_active ? "active" : "inactive"} />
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
                                              <DropdownMenuItem onClick={() => { setEditingShift(toShiftForm(shift)); setShowAddShiftModal(true); }}>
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
                                    );
                                  })}
                                </TableBody>
                              </Table>
                            </div>
                          ) : (
                            <Alert>
                              <AlertTriangle className="h-4 w-4" />
                              <AlertDescription>
                                No department-specific shifts.
                              </AlertDescription>
                            </Alert>
                          )}
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>

      {/* Add Shift Modal */}
      <AddShiftModal
        isOpen={showAddShiftModal}
        onClose={() => { setShowAddShiftModal(false); setEditingShift(null); }}
        onAddShift={editingShift ? updateShiftFromForm : addShift}
        existingShifts={apiShifts.map(toShiftForm)}
        editingShift={editingShift}
        departments={departments}
      />
    </>
  );
}
