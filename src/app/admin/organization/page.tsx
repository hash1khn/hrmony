"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { Building2, Users, Clock, Plus, Edit, Trash2, Save, AlertTriangle, Calculator, Calendar, CalendarDays, Settings, MoreHorizontal, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Alert, AlertDescription } from '@/components/ui/alert';

import { useToast } from '@/components/ui/use-toast';
import { useConfirm } from '@/components/ui/confirm-provider';
import { useShifts } from '@/hooks/useShifts';
import { Department, CreateDepartmentDto, UpdateDepartmentDto } from '@/types/department.types';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useSubmitLock } from '@/hooks/useSubmitLock';
import { fetchLeaveTypes, fetchLeavePolicies, deleteLeaveType as deleteLeaveTypeThunk, deleteLeavePolicy as deleteLeavePolicyThunk } from '@/store/slices/leaveSlice';
import {
  fetchDepartments,
  createDepartment as createDepartmentThunk,
  updateDepartment as updateDepartmentThunk,
  deleteDepartment as deleteDepartmentThunk,
  fetchPenalties,
  createPenalty as createPenaltyThunk,
  updatePenalty as updatePenaltyThunk,
  deletePenalty as deletePenaltyThunk,
  fetchOrgEvents,
  createOrgEvent as createOrgEventThunk,
  updateOrgEvent as updateOrgEventThunk,
  deleteOrgEvent as deleteOrgEventThunk,
  CreatePenaltyDto,
  UpdatePenaltyDto } from '@/store/slices/organizationSlice';
import { Holiday, OrgCalendarEvent } from '@/types/organization.types';
import {
  EMPTY_ORG_EVENT_FORM,
  OrgEventForm,
  orgEventEndDateError,
  orgEventFormFrom,
  toCreateOrgEventDto,
  toUpdateOrgEventDto } from '@/lib/orgEventForm';
import { plural, toErrorMessage } from '@/lib/utils';
import { formatDateOnlyRange, formatShiftTime, shiftTimeInputValue } from '@/lib/dateUtils';
import { HolidayFormDialog } from '@/components/holidays/HolidayFormDialog';
import { HolidayPager, holidayTotalPages, useHolidayPage } from '@/components/holidays/HolidayPager';
import { GlobalHolidayActions, GlobalHolidayBadges } from '@/components/holidays/GlobalHolidayActions';
import AddPolicyModal from '@/components/AddPolicyModal';
import AddLeaveTypeModal from '@/components/AddLeaveTypeModal';
import AddPenaltyModal from '@/components/AddPenaltyModal';
import { TaxSlabsCard } from '@/components/payroll/TaxSlabsCard';
import AddShiftModal, { type ShiftForm } from '@/components/AddShiftModal';
import { shiftDepartmentId, shiftDepartmentName } from '@/lib/shift-department';
import { CompanyProfileCard } from '@/components/organization/CompanyProfileCard';
import { HOLIDAY_FEATURES, useAnyFeature, useFeature } from '@/lib/features';
import { formatPKR } from '@/lib/format-pkr';
import { StatusBadge } from "@/components/StatusBadge";
import { ErrorState } from "@/components/ui/data-states";

const ORGANIZATION_SETUP_TAB_IDS = [
  'profile',
  'departments',
  'leave-types',
  'leave-policies',
  'penalties',
  'tax-slabs',
  'shifts',
  'holidays',
  'calendar',
] as const;

