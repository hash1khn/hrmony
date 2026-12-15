"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { Building2, Users, Clock, Plus, Edit, Trash2, Save, Upload, AlertTriangle, Calculator, Calendar, CalendarDays, Settings, Search, Filter, MoreHorizontal, Loader2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/components/ui/use-toast';
import { useShifts } from '@/hooks/useShifts';
import { apiClient } from '@/lib/api';
import { Department, CreateDepartmentDto, UpdateDepartmentDto } from '@/types/department.types';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchLeaveTypes, fetchLeavePolicies, deleteLeaveType as deleteLeaveTypeThunk, deleteLeavePolicy as deleteLeavePolicyThunk } from '@/store/slices/leaveSlice';
import {
  fetchOrganization,
  updateOrganization as updateOrganizationThunk,
  fetchDepartments,
  createDepartment as createDepartmentThunk,
  updateDepartment as updateDepartmentThunk,
  deleteDepartment as deleteDepartmentThunk,
  fetchPenalties,
  createPenalty as createPenaltyThunk,
  updatePenalty as updatePenaltyThunk,
  deletePenalty as deletePenaltyThunk,
  fetchTaxSlabs,
  createTaxSlab as createTaxSlabThunk,
  deleteTaxSlab as deleteTaxSlabThunk,
  fetchHolidays,
  deleteHoliday as deleteHolidayThunk,
  fetchOrgEvents,
  createOrgEvent as createOrgEventThunk,
  updateOrgEvent as updateOrgEventThunk,
  deleteOrgEvent as deleteOrgEventThunk,
  CreatePenaltyDto,
  UpdatePenaltyDto,
} from '@/store/slices/organizationSlice';
import { Holiday, OrgCalendarEvent } from '@/types/organization.types';
import { formatDateOnly } from '@/lib/dateUtils';
import { HolidayFormDialog, HOLIDAY_LIST_QUERY } from '@/components/holidays/HolidayFormDialog';
import AddPolicyModal from '@/components/AddPolicyModal';
import AddLeaveTypeModal from '@/components/AddLeaveTypeModal';
import AddPenaltyModal from '@/components/AddPenaltyModal';
import AddTaxSlabModal from '@/components/AddTaxSlabModal';
import AddShiftModal from '@/components/AddShiftModal';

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
  const { toast } = useToast();
  const dispatch = useAppDispatch();
  const [currentStep, setCurrentStep] = useState('profile');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const tab = new URLSearchParams(window.location.search).get('tab');
    if (tab && (ORGANIZATION_SETUP_TAB_IDS as readonly string[]).includes(tab)) {
      setCurrentStep(tab);
    }
  }, []);
  
  // Organization from Redux store
  const {
    organization,
    departments = [],
    penalties: apiPenalties,
    taxSlabs: apiTaxSlabs,
    holidays: apiHolidays,
    holidaysLoading,
    orgEvents: apiOrgEvents,
    orgEventsLoading,
    isLoading: organizationLoading,
    error: organizationError,
  } = useAppSelector((state) => ({
    ...state.organization,
    departments: state.organization.departments ?? [],
  }));
  const departmentsLoading = organizationLoading;
  const departmentsError = organizationError;
  const penaltiesLoading = organizationLoading;
  const penaltiesError = organizationError;
  const taxSlabsLoading = organizationLoading;
  const taxSlabsError = organizationError;

  useEffect(() => {
    dispatch(fetchOrganization());
    dispatch(fetchDepartments({ page: 1, limit: 50 }));
    dispatch(fetchPenalties(false));
    dispatch(fetchTaxSlabs());
    dispatch(fetchHolidays(HOLIDAY_LIST_QUERY));
    dispatch(fetchOrgEvents());
  }, [dispatch]);

  const [companyProfile, setCompanyProfile] = useState({
    name: '',
    logo_url: '',
    address: '',
    phone: '',
    email: '',
    website: ''
  });

  // Update company profile when organization data is loaded
  useEffect(() => {
    if (organization) {
      setCompanyProfile({
        name: organization.name || '',
        logo_url: organization.logo_url || '',
        address: organization.address || '',
        phone: organization.phone || '',
        email: organization.email || '',
        website: organization.website || ''
      });
    }
  }, [organization]);

  // Memoize query objects to prevent unnecessary re-renders
  const shiftsQuery = useMemo(() => ({ page: 1, limit: 100 }), []);

  // Leave Types from Redux store
  const {
    leaveTypes,
    leavePolicies: apiLeavePolicies,
    isLoading: leaveTypesLoading,
    error: leaveTypesError,
  } = useAppSelector((state) => state.leave);
  const leavePoliciesLoading = leaveTypesLoading;
  const leavePoliciesError = leaveTypesError;

  useEffect(() => {
    dispatch(fetchLeaveTypes());
    dispatch(fetchLeavePolicies());
  }, [dispatch]);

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
  } = useShifts(shiftsQuery);


  const [showAddLeaveTypeModal, setShowAddLeaveTypeModal] = useState(false);
  const [editingLeaveType, setEditingLeaveType] = useState<any>(null);
  const [showAddPolicyModal, setShowAddPolicyModal] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState<any>(null);
  const [showAddPenaltyModal, setShowAddPenaltyModal] = useState(false);
  const [showAddTaxSlabModal, setShowAddTaxSlabModal] = useState(false);
  const [editingTaxSlab, setEditingTaxSlab] = useState<any>(null);
  const [showAddShiftModal, setShowAddShiftModal] = useState(false);
  const [editingShift, setEditingShift] = useState<{
    id: number;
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
  } | null>(null);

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
  const [orgEventForm, setOrgEventForm] = useState({ title: '', description: '', start_date: '', end_date: '', all_day: true });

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
          description: `${departmentForm.name} department has been created successfully.`,
        });
      } catch (error) {
        toast({
          title: "Error",
          description: error instanceof Error ? error.message : "Failed to create department",
        });
      }
    } else {
      toast({
        title: "Error",
        description: "Please enter a department name.",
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
          description: `${departmentForm.name} department has been updated successfully.`,
        });
      } catch (error) {
        toast({
          title: "Error",
          description: error instanceof Error ? error.message : "Failed to update department",
        });
      }
    } else {
      toast({
        title: "Error",
        description: "Please enter a department name.",
      });
    }
  };

  const handleDeleteDepartment = async (departmentId: number) => {
    const department = departments.find(dept => dept.id === departmentId);
    if (department) {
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
    try {
      const result = await dispatch(deleteLeavePolicyThunk(policyId));
      if (deleteLeavePolicyThunk.rejected.match(result)) {
        throw new Error(result.payload as string);
      }
      toast({
        title: "Policy Deleted",
        description: "Leave policy has been removed successfully.",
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
      try {
        const result = await dispatch(deleteLeaveTypeThunk(leaveTypeId));
        if (deleteLeaveTypeThunk.rejected.match(result)) {
          throw new Error(result.payload as string);
        }
        toast({
          title: "Leave Type Deleted",
          description: `${leaveType.name} has been removed successfully.`,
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
        description: `${penaltyData.name} has been created successfully.`,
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

  const addTaxSlab = async (taxSlabData: {
    name: string;
    type: 'Income Tax' | 'Social Security' | 'Medicare' | 'State Tax' | 'Local Tax' | 'Other Deduction' | 'Other';
    minAmount: number;
    maxAmount: number | null;
    percentage: number;
    description: string;
    isActive: boolean;
  }) => {
    try {
      if (editingTaxSlab) {
        await apiClient.updateTaxSlab(editingTaxSlab.id, {
          min_income: taxSlabData.minAmount,
          max_income: taxSlabData.maxAmount || undefined,
          tax_rate: taxSlabData.percentage,
        });
        await dispatch(fetchTaxSlabs());
        toast({
          title: "Tax Slab Updated",
          description: `${taxSlabData.name} has been updated successfully.`,
        });
      } else {
        const result = await dispatch(createTaxSlabThunk({
          min_income: taxSlabData.minAmount,
          max_income: taxSlabData.maxAmount || undefined,
          tax_rate: taxSlabData.percentage,
        }));
        if (createTaxSlabThunk.rejected.match(result)) {
          throw new Error(result.payload as string);
        }
        toast({
          title: "Tax Slab Added",
          description: `${taxSlabData.name} has been created successfully.`,
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : (editingTaxSlab ? "Failed to update tax slab" : "Failed to create tax slab"),
        variant: "destructive",
      });
      throw error;
    }
  };

  const addShift = async (shiftData: {
    department: string;
    shiftName: string;
    startTime: string;
    endTime: string;
    workDays: string[];
    description?: string;
    isActive: boolean;
  }) => {
    try {
      const department = departments.find(dept => dept.name === shiftData.department);
      if (!department) {
        throw new Error('Department not found');
      }

      // Convert time format from HH:MM to ISO string
      const today = new Date().toISOString().split('T')[0];
      const startDateTime = `${today}T${shiftData.startTime}:00Z`;
      const endDateTime = `${today}T${shiftData.endTime}:00Z`;

      if (editingShift) {
        await updateShiftApi(editingShift.id, {
          name: shiftData.shiftName,
          department_id: department.id,
          start_time: startDateTime,
          end_time: endDateTime,
          is_active: shiftData.isActive,
        });
        await fetchShifts();
        toast({
          title: "Shift Updated",
          description: `${shiftData.shiftName} has been updated successfully.`,
        });
      } else {
        await createShiftApi({
          name: shiftData.shiftName,
          department_id: department.id,
          start_time: startDateTime,
          end_time: endDateTime,
          is_active: shiftData.isActive,
        });
        await fetchShifts();
        toast({
          title: "Shift Added",
          description: `${shiftData.shiftName} has been created successfully.`,
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : (editingShift ? "Failed to update shift" : "Failed to create shift"),
        variant: "destructive",
      });
      throw error;
    }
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
      toast({ title: 'Penalty Updated', description: `${editPenaltyForm.name} has been updated successfully.` });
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
    try {
      const result = await dispatch(deleteHolidayThunk(holidayId));
      if (deleteHolidayThunk.rejected.match(result)) throw new Error(result.payload as string);
      toast({ title: 'Holiday Deleted', description: 'Holiday has been removed.' });
    } catch (error) {
      toast({ title: 'Error', description: error instanceof Error ? error.message : 'Failed to delete holiday', variant: 'destructive' });
    }
  };

  const handleOpenOrgEventModal = (event?: OrgCalendarEvent) => {
    if (event) {
      setEditingOrgEvent(event);
      setOrgEventForm({
        title: event.title,
        description: event.description || '',
        start_date: event.start_date.split('T')[0],
        end_date: event.end_date ? event.end_date.split('T')[0] : '',
        all_day: event.all_day,
      });
    } else {
      setEditingOrgEvent(null);
      setOrgEventForm({ title: '', description: '', start_date: '', end_date: '', all_day: true });
    }
    setShowOrgEventModal(true);
  };

  const handleSaveOrgEvent = async () => {
    if (!orgEventForm.title.trim() || !orgEventForm.start_date) {
      toast({ title: 'Error', description: 'Title and start date are required.', variant: 'destructive' });
      return;
    }
    setOrgEventSaving(true);
    try {
      if (editingOrgEvent) {
        const result = await dispatch(updateOrgEventThunk({ id: editingOrgEvent.id, data: orgEventForm as any }));
        if (updateOrgEventThunk.rejected.match(result)) throw new Error(result.payload as string);
        toast({ title: 'Event Updated', description: `${orgEventForm.title} has been updated.` });
      } else {
        const result = await dispatch(createOrgEventThunk(orgEventForm));
        if (createOrgEventThunk.rejected.match(result)) throw new Error(result.payload as string);
        toast({ title: 'Event Created', description: `${orgEventForm.title} has been created.` });
      }
      setShowOrgEventModal(false);
    } catch (error) {
      toast({ title: 'Error', description: error instanceof Error ? error.message : 'Failed to save event', variant: 'destructive' });
    } finally {
      setOrgEventSaving(false);
    }
  };

  const handleDeleteOrgEvent = async (id: number) => {
    try {
      const result = await dispatch(deleteOrgEventThunk(id));
      if (deleteOrgEventThunk.rejected.match(result)) throw new Error(result.payload as string);
      toast({ title: 'Event Deleted', description: 'Calendar event has been removed.' });
    } catch (error) {
      toast({ title: 'Error', description: error instanceof Error ? error.message : 'Failed to delete event', variant: 'destructive' });
    }
  };

  const handleDeletePenalty = async (penaltyId: number) => {
    try {
      const result = await dispatch(deletePenaltyThunk(penaltyId));
      if (deletePenaltyThunk.rejected.match(result)) {
        throw new Error(result.payload as string);
      }
      toast({
        title: "Penalty Deleted",
        description: "Penalty has been removed successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete penalty",
        variant: "destructive",
      });
    }
  };

  const handleDeleteTaxSlab = async (taxSlabId: number) => {
    try {
      const result = await dispatch(deleteTaxSlabThunk(taxSlabId));
      if (deleteTaxSlabThunk.rejected.match(result)) {
        throw new Error(result.payload as string);
      }
      toast({
        title: "Tax Slab Deleted",
        description: "Tax slab has been removed successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete tax slab",
        variant: "destructive",
      });
    }
  };

  const handleDeleteShift = async (shiftId: number) => {
    try {
      await deleteShiftApi(shiftId);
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

  const handleSaveOrganization = async () => {
    if (!organization) {
      toast({
        title: "Error",
        description: "Organization data not loaded. Please refresh the page.",
        variant: "destructive",
      });
      return;
    }

    try {
      const result = await dispatch(updateOrganizationThunk({ id: organization.id, data: {
        name: companyProfile.name,
        logo_url: companyProfile.logo_url,
        address: companyProfile.address,
        phone: companyProfile.phone,
        email: companyProfile.email,
        website: companyProfile.website,
      }}));
      if (updateOrganizationThunk.rejected.match(result)) {
        throw new Error(result.payload as string);
      }

      toast({
        title: "Success",
        description: "Organization profile has been updated successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update organization",
        variant: "destructive",
      });
    }
  };

  const steps = [
    { id: 'profile', label: 'Company Profile', icon: Building2 },
    { id: 'departments', label: 'Departments', icon: Users },
    { id: 'leave-types', label: 'Leave Types', icon: Clock },
    { id: 'leave-policies', label: 'Leave Policies', icon: Clock },
    { id: 'penalties', label: 'Penalties', icon: AlertTriangle },
    { id: 'tax-slabs', label: 'Tax Slabs', icon: Calculator },
    { id: 'shifts', label: 'Shifts', icon: Settings },
    { id: 'holidays', label: 'Holidays', icon: CalendarDays },
    { id: 'calendar', label: 'Calendar Events', icon: Calendar },
  ];

  const getStepStatus = (stepId: string, index: number) => {
    const currentIndex = steps.findIndex(step => step.id === currentStep);
    if (index < currentIndex) return 'completed';
    if (index === currentIndex) return 'current';
    return 'inactive';
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Organization Setup</h1>
          <p className="text-foreground/70 mt-2">Configure your company profile, departments, and policies</p>
        </div>
        <Button 
          className="bg-primary hover:bg-primary/90"
          onClick={handleSaveOrganization}
          disabled={organizationLoading || !organization}
        >
          {organizationLoading ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Save className="w-4 h-4 mr-2" />
          )}
          Save All Changes
        </Button>
      </div>

      <div className="flex gap-8 items-start">
        {/* Vertical Step Navigation */}
        <div className="w-64 flex-shrink-0">
          <Card className="frosted-glass">
            <CardHeader>
              <CardTitle className="text-lg">Setup Steps</CardTitle>
              <CardDescription>Complete each section to configure your organization</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {steps.map((step, index) => {
                  const status = getStepStatus(step.id, index);
                  const Icon = step.icon;
                  
                  return (
                    <div key={step.id} className="flex items-center gap-4">
                      {/* Step Indicator */}
                      <div className="flex flex-col items-center">
                        <button
                          onClick={() => setCurrentStep(step.id)}
                          className={`
                            w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-200
                            ${status === 'completed' 
                              ? 'bg-primary text-primary-foreground' 
                              : status === 'current' 
                              ? 'bg-primary border-2 border-primary text-primary-foreground' 
                              : 'bg-muted border-2 border-border text-muted-foreground'
                            }
                            hover:scale-105 cursor-pointer hover:brightness-110
                          `}
                        >
                          {status === 'completed' ? (
                            <Check className="w-4 h-4" />
                          ) : (
                            index + 1
                          )}
                        </button>
                        
                        {/* Connector Line */}
                        {index < steps.length - 1 && (
                          <div className={`
                            w-0.5 h-8 mt-2
                            ${status === 'completed' ? 'bg-primary' : 'bg-border'}
                          `} />
                        )}
                      </div>
                      
                      {/* Step Label */}
                      <div className="flex-1">
                        <button
                          onClick={() => setCurrentStep(step.id)}
                          className={`
                            text-left transition-all duration-200 hover:text-primary
                            ${status === 'current' ? 'font-bold text-foreground' : 'font-normal text-muted-foreground'}
                          `}
                        >
                          <div className="flex items-center gap-2">
                            <Icon className={`w-4 h-4 ${status === 'current' ? 'text-primary' : 'text-muted-foreground'}`} />
                            {step.label}
                          </div>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Content Area */}
        <div className="flex-1">
          <Tabs value={currentStep} onValueChange={setCurrentStep} className="space-y-6">

        {/* Company Profile Tab */}
        <TabsContent value="profile" className="space-y-6">
          <Card className="frosted-glass">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="w-5 h-5" />
                Company Profile
              </CardTitle>
              <CardDescription>Basic company information and branding</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {organizationError && (
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    {organizationError}
                  </AlertDescription>
                </Alert>
              )}
              
              {organizationLoading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Loading organization data...
                  </div>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="company-name">Company Name</Label>
                      <Input
                        id="company-name"
                        value={companyProfile.name}
                        onChange={(e) => setCompanyProfile({...companyProfile, name: e.target.value})}
                        disabled={organizationLoading}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="company-email">Email</Label>
                      <Input
                        id="company-email"
                        type="email"
                        value={companyProfile.email}
                        onChange={(e) => setCompanyProfile({...companyProfile, email: e.target.value})}
                        disabled={organizationLoading}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="company-phone">Phone</Label>
                      <Input
                        id="company-phone"
                        value={companyProfile.phone}
                        onChange={(e) => setCompanyProfile({...companyProfile, phone: e.target.value})}
                        disabled={organizationLoading}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="company-website">Website</Label>
                      <Input
                        id="company-website"
                        value={companyProfile.website}
                        onChange={(e) => setCompanyProfile({...companyProfile, website: e.target.value})}
                        disabled={organizationLoading}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="company-address">Address</Label>
                    <Input
                      id="company-address"
                      value={companyProfile.address}
                      onChange={(e) => setCompanyProfile({...companyProfile, address: e.target.value})}
                      disabled={organizationLoading}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="company-logo">Company Logo</Label>
                    <div className="flex items-center gap-4">
                      <Input
                        id="company-logo"
                        type="file"
                        accept="image/*"
                        className="flex-1"
                        disabled={organizationLoading}
                      />
                      <Button variant="outline" disabled={organizationLoading}>
                        <Upload className="w-4 h-4 mr-2" />
                        Upload
                      </Button>
                    </div>
                    {organization?.logo_url && (
                      <div className="mt-2">
                        <img 
                          src={organization.logo_url} 
                          alt="Company Logo" 
                          className="h-20 w-20 object-contain rounded"
                        />
                      </div>
                    )}
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Departments Tab */}
        <TabsContent value="departments" className="space-y-6">
          <Card className="frosted-glass">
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
                
                {departmentsError && (
                  <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      {departmentsError}
                    </AlertDescription>
                  </Alert>
                )}
                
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
                                {dept._count?.employees || 0} employees
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">
                                {dept._count?.jobs || 0} jobs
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
        <TabsContent value="leave-types" className="space-y-6">
          <Card className="frosted-glass">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Leave Types
              </CardTitle>
              <CardDescription>Manage leave types that can be used for leave requests and policies</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                  </div>
                  <Button onClick={() => setShowAddLeaveTypeModal(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Leave Type
                  </Button>
                </div>
                
                {leaveTypesError && (
                  <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      {leaveTypesError}
                    </AlertDescription>
                  </Alert>
                )}
                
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
                                  <Button variant="ghost" className="h-8 w-8 p-0">
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem
                                    onClick={() => {
                                      setEditingLeaveType(leaveType);
                                      setShowAddLeaveTypeModal(true);
                                    }}
                                  >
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

        {/* Leave Policies Tab */}
        <TabsContent value="leave-policies" className="space-y-6">
          <Card className="frosted-glass">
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
                  <Button onClick={() => setShowAddPolicyModal(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Policy
                  </Button>
                </div>
                
                {leavePoliciesError && (
                  <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      {leavePoliciesError}
                    </AlertDescription>
                  </Alert>
                )}
                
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
                                  <Button variant="ghost" className="h-8 w-8 p-0">
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem
                                    onClick={() => {
                                      setEditingPolicy(policy);
                                      setShowAddPolicyModal(true);
                                    }}
                                  >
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

        {/* Penalties Tab */}
        <TabsContent value="penalties" className="space-y-6">
          <Card className="frosted-glass">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                Penalties & Disciplinary Actions
              </CardTitle>
              <CardDescription>Configure penalty policies for disciplinary actions and compliance management</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    
                  </div>
                  <Button onClick={() => setShowAddPenaltyModal(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Penalty
                  </Button>
                </div>
                
                {penaltiesError && (
                  <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      {penaltiesError}
                    </AlertDescription>
                  </Alert>
                )}
                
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
                                <Badge variant="destructive">Rs. {penalty.amount}</Badge>
                              ) : (
                                <span className="text-muted-foreground text-sm">-</span>
                              )}
                            </TableCell>
                            <TableCell>
                              <Badge variant={penalty.is_active ? 'default' : 'secondary'}>
                                {penalty.is_active ? 'Active' : 'Inactive'}
                              </Badge>
                            </TableCell>
                            <TableCell className="max-w-xs truncate">{penalty.description || '-'}</TableCell>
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

        {/* Tax Slabs Tab */}
        <TabsContent value="tax-slabs" className="space-y-6">
          <Card className="frosted-glass">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="w-5 h-5" />
                Tax Slab Management
              </CardTitle>
              <CardDescription>Configure income tax brackets and other deduction slabs for payroll processing</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                  </div>
                  <Button onClick={() => setShowAddTaxSlabModal(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Tax Slab
                  </Button>
                </div>
                
                {taxSlabsError && (
                  <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      {taxSlabsError}
                    </AlertDescription>
                  </Alert>
                )}
                
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Income Range</TableHead>
                        <TableHead>Tax Rate</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {taxSlabsLoading ? (
                        <TableRow>
                          <TableCell colSpan={3} className="text-center py-8">
                            <div className="flex items-center justify-center gap-2">
                              <Loader2 className="w-4 h-4 animate-spin" />
                              Loading tax slabs...
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : apiTaxSlabs.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={3} className="text-center py-8">
                            <div className="flex flex-col items-center gap-2">
                              <Calculator className="w-8 h-8 text-muted-foreground" />
                              <p className="text-muted-foreground">No tax slabs found</p>
                              <p className="text-sm text-muted-foreground">Create your first tax slab to get started</p>
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : (
                        apiTaxSlabs.map((slab) => (
                          <TableRow key={slab.id}>
                            <TableCell>
                              <div className="text-sm">
                                <div className="font-medium">Rs. {Number(slab.min_income).toLocaleString()}</div>
                                <div className="text-muted-foreground">
                                  {slab.max_income ? `- Rs. ${Number(slab.max_income).toLocaleString()}` : '+'}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant={Number(slab.tax_rate) === 0 ? 'secondary' : 'destructive'}>
                                {Number(slab.tax_rate)}%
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
                                  <DropdownMenuItem
                                    onClick={() => {
                                      setEditingTaxSlab({
                                        id: slab.id,
                                        name: `Income Tax - ${Number(slab.min_income).toLocaleString()}${slab.max_income ? `-${Number(slab.max_income).toLocaleString()}` : '+'}`,
                                        type: 'Income Tax' as const,
                                        minAmount: Number(slab.min_income),
                                        maxAmount: slab.max_income ? Number(slab.max_income) : null,
                                        percentage: Number(slab.tax_rate),
                                        description: `Tax rate of ${Number(slab.tax_rate)}%`,
                                        isActive: true,
                                      });
                                      setShowAddTaxSlabModal(true);
                                    }}
                                  >
                                    <Edit className="mr-2 h-4 w-4" />
                                    Edit Tax Slab
                                  </DropdownMenuItem>
                                  <DropdownMenuItem 
                                    onClick={() => handleDeleteTaxSlab(slab.id)}
                                    className="text-red-600"
                                  >
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Delete Tax Slab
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


        {/* Department Shifts Tab */}
        <TabsContent value="shifts" className="space-y-6">
          <Card className="frosted-glass">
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
                  <Button onClick={() => setShowAddShiftModal(true)}>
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
                  {departments.map((dept) => {
                    const deptShifts = apiShifts.filter(shift => shift.department_id === dept.id);
                    return (
                      <Card key={dept.id} className="border-l-4 border-l-primary">
                        <CardHeader className="pb-3">
                          <CardTitle className="text-lg flex items-center gap-2">
                            <Users className="w-5 h-5" />
                            {dept.name} Department
                            <Badge variant="outline" className="ml-auto">
                              {deptShifts.length} shifts
                            </Badge>
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          {shiftsLoading ? (
                            <div className="flex items-center justify-center py-8">
                              <Loader2 className="w-4 h-4 animate-spin" />
                            </div>
                          ) : deptShifts.length > 0 ? (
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
                                  {deptShifts.map((shift) => {
                                    const startTime = new Date(shift.start_time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
                                    const endTime = new Date(shift.end_time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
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
                                              <DropdownMenuItem
                                                onClick={() => {
                                                  setEditingShift({
                                                    id: shift.id,
                                                    department: dept.name,
                                                    shiftName: shift.name,
                                                    startTime: new Date(shift.start_time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
                                                    endTime: new Date(shift.end_time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
                                                    workDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
                                                    description: '',
                                                    isActive: shift.is_active || false,
                                                  });
                                                  setShowAddShiftModal(true);
                                                }}
                                              >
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
                                No shifts configured for {dept.name} department. Add a shift to get started.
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
        </TabsContent>

        {/* Holidays Tab */}
        <TabsContent value="holidays" className="space-y-6">
          <Card className="frosted-glass">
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
                        <TableHead>Date</TableHead>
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
                                {holiday.name}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">
                                {formatDateOnly(holiday.date)}
                              </Badge>
                            </TableCell>
                            <TableCell className="max-w-xs truncate">{holiday.description || '-'}</TableCell>
                            <TableCell>
                              <Badge variant={holiday.is_recurring ? 'default' : 'secondary'}>
                                {holiday.is_recurring ? 'Yes' : 'No'}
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

        {/* Calendar Events Tab */}
        <TabsContent value="calendar" className="space-y-6">
          <Card className="frosted-glass">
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
                                  <Button variant="ghost" className="h-8 w-8 p-0">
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
            <Button onClick={handleAddDepartment} disabled={departmentsLoading}>
              {departmentsLoading ? (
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
            <Button onClick={handleUpdateDepartment} disabled={departmentsLoading}>
              {departmentsLoading ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              Update Department
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add/Edit Leave Type Modal */}
      <AddLeaveTypeModal
        isOpen={showAddLeaveTypeModal}
        onClose={() => {
          setShowAddLeaveTypeModal(false);
          setEditingLeaveType(null);
        }}
        onAddLeaveType={fetchLeaveTypes}
        existingLeaveTypes={leaveTypes}
        editingLeaveType={editingLeaveType}
      />

      {/* Add/Edit Policy Modal */}
      <AddPolicyModal
        isOpen={showAddPolicyModal}
        onClose={() => {
          setShowAddPolicyModal(false);
          setEditingPolicy(null);
        }}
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

      {/* Add/Edit Tax Slab Modal */}
      <AddTaxSlabModal
        isOpen={showAddTaxSlabModal}
        onClose={() => {
          setShowAddTaxSlabModal(false);
          setEditingTaxSlab(null);
        }}
        onAddTaxSlab={addTaxSlab}
        existingTaxSlabs={apiTaxSlabs.map(slab => ({
          id: slab.id,
          name: `Income Tax - ${Number(slab.min_income).toLocaleString()}${slab.max_income ? `-${Number(slab.max_income).toLocaleString()}` : '+'}`,
          type: 'Income Tax' as const,
          minAmount: Number(slab.min_income),
          maxAmount: slab.max_income ? Number(slab.max_income) : null,
          percentage: Number(slab.tax_rate),
          description: `Tax rate of ${Number(slab.tax_rate)}%`,
          isActive: true
        }))}
        editingTaxSlab={editingTaxSlab}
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
              <Label>Penalty Name</Label>
              <Input
                value={editPenaltyForm.name || ''}
                onChange={(e) => setEditPenaltyForm({ ...editPenaltyForm, name: e.target.value })}
                placeholder="Enter penalty name"
              />
            </div>
            <div className="space-y-2">
              <Label>Type</Label>
              <Select
                value={editPenaltyForm.penalty_type || ''}
                onValueChange={(v) => setEditPenaltyForm({ ...editPenaltyForm, penalty_type: v as UpdatePenaltyDto['penalty_type'] })}
              >
                <SelectTrigger>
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
              <Label>Amount</Label>
              <Input
                type="number"
                value={editPenaltyForm.amount ?? ''}
                onChange={(e) => setEditPenaltyForm({ ...editPenaltyForm, amount: e.target.value ? Number(e.target.value) : undefined })}
                placeholder="0.00"
              />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Input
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

      <HolidayFormDialog open={showHolidayModal} holiday={editingHoliday} onOpenChange={setShowHolidayModal} />

      {/* Add / Edit Org Event Modal */}
      <Dialog open={showOrgEventModal} onOpenChange={(v) => !v && setShowOrgEventModal(false)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingOrgEvent ? 'Edit Calendar Event' : 'Add Calendar Event'}</DialogTitle>
            <DialogDescription>Org-wide events visible to all employees on the HR Calendar.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Title *</Label>
              <Input placeholder="e.g. Company Picnic 2025" value={orgEventForm.title} onChange={(e) => setOrgEventForm({ ...orgEventForm, title: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Input placeholder="Optional description" value={orgEventForm.description} onChange={(e) => setOrgEventForm({ ...orgEventForm, description: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Start Date *</Label>
                <Input type="date" value={orgEventForm.start_date} onChange={(e) => setOrgEventForm({ ...orgEventForm, start_date: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>End Date</Label>
                <Input type="date" value={orgEventForm.end_date} onChange={(e) => setOrgEventForm({ ...orgEventForm, end_date: e.target.value })} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowOrgEventModal(false)}>Cancel</Button>
            <Button onClick={handleSaveOrgEvent} disabled={orgEventSaving}>
              {orgEventSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              {editingOrgEvent ? 'Update Event' : 'Add Event'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add/Edit Shift Modal */}
      <AddShiftModal
        isOpen={showAddShiftModal}
        onClose={() => {
          setShowAddShiftModal(false);
          setEditingShift(null);
        }}
        onAddShift={addShift}
        existingShifts={apiShifts.map(shift => ({
          id: shift.id,
          department: shift.departments?.name || 'Unknown',
          shiftName: shift.name,
          startTime: new Date(shift.start_time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
          endTime: new Date(shift.end_time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
          workDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], // Default, can be enhanced later
          description: '',
          isActive: shift.is_active || false
        }))}
        departments={departments}
        editingShift={editingShift}
      />
    </div>
  );
}