export default function OrganizationSetup() {
  const confirm = useConfirm();
  const { toast } = useToast();
  const dispatch = useAppDispatch();
  const [currentStep, setCurrentStep] = useState('profile');
  const shiftsOn = useFeature('shifts');
  const leaveOn = useFeature('leave');
  const payrollOn = useFeature('payroll');
  const holidaysOn = useAnyFeature(...HOLIDAY_FEATURES);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const tab = new URLSearchParams(window.location.search).get('tab');
    if (tab && (ORGANIZATION_SETUP_TAB_IDS as readonly string[]).includes(tab)) {
      setCurrentStep(tab);
    }
  }, []);
  
  // Organization from Redux store
  const {
    departments = [],
    penalties: apiPenalties,
    holidays: apiHolidays,
    holidaysLoading,
    holidaysTotal,
    holidaysError,
    orgEvents: apiOrgEvents,
    orgEventsLoading,
    orgEventsError,
    isLoading: departmentsLoading,
    error: departmentsError,
    penaltiesLoading,
    penaltiesError,
  } = useAppSelector((state) => ({
    ...state.organization,
    departments: state.organization.departments ?? [],
  }));

  useEffect(() => {
    dispatch(fetchDepartments({ page: 1, limit: 50 }));
    dispatch(fetchOrgEvents());
  }, [dispatch]);

  useEffect(() => {
    if (!payrollOn) return;
    dispatch(fetchPenalties(false));
  }, [dispatch, payrollOn]);

  const { page: holidayPage, setPage: setHolidayPage, removeHoliday } = useHolidayPage(holidaysOn);

  // Memoize query objects to prevent unnecessary re-renders
  const shiftsQuery = useMemo(() => ({ page: 1, limit: 100 }), []);

  // Leave Types from Redux store
  const {
    leaveTypes,
    leavePolicies: apiLeavePolicies,
    isLoading: leaveTypesLoading,
    error: leaveTypesError,
    leavePoliciesLoading,
    leavePoliciesError,
  } = useAppSelector((state) => state.leave);

  useEffect(() => {
    if (!leaveOn) return;
    dispatch(fetchLeaveTypes());
    dispatch(fetchLeavePolicies());
  }, [dispatch, leaveOn]);

  // Transform API data to frontend format
  const leavePolicies = apiLeavePolicies.map((policy) => ({
    id: policy.id,
    name: policy.leave_types?.name || 'Unknown',
    days: policy.leave_types?.annual_allowance || 0,
    carryOver: policy.max_carry_forward || 0,
    description: `${policy.leave_types?.name || 'Unknown'} policy`,
    sandwichEnabled: policy.sandwich_enabled,
    sandwichMinDays: policy.sandwich_min_days,
    sandwichMode: policy.sandwich_mode,
    excludeFromSandwich: policy.exclude_from_sandwich,
  }));

  // Shifts API integration
  const {
    shifts: apiShifts,
    isLoading: shiftsLoading,
    error: shiftsError,
    fetchShifts,
    createShift: createShiftApi,
    updateShift: updateShiftApi,
    deleteShift: deleteShiftApi,
  } = useShifts(shiftsQuery, shiftsOn);


  const submitLock = useSubmitLock();
  const [showAddLeaveTypeModal, setShowAddLeaveTypeModal] = useState(false);
  const [showAddPolicyModal, setShowAddPolicyModal] = useState(false);
  const [editingLeaveType, setEditingLeaveType] = useState<(typeof leaveTypes)[number] | null>(null);
  const [editingPolicy, setEditingPolicy] = useState<(typeof apiLeavePolicies)[number] | null>(null);
  const [showAddPenaltyModal, setShowAddPenaltyModal] = useState(false);
  const [showAddShiftModal, setShowAddShiftModal] = useState(false);
  const [editingShift, setEditingShift] = useState<ShiftForm | null>(null);

  // Edit Penalty state
  const [showEditPenaltyModal, setShowEditPenaltyModal] = useState(false);
  const [editingPenalty, setEditingPenalty] = useState<typeof apiPenalties[0] | null>(null);
  const [editPenaltyForm, setEditPenaltyForm] = useState<UpdatePenaltyDto>({
    name: '', description: '', amount: undefined, penalty_type: undefined, is_active: true
  });
  const [penaltySaving, setPenaltySaving] = useState(false);

  // Holiday state
  const [showHolidayModal, setShowHolidayModal] = useState(false);
  const [editingHoliday, setEditingHoliday] = useState<Holiday | null>(null);

  // Org event state
  const [showOrgEventModal, setShowOrgEventModal] = useState(false);
  const [editingOrgEvent, setEditingOrgEvent] = useState<OrgCalendarEvent | null>(null);
  const [orgEventSaving, setOrgEventSaving] = useState(false);
  const [orgEventForm, setOrgEventForm] = useState<OrgEventForm>(EMPTY_ORG_EVENT_FORM);
  const orgEventDateError = orgEventEndDateError(orgEventForm);

  // Department modal states
  const [showAddDepartment, setShowAddDepartment] = useState(false);
  const [showEditDepartment, setShowEditDepartment] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState<Department | null>(null);
  const [departmentForm, setDepartmentForm] = useState({ name: '', description: '' });


  const handleAddDepartment = async () => {
    if (departmentForm.name.trim()) {
      try {
        const departmentData: CreateDepartmentDto = {
          name: departmentForm.name,
          description: departmentForm.description || undefined,
        };
        
        const result = await dispatch(createDepartmentThunk(departmentData));
        if (createDepartmentThunk.rejected.match(result)) {
          throw new Error(result.payload as string);
        }
        setDepartmentForm({ name: '', description: '' });
        setShowAddDepartment(false);
        toast({
          title: "Department Added",
          description: `${departmentForm.name} department has been created.`,
        });
      } catch (error) {
        toast({
          title: "Error",
          description: error instanceof Error ? error.message : "Failed to create department",
          variant: "destructive",
        });
      }
    } else {
      toast({
        title: "Error",
        description: "Please enter a department name.",
        variant: "destructive",
      });
    }
  };

  const handleEditDepartment = (department: Department) => {
    setEditingDepartment(department);
    setDepartmentForm({
      name: department.name,
      description: department.description || ''
    });
    setShowEditDepartment(true);
  };

  const handleUpdateDepartment = async () => {
    if (departmentForm.name.trim() && editingDepartment) {
      try {
        const updateData: UpdateDepartmentDto = {
          name: departmentForm.name,
          description: departmentForm.description || undefined,
        };
        
        const result = await dispatch(updateDepartmentThunk({ id: editingDepartment.id, data: updateData }));
        if (updateDepartmentThunk.rejected.match(result)) {
          throw new Error(result.payload as string);
        }
        setShowEditDepartment(false);
        setEditingDepartment(null);
        setDepartmentForm({ name: '', description: '' });
        toast({
          title: "Department Updated",
          description: `${departmentForm.name} department has been updated.`,
        });
      } catch (error) {
        toast({
          title: "Error",
          description: error instanceof Error ? error.message : "Failed to update department",
          variant: "destructive",
        });
      }
    } else {
      toast({
        title: "Error",
        description: "Please enter a department name.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteDepartment = async (departmentId: number) => {
    const department = departments.find(dept => dept.id === departmentId);
    if (department) {
      if (!(await confirm({ title: `Delete the ${department.name} department?`, description: 'This cannot be undone.', confirmLabel: 'Delete department' }))) return;
      try {
        const result = await dispatch(deleteDepartmentThunk(departmentId));
        if (deleteDepartmentThunk.rejected.match(result)) {
          throw new Error(result.payload as string);
        }
        toast({
          title: "Department Deleted",
          description: `${department.name} department has been removed.`,
        });
      } catch (error) {
        toast({
          title: "Error",
          description: error instanceof Error ? error.message : "Failed to delete department",
          variant: "destructive",
        });
      }
    }
  };

  const addLeavePolicy = async (policyData: {
    name: string;
    days: number;
    carryOver: number;
    description: string;
    sandwichEnabled?: boolean;
    sandwichMinDays?: number;
    sandwichMode?: 'company_default' | 'always' | 'never';
    excludeFromSandwich?: boolean;
  }) => {
    // This will be handled by the modal's handleSubmit
    // Just refresh the list
    await dispatch(fetchLeavePolicies());
  };

  const handleDeletePolicy = async (policyId: number) => {
    if (!(await confirm({ title: 'Delete this leave policy?', description: 'This cannot be undone.', confirmLabel: 'Delete policy' }))) return;
    try {
      const result = await dispatch(deleteLeavePolicyThunk(policyId));
      if (deleteLeavePolicyThunk.rejected.match(result)) {
        throw new Error(result.payload as string);
      }
      toast({
        title: "Policy Deleted",
        description: "Leave policy has been removed.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete policy",
        variant: "destructive",
      });
    }
  };

  const handleDeleteLeaveType = async (leaveTypeId: number) => {
    const leaveType = leaveTypes.find(lt => lt.id === leaveTypeId);
    if (leaveType) {
      if (!(await confirm({ title: `Delete the ${leaveType.name} leave type?`, description: 'This cannot be undone.', confirmLabel: 'Delete leave type' }))) return;
      try {
        const result = await dispatch(deleteLeaveTypeThunk(leaveTypeId));
        if (deleteLeaveTypeThunk.rejected.match(result)) {
          throw new Error(result.payload as string);
        }
        toast({
          title: "Leave Type Deleted",
          description: `${leaveType.name} has been removed.`,
        });
      } catch (error) {
        toast({
          title: "Error",
          description: error instanceof Error ? error.message : "Failed to delete leave type",
          variant: "destructive",
        });
      }
    }
  };


  const addPenalty = async (penaltyData: CreatePenaltyDto) => {
    try {
      const result = await dispatch(createPenaltyThunk(penaltyData));
      if (createPenaltyThunk.rejected.match(result)) {
        throw new Error(result.payload as string);
      }
      toast({
        title: "Penalty Added",
        description: `${penaltyData.name} has been created.`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create penalty",
        variant: "destructive",
      });
      throw error;
    }
  };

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

  const handleEditPenalty = (penalty: typeof apiPenalties[0]) => {
    setEditingPenalty(penalty);
    setEditPenaltyForm({
      name: penalty.name,
      description: penalty.description || '',
      amount: penalty.amount ? Number(penalty.amount) : undefined,
      penalty_type: penalty.penalty_type,
      is_active: penalty.is_active,
    });
    setShowEditPenaltyModal(true);
  };

  const handleUpdatePenalty = async () => {
    if (!editingPenalty) return;
    setPenaltySaving(true);
    try {
      const result = await dispatch(updatePenaltyThunk({ id: editingPenalty.id, data: editPenaltyForm }));
      if (updatePenaltyThunk.rejected.match(result)) {
        throw new Error(result.payload as string);
      }
      setShowEditPenaltyModal(false);
      setEditingPenalty(null);
      toast({ title: 'Penalty Updated', description: `${editPenaltyForm.name} has been updated.` });
    } catch (error) {
      toast({ title: 'Error', description: error instanceof Error ? error.message : 'Failed to update penalty', variant: 'destructive' });
    } finally {
      setPenaltySaving(false);
    }
  };

  const handleOpenHolidayModal = (holiday?: Holiday) => {
    setEditingHoliday(holiday ?? null);
    setShowHolidayModal(true);
  };

  const handleDeleteHoliday = async (holidayId: number) => {
    if (!(await confirm({ title: 'Delete this holiday?', description: 'This cannot be undone.', confirmLabel: 'Delete holiday' }))) return;
    try {
      await removeHoliday(holidayId);
      toast({ title: 'Holiday Deleted', description: 'Holiday has been removed.' });
    } catch (error) {
      toast({ title: 'Error', description: error instanceof Error ? error.message : 'Failed to delete holiday', variant: 'destructive' });
    }
  };

  const handleOpenOrgEventModal = (event?: OrgCalendarEvent) => {
    if (event) {
      setEditingOrgEvent(event);
      setOrgEventForm(orgEventFormFrom(event));
    } else {
      setEditingOrgEvent(null);
      setOrgEventForm(EMPTY_ORG_EVENT_FORM);
    }
    setShowOrgEventModal(true);
  };

  const handleSaveOrgEvent = async () => {
    if (!orgEventForm.title.trim() || !orgEventForm.start_date) {
      toast({ title: 'Error', description: 'Title and start date are required.', variant: 'destructive' });
      return;
    }
    if (orgEventDateError) return;
    setOrgEventSaving(true);
    try {
      if (editingOrgEvent) {
        await dispatch(
          updateOrgEventThunk({ id: editingOrgEvent.id, data: toUpdateOrgEventDto(orgEventForm, editingOrgEvent) }),
        ).unwrap();
        toast({ title: 'Event Updated', description: `${orgEventForm.title} has been updated.` });
      } else {
        await dispatch(createOrgEventThunk(toCreateOrgEventDto(orgEventForm))).unwrap();
        toast({ title: 'Event Created', description: `${orgEventForm.title} has been created.` });
      }
      setShowOrgEventModal(false);
    } catch (error) {
      toast({ title: 'Error', description: toErrorMessage(error, 'Failed to save event'), variant: 'destructive' });
    } finally {
      setOrgEventSaving(false);
    }
  };

  const handleDeleteOrgEvent = async (id: number) => {
    if (!(await confirm({ title: 'Delete this event?', description: 'It is removed from the calendar for everyone. This cannot be undone.', confirmLabel: 'Delete event' }))) return;
    try {
      const result = await dispatch(deleteOrgEventThunk(id));
      if (deleteOrgEventThunk.rejected.match(result)) throw new Error(result.payload as string);
      toast({ title: 'Event Deleted', description: 'Calendar event has been removed.' });
    } catch (error) {
      toast({ title: 'Error', description: error instanceof Error ? error.message : 'Failed to delete event', variant: 'destructive' });
    }
  };

  const handleDeletePenalty = async (penaltyId: number) => {
    if (!(await confirm({ title: 'Delete this penalty?', description: 'This cannot be undone.', confirmLabel: 'Delete penalty' }))) return;
    try {
      const result = await dispatch(deletePenaltyThunk(penaltyId));
      if (deletePenaltyThunk.rejected.match(result)) {
        throw new Error(result.payload as string);
      }
      toast({
        title: "Penalty Deleted",
        description: "Penalty has been removed.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete penalty",
        variant: "destructive",
      });
    }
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

  const steps = [
    { id: 'profile', label: 'Company Profile', icon: Building2 },
    { id: 'departments', label: 'Departments', icon: Users },
    ...(leaveOn
      ? [
          { id: 'leave-types', label: 'Leave Types', icon: Clock },
          { id: 'leave-policies', label: 'Leave Policies', icon: Clock },
        ]
      : []),
    ...(payrollOn
      ? [
          { id: 'penalties', label: 'Penalties', icon: AlertTriangle },
          { id: 'tax-slabs', label: 'Tax Slabs', icon: Calculator },
        ]
      : []),
    ...(shiftsOn ? [{ id: 'shifts', label: 'Shifts', icon: Settings }] : []),
    ...(holidaysOn ? [{ id: 'holidays', label: 'Holidays', icon: CalendarDays }] : []),
    { id: 'calendar', label: 'Calendar Events', icon: Calendar },
  ];
  const activeStep = steps.some(step => step.id === currentStep) ? currentStep : steps[0].id;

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
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Organization setup</h1>
          <p className="text-foreground/70 mt-2">Configure your company profile, departments, and policies</p>
        </div>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-8">
        <nav
          aria-label="Organization settings"
          className="flex gap-1 overflow-x-auto rounded-xl border bg-card p-2 lg:w-60 lg:shrink-0 lg:flex-col lg:overflow-visible"
        >
          {steps.map(({ id, label, icon: Icon }) => {
            const current = id === activeStep;
            return (
              <button
                key={id}
                type="button"
                aria-current={current ? 'page' : undefined}
                onClick={() => setCurrentStep(id)}
                className={`flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  current ? 'bg-primary/10 font-semibold text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {label}
              </button>
            );
          })}
        </nav>

        {/* Content Area */}
        <div className="min-w-0 flex-1">
          <Tabs value={activeStep} onValueChange={setCurrentStep} className="space-y-6">

        {/* Company Profile Tab */}
        <TabsContent value="profile" forceMount hidden={activeStep !== 'profile'} className="space-y-6">
          <CompanyProfileCard />
        </TabsContent>

        {/* Departments Tab */}
        <TabsContent value="departments" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Departments
              </CardTitle>
              <CardDescription>Manage company departments and their managers</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="flex justify-end">
                  <Button onClick={() => setShowAddDepartment(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Department
                  </Button>
                </div>
                
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Department</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Employees</TableHead>
                        <TableHead>Jobs</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {departmentsLoading ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-8">
                            <div className="flex items-center justify-center gap-2">
                              <Loader2 className="w-4 h-4 animate-spin" />
                              Loading departments...
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : departmentsError ? (
                        <TableRow>
                          <TableCell colSpan={5}>
                            <ErrorState title="Could not load departments." onRetry={() => dispatch(fetchDepartments({ page: 1, limit: 50 }))} />
                          </TableCell>
                        </TableRow>
                      ) : (departments || []).length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-8">
                            <div className="flex flex-col items-center gap-2">
                              <Users className="w-8 h-8 text-muted-foreground" />
                              <p className="text-muted-foreground">No departments found</p>
                              <p className="text-sm text-muted-foreground">Create your first department to get started</p>
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : (
                        (departments || []).map((dept) => (
                          <TableRow key={dept.id}>
                            <TableCell className="font-medium">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
                                  <Users className="w-4 h-4 text-primary" />
                                </div>
                                <div>
                                  <div className="font-medium">{dept.name}</div>
                                  <div className="text-sm text-muted-foreground">
                                    Created {new Date(dept.created_at).toLocaleDateString()}
                                  </div>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="max-w-xs truncate">
                                {dept.description || 'No description'}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="secondary">
                                {plural(dept._count?.employees || 0, 'employee')}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">
                                {plural(dept._count?.jobs || 0, 'job')}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button aria-label={`Actions for ${dept.name}`} variant="ghost" className="h-8 w-8 p-0">
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem onClick={() => handleEditDepartment(dept)}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Edit Department
                                  </DropdownMenuItem>
                                  <DropdownMenuItem 
                                    onClick={() => handleDeleteDepartment(dept.id)}
                                    className="text-red-600"
                                  >
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Delete Department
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

        {/* Leave Types Tab */}
        {leaveOn && (
        <TabsContent value="leave-types" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Leave Types
              </CardTitle>
              <CardDescription>Manage leave types that can be used for leave requests and policies</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="flex justify-end">
                  <Button onClick={() => { setEditingLeaveType(null); setShowAddLeaveTypeModal(true); }}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Leave Type
                  </Button>
                </div>
                
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Leave Type Name</TableHead>
                        <TableHead>Annual Allowance</TableHead>
                        <TableHead>Pay</TableHead>
                        <TableHead>Requires Approval</TableHead>
                        <TableHead>Carry Forward</TableHead>
                        <TableHead>Max Consecutive Days</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {leaveTypesLoading ? (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center py-8">
                            <div className="flex items-center justify-center gap-2">
                              <Loader2 className="w-4 h-4 animate-spin" />
                              Loading leave types...
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : leaveTypesError ? (
                        <TableRow>
                          <TableCell colSpan={7}>
                            <ErrorState title="Could not load leave types." onRetry={() => dispatch(fetchLeaveTypes())} />
                          </TableCell>
                        </TableRow>
                      ) : leaveTypes.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center py-8">
                            <div className="flex flex-col items-center gap-2">
                              <Clock className="w-8 h-8 text-muted-foreground" />
                              <p className="text-muted-foreground">No leave types found</p>
                              <p className="text-sm text-muted-foreground">Create your first leave type to get started</p>
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : (
                        leaveTypes.map((leaveType) => (
                          <TableRow key={leaveType.id}>
                            <TableCell className="font-medium">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                  <Clock className="w-4 h-4 text-blue-600" />
                                </div>
                                {leaveType.name}
                              </div>
                            </TableCell>
                            <TableCell>
                              {leaveType.annual_allowance ? (
                                <Badge variant="outline">{leaveType.annual_allowance} days</Badge>
                              ) : (
                                <span className="text-muted-foreground text-sm">-</span>
                              )}
                            </TableCell>
                            <TableCell>
                              <Badge variant={leaveType.is_paid === false ? 'destructive' : 'outline'}>
                                {leaveType.is_paid === false ? 'Unpaid' : 'Paid'}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant={leaveType.requires_approval ? 'default' : 'secondary'}>
                                {leaveType.requires_approval ? 'Yes' : 'No'}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant={leaveType.carry_forward ? 'default' : 'secondary'}>
                                {leaveType.carry_forward ? 'Yes' : 'No'}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {leaveType.max_consecutive_days ? (
                                <Badge variant="outline">{leaveType.max_consecutive_days} days</Badge>
                              ) : (
                                <span className="text-muted-foreground text-sm">-</span>
                              )}
                            </TableCell>
                            <TableCell className="text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button aria-label={`Actions for ${leaveType.name}`} variant="ghost" className="h-8 w-8 p-0">
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem onClick={() => { setEditingLeaveType(leaveType); setShowAddLeaveTypeModal(true); }}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Edit Leave Type
                                  </DropdownMenuItem>
                                  <DropdownMenuItem 
                                    onClick={() => handleDeleteLeaveType(leaveType.id)}
                                    className="text-red-600"
                                  >
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Delete Leave Type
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
        )}

        {/* Leave Policies Tab */}
        {leaveOn && (
        <TabsContent value="leave-policies" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Leave Policies
              </CardTitle>
              <CardDescription>Configure leave types and allowances</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                  </div>
                  <Button onClick={() => { setEditingPolicy(null); setShowAddPolicyModal(true); }}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Policy
                  </Button>
                </div>
                
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Policy Name</TableHead>
                        <TableHead>Days</TableHead>
                        <TableHead>Carry Over</TableHead>
                        <TableHead>Sandwich Policy</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {leavePoliciesLoading ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8">
                            <div className="flex items-center justify-center gap-2">
                              <Loader2 className="w-4 h-4 animate-spin" />
                              Loading leave policies...
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : leavePoliciesError ? (
                        <TableRow>
                          <TableCell colSpan={6}>
                            <ErrorState title="Could not load leave policies." onRetry={() => dispatch(fetchLeavePolicies())} />
                          </TableCell>
                        </TableRow>
                      ) : leavePolicies.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8">
                            <div className="flex flex-col items-center gap-2">
                              <Clock className="w-8 h-8 text-muted-foreground" />
                              <p className="text-muted-foreground">No leave policies found</p>
                              <p className="text-sm text-muted-foreground">Create your first leave policy to get started</p>
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : (
                        leavePolicies.map((policy) => (
                          <TableRow key={policy.id}>
                            <TableCell className="font-medium">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                  <Clock className="w-4 h-4 text-blue-600" />
                                </div>
                                {policy.name}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">{policy.days} days</Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant="secondary">{policy.carryOver} days</Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-col gap-1">
                                {policy.excludeFromSandwich ? (
                                  <Badge variant="secondary" className="w-fit">Excluded</Badge>
                                ) : policy.sandwichEnabled ? (
                                  <>
                                    <Badge variant="default" className="w-fit">Enabled</Badge>
                                    {policy.sandwichMinDays && (
                                      <span className="text-xs text-muted-foreground">
                                        Min: {policy.sandwichMinDays} days
                                      </span>
                                    )}
                                    {policy.sandwichMode && (
                                      <span className="text-xs text-muted-foreground capitalize">
                                        Mode: {policy.sandwichMode.replace('_', ' ')}
                                      </span>
                                    )}
                                  </>
                                ) : (
                                  <Badge variant="outline" className="w-fit">Disabled</Badge>
                                )}
                              </div>
                            </TableCell>
                            <TableCell className="max-w-xs truncate">{policy.description}</TableCell>
                            <TableCell className="text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button aria-label={`Actions for ${policy.name}`} variant="ghost" className="h-8 w-8 p-0">
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem onClick={() => { setEditingPolicy(apiLeavePolicies.find((p) => p.id === policy.id) ?? null); setShowAddPolicyModal(true); }}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Edit Policy
                                  </DropdownMenuItem>
                                  <DropdownMenuItem 
                                    onClick={() => handleDeletePolicy(policy.id)}
                                    className="text-red-600"
                                  >
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Delete Policy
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
        )}

        {/* Penalties Tab */}
        {payrollOn && (
        <TabsContent value="penalties" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                Penalties & Disciplinary Actions
              </CardTitle>
              <CardDescription>Configure penalty policies for disciplinary actions and compliance management</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="flex justify-end">
                  <Button onClick={() => setShowAddPenaltyModal(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Penalty
                  </Button>
                </div>
                
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Penalty Name</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {penaltiesLoading ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8">
                            <div className="flex items-center justify-center gap-2">
                              <Loader2 className="w-4 h-4 animate-spin" />
                              Loading penalties...
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : penaltiesError ? (
                        <TableRow>
                          <TableCell colSpan={6}>
                            <ErrorState title="Could not load penalties." onRetry={() => dispatch(fetchPenalties(false))} />
                          </TableCell>
                        </TableRow>
                      ) : apiPenalties.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8">
                            <div className="flex flex-col items-center gap-2">
                              <AlertTriangle className="w-8 h-8 text-muted-foreground" />
                              <p className="text-muted-foreground">No penalties found</p>
                              <p className="text-sm text-muted-foreground">Create your first penalty to get started</p>
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : (
                        apiPenalties.map((penalty) => (
                          <TableRow key={penalty.id}>
                            <TableCell className="font-medium">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                                  <AlertTriangle className="w-4 h-4 text-red-600" />
                                </div>
                                {penalty.name}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">
                                {penalty.penalty_type || 'N/A'}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {penalty.amount ? (
                                <Badge variant="destructive">{formatPKR(penalty.amount)}</Badge>
                              ) : (
                                <span className="text-muted-foreground text-sm">-</span>
                              )}
                            </TableCell>
                            <TableCell>
                              <StatusBadge status={penalty.is_active ? "active" : "inactive"} />
                            </TableCell>
                            <TableCell className="max-w-xs truncate">{penalty.description || '-'}</TableCell>
                            <TableCell className="text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button aria-label={`Actions for ${penalty.name}`} variant="ghost" className="h-8 w-8 p-0">
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem onClick={() => handleEditPenalty(penalty)}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Edit Penalty
                                  </DropdownMenuItem>
                                  <DropdownMenuItem 
                                    onClick={() => handleDeletePenalty(penalty.id)}
                                    className="text-red-600"
                                  >
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Delete Penalty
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
        )}

        {/* Tax Slabs Tab */}
        {payrollOn && (
        <TabsContent value="tax-slabs" className="space-y-6">
          <TaxSlabsCard />
        </TabsContent>
        )}


        {/* Department Shifts Tab */}
        {shiftsOn && <TabsContent value="shifts" className="space-y-6">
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
                                            <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                                              <Clock className="w-4 h-4 text-green-600" />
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
        </TabsContent>}

        {/* Holidays Tab */}
        {holidaysOn && (
        <TabsContent value="holidays" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarDays className="w-5 h-5" />
                Public Holidays
              </CardTitle>
              <CardDescription>Manage company holidays that apply to all employees</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="flex justify-end">
                  <Button onClick={() => handleOpenHolidayModal()}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Holiday
                  </Button>
                </div>

                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Holiday Name</TableHead>
                        <TableHead>Dates</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Recurring</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {holidaysLoading ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-8">
                            <div className="flex items-center justify-center gap-2">
                              <Loader2 className="w-4 h-4 animate-spin" />
                              Loading holidays...
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : holidaysError ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">Could not load holidays</TableCell>
                        </TableRow>
                      ) : apiHolidays.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-8">
                            <div className="flex flex-col items-center gap-2">
                              <CalendarDays className="w-8 h-8 text-muted-foreground" />
                              <p className="text-muted-foreground">No holidays found</p>
                              <p className="text-sm text-muted-foreground">Add your first public holiday</p>
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : (
                        apiHolidays.map((holiday) => (
                          <TableRow key={holiday.id}>
                            <TableCell className="font-medium">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-amber-100 rounded-full flex items-center justify-center">
                                  <CalendarDays className="w-4 h-4 text-amber-600" />
                                </div>
                                <span>
                                  {holiday.name}
                                  {holiday.organization_id === null && <GlobalHolidayBadges holiday={holiday} />}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">
                                {formatDateOnlyRange(holiday.date, holiday.end_date)}
                              </Badge>
                            </TableCell>
                            <TableCell className="max-w-xs truncate">{holiday.description || '-'}</TableCell>
                            <TableCell>
                              <Badge variant={holiday.is_recurring ? 'default' : 'secondary'}>
                                {holiday.is_recurring ? 'Yes' : 'No'}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              {holiday.organization_id === null ? (
                                <GlobalHolidayActions holiday={holiday} />
                              ) : (
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button aria-label={`Actions for ${holiday.name}`} variant="ghost" className="h-8 w-8 p-0">
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem onClick={() => handleOpenHolidayModal(holiday)}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Edit Holiday
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    onClick={() => handleDeleteHoliday(holiday.id)}
                                    className="text-red-600"
                                  >
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Delete Holiday
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                              )}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
                {!holidaysLoading && apiHolidays.length > 0 && (
                  <HolidayPager page={holidayPage} totalPages={holidayTotalPages(holidaysTotal)} onPageChange={setHolidayPage} />
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        )}

        {/* Calendar Events Tab */}
        <TabsContent value="calendar" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Calendar Events
              </CardTitle>
              <CardDescription>Manage org-wide events that appear on the HR Calendar (company picnics, all-hands meetings, etc.)</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="flex justify-end">
                  <Button onClick={() => handleOpenOrgEventModal()}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Event
                  </Button>
                </div>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Title</TableHead>
                        <TableHead>Start Date</TableHead>
                        <TableHead>End Date</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {orgEventsLoading ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-8">
                            <div className="flex items-center justify-center gap-2">
                              <Loader2 className="w-4 h-4 animate-spin" />
                              Loading events...
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : orgEventsError ? (
                        <TableRow>
                          <TableCell colSpan={5}>
                            <ErrorState title="Could not load events." onRetry={() => dispatch(fetchOrgEvents())} />
                          </TableCell>
                        </TableRow>
                      ) : apiOrgEvents.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-8">
                            <div className="flex flex-col items-center gap-2">
                              <Calendar className="w-8 h-8 text-muted-foreground" />
                              <p className="text-muted-foreground">No calendar events</p>
                              <p className="text-sm text-muted-foreground">Add your first organization-wide event</p>
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : (
                        apiOrgEvents.map((event) => (
                          <TableRow key={event.id}>
                            <TableCell className="font-medium">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                                  <Calendar className="w-4 h-4 text-purple-600" />
                                </div>
                                {event.title}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">
                                {new Date(event.start_date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {event.end_date ? (
                                <Badge variant="outline">
                                  {new Date(event.end_date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                                </Badge>
                              ) : '-'}
                            </TableCell>
                            <TableCell className="max-w-xs truncate">{event.description || '-'}</TableCell>
                            <TableCell className="text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button aria-label={`Actions for ${event.title}`} variant="ghost" className="h-8 w-8 p-0">
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem onClick={() => handleOpenOrgEventModal(event)}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Edit Event
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleDeleteOrgEvent(event.id)} className="text-red-600">
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Delete Event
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

          </Tabs>
        </div>
      </div>

      {/* Add Department Modal */}
      <Dialog open={showAddDepartment} onOpenChange={setShowAddDepartment}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5 text-primary" />
              Add New Department
            </DialogTitle>
            <DialogDescription>
              Create a new department with name and description
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="dept-name">Department Name</Label>
              <Input
                id="dept-name"
                placeholder="Enter department name"
                value={departmentForm.name}
                onChange={(e) => setDepartmentForm({...departmentForm, name: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dept-description">Description (Optional)</Label>
              <Input
                id="dept-description"
                placeholder="Enter department description"
                value={departmentForm.description}
                onChange={(e) => setDepartmentForm({...departmentForm, description: e.target.value})}
              />
            </div>
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                Once created, the department will be available for employee assignments and organizational structure.
              </AlertDescription>
            </Alert>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDepartment(false)}>
              Cancel
            </Button>
            <Button onClick={() => submitLock.run(handleAddDepartment)} disabled={submitLock.pending}>
              {submitLock.pending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Plus className="w-4 h-4 mr-2" />
              )}
              Add Department
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Department Modal */}
      <Dialog open={showEditDepartment} onOpenChange={setShowEditDepartment}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit className="w-5 h-5 text-primary" />
              Edit Department
            </DialogTitle>
            <DialogDescription>
              Update department information and details
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-dept-name">Department Name</Label>
              <Input
                id="edit-dept-name"
                placeholder="Enter department name"
                value={departmentForm.name}
                onChange={(e) => setDepartmentForm({...departmentForm, name: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-dept-description">Description (Optional)</Label>
              <Input
                id="edit-dept-description"
                placeholder="Enter department description"
                value={departmentForm.description}
                onChange={(e) => setDepartmentForm({...departmentForm, description: e.target.value})}
              />
            </div>
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                Changes will be applied immediately and affect all employees in this department.
              </AlertDescription>
            </Alert>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDepartment(false)}>
              Cancel
            </Button>
            <Button onClick={() => submitLock.run(handleUpdateDepartment)} disabled={submitLock.pending}>
              {submitLock.pending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              Update Department
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Leave Type Modal */}
      <AddLeaveTypeModal
        isOpen={showAddLeaveTypeModal}
        onClose={() => { setShowAddLeaveTypeModal(false); setEditingLeaveType(null); }}
        onAddLeaveType={() => dispatch(fetchLeaveTypes())}
        existingLeaveTypes={leaveTypes}
        editingLeaveType={editingLeaveType}
      />

      {/* Add Policy Modal */}
      <AddPolicyModal
        isOpen={showAddPolicyModal}
        onClose={() => { setShowAddPolicyModal(false); setEditingPolicy(null); }}
        onAddPolicy={addLeavePolicy}
        existingPolicies={leavePolicies}
        editingPolicy={editingPolicy}
      />

      {/* Add Penalty Modal */}
      <AddPenaltyModal
        isOpen={showAddPenaltyModal}
        onClose={() => setShowAddPenaltyModal(false)}
        onAddPenalty={addPenalty}
        existingPenalties={apiPenalties}
      />


      {/* Edit Penalty Modal */}
      <Dialog open={showEditPenaltyModal} onOpenChange={setShowEditPenaltyModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit className="w-5 h-5 text-primary" />
              Edit Penalty
            </DialogTitle>
            <DialogDescription>Update penalty details</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="organization-penalty-name">Penalty Name</Label>
              <Input id="organization-penalty-name"
                value={editPenaltyForm.name || ''}
                onChange={(e) => setEditPenaltyForm({ ...editPenaltyForm, name: e.target.value })}
                placeholder="Enter penalty name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="organization-type">Type</Label>
              <Select
                value={editPenaltyForm.penalty_type || ''}
                onValueChange={(v) => setEditPenaltyForm({ ...editPenaltyForm, penalty_type: v as UpdatePenaltyDto['penalty_type'] })}
              >
                <SelectTrigger id="organization-type">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="deduction">Deduction</SelectItem>
                  <SelectItem value="warning">Warning</SelectItem>
                  <SelectItem value="suspension">Suspension</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="organization-amount">Amount</Label>
              <Input id="organization-amount"
                type="number"
                value={editPenaltyForm.amount ?? ''}
                onChange={(e) => setEditPenaltyForm({ ...editPenaltyForm, amount: e.target.value ? Number(e.target.value) : undefined })}
                placeholder="0.00"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="organization-description">Description</Label>
              <Input id="organization-description"
                value={editPenaltyForm.description || ''}
                onChange={(e) => setEditPenaltyForm({ ...editPenaltyForm, description: e.target.value })}
                placeholder="Optional description"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="penalty-active"
                checked={editPenaltyForm.is_active ?? true}
                onChange={(e) => setEditPenaltyForm({ ...editPenaltyForm, is_active: e.target.checked })}
              />
              <Label htmlFor="penalty-active">Active</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditPenaltyModal(false)}>Cancel</Button>
            <Button onClick={handleUpdatePenalty} disabled={penaltySaving}>
              {penaltySaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              Update Penalty
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <HolidayFormDialog open={showHolidayModal} holiday={editingHoliday} onOpenChange={setShowHolidayModal} page={holidayPage} />

      {/* Add / Edit Org Event Modal */}
      <Dialog open={showOrgEventModal} onOpenChange={(v) => !v && setShowOrgEventModal(false)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingOrgEvent ? 'Edit Calendar Event' : 'Add Calendar Event'}</DialogTitle>
            <DialogDescription>Org-wide events visible to all employees on the HR Calendar.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="organization-title">Title *</Label>
              <Input id="organization-title" placeholder="e.g. Company Picnic 2025" value={orgEventForm.title} onChange={(e) => setOrgEventForm({ ...orgEventForm, title: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="organization-description-2">Description</Label>
              <Input id="organization-description-2" placeholder="Optional description" value={orgEventForm.description} onChange={(e) => setOrgEventForm({ ...orgEventForm, description: e.target.value })} />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="organization-start-date">Start Date *</Label>
                <Input id="organization-start-date" type="date" value={orgEventForm.start_date} onChange={(e) => setOrgEventForm({ ...orgEventForm, start_date: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="org-event-end-date">End Date</Label>
                <Input
                  id="org-event-end-date"
                  type="date"
                  min={orgEventForm.start_date || undefined}
                  value={orgEventForm.end_date}
                  onChange={(e) => setOrgEventForm({ ...orgEventForm, end_date: e.target.value })}
                  aria-invalid={!!orgEventDateError}
                  aria-describedby={orgEventDateError ? 'org-event-end-date-error' : undefined}
                />
              </div>
            </div>
            {orgEventDateError && (
              <p id="org-event-end-date-error" role="alert" className="text-sm text-red-500">{orgEventDateError}</p>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowOrgEventModal(false)}>Cancel</Button>
            <Button onClick={handleSaveOrgEvent} disabled={orgEventSaving || !!orgEventDateError}>
              {orgEventSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              {editingOrgEvent ? 'Update Event' : 'Add Event'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Shift Modal */}
      <AddShiftModal
        isOpen={showAddShiftModal}
        onClose={() => { setShowAddShiftModal(false); setEditingShift(null); }}
        onAddShift={editingShift ? updateShiftFromForm : addShift}
        existingShifts={apiShifts.map(toShiftForm)}
        editingShift={editingShift}
        departments={departments}
      />
    </div>
  );
}