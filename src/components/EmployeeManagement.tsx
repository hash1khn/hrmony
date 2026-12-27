"use client";

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from "framer-motion";
import CountUp from "react-countup";
import { UserPlus, Upload, Search, Download, Eye, MoreHorizontal, Building2, CalendarPlus, Clock, TrendingUp, Edit, Trash2, AlertTriangle, Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/components/ui/use-toast';
import { useConfirm } from '@/components/ui/confirm-provider';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types/auth.types';
import { useTheme } from '@/hooks/useTheme';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useSubmitLock } from '@/hooks/useSubmitLock';
import { WORK_MODEL_OPTIONS, workModelLabel } from "@/constants/employee.constant";
import { fetchEmployees, createEmployee, updateEmployee, deleteEmployee, setFilters, clearFilters, setCurrentPage, setPageSize, bulkImportEmployees } from '@/store/slices/employeesSlice';
import { apiClient } from '@/lib/api';
import { localDateString } from '@/lib/dateUtils';
import { plural } from '@/lib/utils';
import { formatDateOnly } from '@/lib/dateUtils';
import { firstBonusLoanProblem } from '@/components/EmployeeBonusLoanFields';
import EmployeeAddonsFields, { emptyEmployeeAddons, invalidAddonAmounts, toCreateEmployeeAddons, type EmployeeAddonsForm } from '@/components/EmployeeAddonsFields';
import { EMPLOYEE_IMPORT_CSV_TEMPLATE } from '@/lib/csvEmployeeImport';
import { fetchDepartments } from '@/store/slices/organizationSlice';
import ProbationOnHireField from '@/components/employees/ProbationOnHireField';

interface EmployeeManagementProps {
  showHeader?: boolean;
  showStats?: boolean;
}

export default function EmployeeManagement({ 
  showHeader = true, 
  showStats = true 
}: EmployeeManagementProps) {
  const { user } = useAuth();
  const { theme, themeClasses, cssVariables } = useTheme();
  const confirm = useConfirm();
  const { toast } = useToast();
  const router = useRouter();
  const dispatch = useAppDispatch();
  
  // Redux state
  const { employees, isLoading, error, totalCount, currentPage, pageSize, filters } = useAppSelector((state) => state.employees);
  
  // Fetch departments from Redux
  const fetchedDepartments = useAppSelector((state) => state.organization.departments) ?? [];
  const isLoadingDepartments = useAppSelector((state) => state.organization.isLoading);

  useEffect(() => {
    dispatch(fetchDepartments({ page: 1, limit: 100 }));
  }, [dispatch]);

  const departmentNameToId = useMemo(() => {
    const m: Record<string, number> = {};
    for (const d of fetchedDepartments) {
      m[d.name.trim().toLowerCase()] = d.id;
    }
    return m;
  }, [fetchedDepartments]);
  
  // Local UI state
  const submitLock = useSubmitLock();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [selectedWorkModel, setSelectedWorkModel] = useState("");
  const [showAddEmployee, setShowAddEmployee] = useState(false);
  const [probationOnHire, setProbationOnHire] = useState('');
  useEffect(() => {
    if (showAddEmployee) setProbationOnHire('');
  }, [showAddEmployee]);
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [bulkImportFile, setBulkImportFile] = useState<File | null>(null);
  const [bulkImportWorking, setBulkImportWorking] = useState(false);
  const [showCredentialsDialog, setShowCredentialsDialog] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [createdEmployeeCredentials, setCreatedEmployeeCredentials] = useState<{
    email: string;
    password: string;
    name: string;
  } | null>(null);
  const [newEmployee, setNewEmployee] = useState({
    first_name: '',
    last_name: '',
    email: '',
    department_id: '',
    position: '',
    salary: '',
    hire_date: new Date().toISOString().split('T')[0],
    role: 'employee' as 'employee' | 'hr_manager',
    work_model: '',
  });
  const [addons, setAddons] = useState<EmployeeAddonsForm>(emptyEmployeeAddons);

  useEffect(() => {
    if (showAddEmployee) setAddons(emptyEmployeeAddons());
  }, [showAddEmployee]);

  const statuses = ["All", "Active", "Inactive", "On Leave"];

  // Search once typing pauses instead of on every key
  const [debouncedSearch, setDebouncedSearch] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchTerm.trim()), 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);
  // True from the first key until the matching result arrives, so the previous result is never shown as current
  const listPending = isLoading || searchTerm.trim() !== debouncedSearch;

  // Tiles describe the whole directory, so they come from their own unfiltered counts
  const [stats, setStats] = useState<{ total: number; active: number; onLeave: number; newThisMonth: number } | null>(null);
  const loadStats = useCallback(async () => {
    if (!showStats) return;
    const count = async (query: Parameters<typeof apiClient.searchEmployees>[0] = {}) =>
      Number((await apiClient.searchEmployees({ ...query, page: 1, limit: 1 })).data?.pagination?.total ?? 0);
    const now = new Date();
    try {
      const [total, employed, probation, onLeave, newThisMonth] = await Promise.all([
        count(),
        count({ employment_status: 'employed' }),
        count({ employment_status: 'probation' }),
        count({ employment_status: 'on_leave' }),
        count({
          hire_date_from: localDateString(new Date(now.getFullYear(), now.getMonth(), 1)),
          hire_date_to: localDateString(new Date(now.getFullYear(), now.getMonth() + 1, 0)),
        }),
      ]);
      setStats({ total, active: employed + probation, onLeave, newThisMonth });
    } catch {
      setStats(null);
    }
  }, [showStats]);
  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  // Load employees on mount and when filters/page change
  useEffect(() => {
    const filtersToApply: any = {};
    if (debouncedSearch) filtersToApply.searchTerm = debouncedSearch;
    if (selectedDepartment && selectedDepartment !== "") {
      // Pass department ID (thunk will parse if it's a number)
      filtersToApply.department = selectedDepartment;
    }
    if (selectedStatus && selectedStatus !== "All") {
      // Pass status as-is (thunk will map to employment_status)
      filtersToApply.status = selectedStatus;
    }
    if (selectedWorkModel) filtersToApply.workModel = selectedWorkModel;

    dispatch(fetchEmployees({
      page: currentPage,
      pageSize: pageSize,
      filters: filtersToApply,
    }));
  }, [dispatch, currentPage, pageSize, debouncedSearch, selectedDepartment, selectedStatus, selectedWorkModel]);

  // Update Redux filters when local filter state changes
  useEffect(() => {
    const filtersToApply: any = {};
    if (debouncedSearch) filtersToApply.searchTerm = debouncedSearch;
    if (selectedDepartment && selectedDepartment !== "") filtersToApply.department = selectedDepartment;
    if (selectedStatus && selectedStatus !== "All") filtersToApply.status = selectedStatus;
    if (selectedWorkModel) filtersToApply.workModel = selectedWorkModel;
    
    dispatch(setFilters(filtersToApply));
    // Reset to first page when filters change. currentPage is deliberately not a
    // dependency: including it snapped every page change back to page 1 (#69).
    dispatch(setCurrentPage(1));
  }, [debouncedSearch, selectedDepartment, selectedStatus, selectedWorkModel, dispatch]);

  // Listen for custom event to open add employee modal (from HR management page)
  useEffect(() => {
    const handleOpenAddEmployeeModal = (event: Event) => {
      setShowAddEmployee(true);
    };

    window.addEventListener('openAddEmployeeModal', handleOpenAddEmployeeModal);
    return () => {
      window.removeEventListener('openAddEmployeeModal', handleOpenAddEmployeeModal);
    };
  }, []);

  // Open the details page straight away; it loads the employee itself.
  // Fetching here first flipped the shared employees loading flag, so this
  // list flashed "Loading employees..." before the page changed.
  const handleViewEmployee = (employeeId: number, edit = false) => {
    router.push(`/hr-manager/employees/${employeeId}${edit ? '?edit=1' : ''}`);
  };

  // Handle create employee
  const handleCreateEmployee = async () => {
    if (!newEmployee.first_name || !newEmployee.last_name || !newEmployee.email) {
      toast({
        title: "Error",
        description: "Please fill in all required fields (First Name, Last Name, and Email).",
        variant: "destructive",
      });
      return;
    }

    if (!newEmployee.department_id) {
      toast({
        title: "Error",
        description: "Please select a department.",
        variant: "destructive",
      });
      return;
    }

    if (invalidAddonAmounts(addons, newEmployee.hire_date)) {
      toast({
        title: "Invalid amount",
        description: firstBonusLoanProblem(addons, newEmployee.hire_date) ?? "Add-on amounts must be numbers of 0 or more with up to 2 decimals.",
        variant: "destructive",
      });
      return;
    }

    try {
      const employeeData: any = {
        email: newEmployee.email,
        first_name: newEmployee.first_name,
        last_name: newEmployee.last_name,
        department_id: parseInt(newEmployee.department_id),
        position: newEmployee.position || (newEmployee.role === 'hr_manager' ? 'HR Manager' : 'Employee'),
        hire_date: newEmployee.hire_date,
        employment_status: 'employed',
        role: newEmployee.role,
        ismanager: false,
      };

      // Only add optional fields if they have values
      if (newEmployee.salary && newEmployee.salary.trim() !== '') {
        employeeData.salary = parseFloat(newEmployee.salary);
      }
      if (newEmployee.work_model) {
        employeeData.work_model = newEmployee.work_model;
      }
      if (probationOnHire !== '') employeeData.probation_duration_months = Number(probationOnHire);
      Object.assign(employeeData, toCreateEmployeeAddons(addons));

      const result: any = await dispatch(createEmployee(employeeData)).unwrap();
      
      // Store credentials if temporary password is provided
      if (result.temporaryPassword) {
        setCreatedEmployeeCredentials({
          email: result.email || newEmployee.email,
          password: result.temporaryPassword,
          name: `${newEmployee.first_name} ${newEmployee.last_name}`.trim(),
        });
        setShowCredentialsDialog(true);
      } else {
        // If no password, show success toast
        toast({
          title: "Employee Created",
          description: "Employee has been added successfully.",
        });
      }
      
      setNewEmployee({
        first_name: '',
        last_name: '',
        email: '',
        department_id: '',
        position: '',
        salary: '',
        hire_date: new Date().toISOString().split('T')[0],
        role: 'employee',
        work_model: '',
      });
      setShowAddEmployee(false);
      
      // Refresh the list
      void loadStats();
      dispatch(fetchEmployees({
        page: currentPage,
        pageSize: pageSize,
        filters,
      }));
    } catch (error: any) {
      console.error('Create employee error:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to create employee",
        variant: "destructive",
      });
    }
  };

  // Handle delete employee
  const handleDeleteEmployee = async (id: number) => {
    if (await confirm({ title: "Delete this employee?", description: "This cannot be undone.", confirmLabel: "Delete employee" })) {
      try {
        await dispatch(deleteEmployee(id)).unwrap();
        toast({
          title: "Employee Deleted",
          description: "Employee has been deleted successfully.",
        });
        void loadStats();
        dispatch(fetchEmployees({
          page: currentPage,
          pageSize: pageSize,
          filters,
        }));
      } catch (error: any) {
        toast({
          title: "Error",
          description: error.message || "Failed to delete employee",
          variant: "destructive",
        });
      }
    }
  };

  // Handle bulk import
  const downloadEmployeeImportTemplate = () => {
    const blob = new Blob([EMPLOYEE_IMPORT_CSV_TEMPLATE], {
      type: 'text/csv;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'employee_import_template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const runBulkImport = async (file: File) => {
    setBulkImportWorking(true);
    try {
      const result = await dispatch(
        bulkImportEmployees({
          file,
          departmentNameToId,
          importerIsAdmin: user?.role === UserRole.ADMIN,
        }),
      ).unwrap();
      toast({
        title: result.failed > 0 ? 'Import finished with warnings' : 'Import complete',
        description: result.message,
        variant: result.created === 0 ? 'destructive' : 'default',
      });
      setShowBulkImport(false);
      setBulkImportFile(null);
      void loadStats();
      dispatch(
        fetchEmployees({
          page: currentPage,
          pageSize: pageSize,
          filters,
        }),
      );
    } catch (error: any) {
      toast({
        title: 'Import failed',
        description: error.message || 'Bulk import failed',
        variant: 'destructive',
      });
    } finally {
      setBulkImportWorking(false);
    }
  };

  const handleBulkImportFileSelected = (file: File | undefined) => {
    if (file) setBulkImportFile(file);
    else setBulkImportFile(null);
  };

  // Employee statistics
  const totalEmployees = totalCount;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const firstRow = totalCount === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const lastRow = Math.min(totalCount, (currentPage - 1) * pageSize + employees.length);

  return (
    <div className="space-y-8" style={cssVariables}>
      {/* Header */}
      {showHeader && (
        <div className="flex items-center justify-between">
          <div>
            <h1 className={`text-3xl font-bold ${themeClasses.primaryText}`}>Employee Management</h1>
            <p className="text-foreground/70 mt-2">
              Manage employees and handle employee-related tasks
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setShowBulkImport(true)} className={themeClasses.secondaryButton}>
              <Upload className="w-4 h-4 mr-2" />
              Bulk Import
            </Button>
            <Button onClick={() => setShowAddEmployee(true)} className={themeClasses.primaryButton}>
              <UserPlus className="w-4 h-4 mr-2" />
              Add Employee
            </Button>
          </div>
        </div>
      )}

      {/* Stats Cards */}
      {showStats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.5 }}
            className="h-full"
          >
            <Card className={`h-full p-5 hover:shadow-xl hover:scale-[1.01] transition-all duration-300 rounded-2xl frosted-glass cursor-default flex flex-col relative overflow-hidden ${themeClasses.gradientCard}`}>
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-50 to-blue-100 rounded-full -translate-y-16 translate-x-16 opacity-30"></div>
              <div className="flex items-start mb-4 relative z-10">
                <div className="mr-4 flex-shrink-0">
                  <motion.div 
                    className="relative w-20 h-20 rounded-full flex items-center justify-center shadow-lg cursor-pointer"
                    style={{
                      background: `linear-gradient(135deg, ${theme.primaryColor}, ${theme.accentColor})`
                    }}
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  >
                    <Building2 className="w-10 h-10 text-white" />
                  </motion.div>
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-700 mb-3">Total Employees</h3>
                  <div className="text-5xl font-bold text-gray-900 mb-3">
                    {stats ? <CountUp end={stats.total} duration={1.5} separator="," /> : "—"}
                  </div>
                  <p className="text-base text-gray-600 mb-4 font-medium">All registered employees</p>
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-green-500" />
                    <span className="text-base font-semibold text-green-600">+12% this month</span>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="h-full"
          >
            <Card className={`h-full p-5 hover:shadow-xl hover:scale-[1.01] transition-all duration-300 rounded-2xl frosted-glass cursor-default flex flex-col relative overflow-hidden ${themeClasses.gradientCard}`}>
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-green-50 to-green-100 rounded-full -translate-y-16 translate-x-16 opacity-30"></div>
              <div className="flex items-start mb-4 relative z-10">
                <div className="mr-4 flex-shrink-0">
                  <motion.div 
                    className="relative w-20 h-20 rounded-full flex items-center justify-center shadow-lg cursor-pointer"
                    style={{
                      background: `linear-gradient(135deg, ${theme.accentColor}, ${theme.primaryColor})`
                    }}
                    whileHover={{ scale: 1.1, rotate: -5 }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  >
                    <Building2 className="w-10 h-10 text-white" />
                  </motion.div>
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-700 mb-3">Active Employees</h3>
                  <div className="text-5xl font-bold text-gray-900 mb-3">
                    {stats ? <CountUp end={stats.active} duration={1.5} separator="," /> : "—"}
                  </div>
                  <p className="text-base text-gray-600 mb-4 font-medium">{stats && stats.total > 0 ? `${((stats.active / stats.total) * 100).toFixed(1)}% of total workforce` : "Currently employed"}</p>
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-green-500" />
                    <span className="text-base font-semibold text-green-600">Active status</span>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="h-full"
          >
            <Card className={`h-full p-5 hover:shadow-xl hover:scale-[1.01] transition-all duration-300 rounded-2xl frosted-glass cursor-default flex flex-col relative overflow-hidden ${themeClasses.gradientCard}`}>
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-orange-50 to-orange-100 rounded-full -translate-y-16 translate-x-16 opacity-30"></div>
              <div className="flex items-start mb-4 relative z-10">
                <div className="mr-4 flex-shrink-0">
                  <motion.div 
                    className="relative w-20 h-20 rounded-full flex items-center justify-center shadow-lg cursor-pointer"
                    style={{
                      background: `linear-gradient(135deg, ${theme.primaryColor}, ${theme.secondaryColor})`
                    }}
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    >
                    <CalendarPlus className="w-10 h-10 text-white" />
                  </motion.div>
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-700 mb-3">New This Month</h3>
                  <div className="text-5xl font-bold text-gray-900 mb-3">
                    {stats ? <CountUp end={stats.newThisMonth} duration={1.5} separator="," /> : "—"}
                  </div>
                  <p className="text-base text-gray-600 mb-4 font-medium">Recent hires this month</p>
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-orange-500" />
                    <span className="text-base font-semibold text-orange-600">Growth trend</span>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="h-full"
          >
            <Card className={`h-full p-5 hover:shadow-xl hover:scale-[1.01] transition-all duration-300 rounded-2xl frosted-glass cursor-default flex flex-col relative overflow-hidden ${themeClasses.gradientCard}`}>
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-purple-50 to-purple-100 rounded-full -translate-y-16 translate-x-16 opacity-30"></div>
              <div className="flex items-start mb-4 relative z-10">
                <div className="mr-4 flex-shrink-0">
                  <motion.div 
                    className="relative w-20 h-20 rounded-full flex items-center justify-center shadow-lg cursor-pointer"
                    style={{
                      background: `linear-gradient(135deg, ${theme.secondaryColor}, ${theme.primaryColor})`
                    }}
                    whileHover={{ scale: 1.1, rotate: -5 }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  >
                    <Clock className="w-10 h-10 text-white" />
                  </motion.div>
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-700 mb-3">On Leave</h3>
                  <div className="text-5xl font-bold text-gray-900 mb-3">
                    {stats ? <CountUp end={stats.onLeave} duration={1.5} separator="," /> : "—"}
                  </div>
                  <p className="text-base text-gray-600 mb-4 font-medium">Currently on leave</p>
                  <div className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-purple-500" />
                    <span className="text-base font-semibold text-purple-600">Away status</span>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Employee Management */}
      <div className="space-y-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex flex-col gap-4 mb-4">
              {/* Search and Primary Filters */}
              <div className="flex gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-foreground/50" />
                  <Input
                    placeholder="Search by first name, last name or position..."
                    className="pl-10"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <select
                  className="px-3 py-2 border border-input rounded-md min-w-[150px]"
                  value={selectedDepartment}
                  onChange={(e) => setSelectedDepartment(e.target.value)}
                >
                  <option value="">All Departments</option>
                  {fetchedDepartments.map((dept) => (
                    <option key={dept.id} value={dept.id.toString()}>
                      {dept.name}
                    </option>
                  ))}
                </select>
                <select
                  className="px-3 py-2 border border-input rounded-md min-w-[120px]"
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                >
                  {statuses.map((status: string) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Filter by work model"
                  className="px-3 py-2 border border-input rounded-md min-w-[150px]"
                  value={selectedWorkModel}
                  onChange={(e) => setSelectedWorkModel(e.target.value)}
                >
                  <option value="">All Work Models</option>
                  {WORK_MODEL_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
                <Button
                  variant="outline"
                  disabled={isExporting}
                  onClick={async () => {
                    setIsExporting(true);
                    try {
                      const departmentId = Number(selectedDepartment);
                      await apiClient.downloadReport('employees', 'xlsx', {
                        department_id: departmentId > 0 ? departmentId : undefined,
                      });
                      toast({ title: "Export downloaded", description: "Employee list saved as an Excel file." });
                    } catch (err) {
                      toast({
                        title: "Export failed",
                        description: err instanceof Error ? err.message : "Please try again.",
                        variant: "destructive",
                      });
                    } finally {
                      setIsExporting(false);
                    }
                  }}
                >
                  <Download className="w-4 h-4 mr-2" aria-hidden="true" />
                  {isExporting ? "Exporting…" : "Export"}
                </Button>
              </div>

              {/* Quick Filter Chips */}
              <div className="flex flex-wrap gap-2">
                <Button
                  variant={selectedDepartment === "" ? "default" : "outline"}
                  size="sm"
                  onClick={() => {
                    setSelectedDepartment("");
                    dispatch(clearFilters());
                  }}
                >
                  All Departments
                </Button>
                {fetchedDepartments.map((dept) => (
                  <Button
                    key={dept.id}
                    variant={selectedDepartment === dept.id.toString() ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedDepartment(dept.id.toString())}
                  >
                    {dept.name}
                  </Button>
                ))}
              </div>

              <p className="text-sm text-muted-foreground">
                {listPending
                  ? "Loading employees…"
                  : totalEmployees === 0
                  ? "No employees"
                  : `Showing ${firstRow}–${lastRow} of ${plural(totalEmployees, 'employee')}`}{" "}
                {selectedDepartment && selectedDepartment !== ""
                  ? `in ${fetchedDepartments.find(d => d.id.toString() === selectedDepartment)?.name || 'selected department'}`
                  : ""}{" "}
                {selectedStatus && selectedStatus !== "All"
                  ? `(${selectedStatus})`
                  : ""}
                {selectedWorkModel ? ` · ${workModelLabel(selectedWorkModel)}` : ""}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-0">
            {listPending && (
              <div className="p-8 text-center">
                <p className="text-muted-foreground">Loading employees...</p>
              </div>
            )}
            {!listPending && (
              <Table>
                <TableHeader>
                  <TableRow className={`${theme.primary}/20 hover:${theme.primary}/30 rounded-t-lg`}>
                    <TableHead className={`${themeClasses.primaryText} font-semibold rounded-tl-lg`}>Employee ID</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Employee</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Department</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Role</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Manager</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Salary</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Status</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Hire Date</TableHead>
                    <TableHead className={`text-center ${themeClasses.primaryText} font-semibold`}>View</TableHead>
                    <TableHead className={`text-right ${themeClasses.primaryText} font-semibold rounded-tr-lg`}>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {employees.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={10} className="text-center py-8">
                        <p className="text-muted-foreground">No employees found</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    employees.map((employee) => (
                  <TableRow key={employee.id}>
                    <TableCell>
                      <div className="font-mono text-sm text-muted-foreground">
                        {employee.employee_id}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="w-8 h-8">
                          <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${employee.name}`} />
                          <AvatarFallback className="text-xs">
                            {employee.name.split(' ').map((n: string) => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium">{employee.name}</div>
                          <div className="text-sm text-foreground/70">
                            {employee.email}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{employee.department}</TableCell>
                    <TableCell>{employee.position || employee.role}</TableCell>
                    <TableCell>{employee.manager || 'N/A'}</TableCell>
                    <TableCell>{employee.salary ? `$${employee.salary.toLocaleString()}` : 'N/A'}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          employee.status === "Active" 
                            ? "default" 
                            : employee.status === "On Leave"
                            ? "secondary"
                            : "destructive"
                        }
                      >
                        {employee.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{formatDateOnly(employee.hireDate)}</TableCell>
                    <TableCell className="text-center">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleViewEmployee(employee.id)}
                        className={`hover:${theme.primary}/10`}
                      >
                        <Eye className={`w-4 h-4 ${themeClasses.primaryIcon}`} />
                      </Button>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => handleViewEmployee(employee.id)}>
                            <Eye className="w-4 h-4 mr-2" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleViewEmployee(employee.id, true)}>
                            <Edit className="w-4 h-4 mr-2" />
                            Edit Details
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            className="text-red-600"
                            onClick={() => handleDeleteEmployee(employee.id)}
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            )}
            {totalPages > 1 && (
              <nav
                aria-label="Employee list pages"
                className="flex items-center justify-end gap-2 border-t px-4 py-3"
              >
                <Button
                  variant="outline"
                  size="sm"
                  disabled={isLoading || currentPage <= 1}
                  onClick={() => dispatch(setCurrentPage(currentPage - 1))}
                >
                  Previous
                </Button>
                <span className="text-sm text-muted-foreground tabular-nums" aria-live="polite">
                  Page {currentPage} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={isLoading || currentPage >= totalPages}
                  onClick={() => dispatch(setCurrentPage(currentPage + 1))}
                >
                  Next
                </Button>
              </nav>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Add Employee Dialog */}
      <Dialog open={showAddEmployee} onOpenChange={setShowAddEmployee}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserPlus className="w-5 h-5" />
              Add New Employee
            </DialogTitle>
            <DialogDescription>
              Enter employee details to add them to the system
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name *</Label>
                <Input 
                  id="firstName" 
                  placeholder="John" 
                  value={newEmployee.first_name}
                  onChange={(e) => setNewEmployee({...newEmployee, first_name: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name *</Label>
                <Input 
                  id="lastName" 
                  placeholder="Doe" 
                  value={newEmployee.last_name}
                  onChange={(e) => setNewEmployee({...newEmployee, last_name: e.target.value})}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="john@company.com" 
                value={newEmployee.email}
                onChange={(e) => setNewEmployee({...newEmployee, email: e.target.value})}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="department_id">Department *</Label>
                <select
                  id="department_id"
                  className="w-full px-3 py-2 border border-input rounded-md bg-background"
                  value={newEmployee.department_id}
                  onChange={(e) => setNewEmployee({...newEmployee, department_id: e.target.value})}
                  disabled={isLoadingDepartments}
                >
                  <option value="">Select a department</option>
                  {fetchedDepartments.map((dept) => (
                    <option key={dept.id} value={dept.id.toString()}>
                      {dept.name}
                    </option>
                  ))}
                </select>
                {isLoadingDepartments && (
                  <p className="text-sm text-muted-foreground">Loading departments...</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="position">Position</Label>
                <Input 
                  id="position" 
                  placeholder="Developer" 
                  value={newEmployee.position}
                  onChange={(e) => setNewEmployee({...newEmployee, position: e.target.value})}
                />
              </div>
            </div>
            {user?.role === UserRole.ADMIN && (
              <div className="space-y-2">
                <Label htmlFor="role">Role *</Label>
                <select
                  id="role"
                  className="w-full px-3 py-2 border border-input rounded-md bg-background"
                  value={newEmployee.role}
                  onChange={(e) => setNewEmployee({...newEmployee, role: e.target.value as 'employee' | 'hr_manager'})}
                >
                  <option value="employee">Employee</option>
                  <option value="hr_manager">HR Manager</option>
                </select>
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="salary">Salary</Label>
                <Input 
                  id="salary" 
                  type="number" 
                  placeholder="50000" 
                  value={newEmployee.salary}
                  onChange={(e) => setNewEmployee({...newEmployee, salary: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="hire_date">Hire Date</Label>
                <Input 
                  id="hire_date" 
                  type="date" 
                  value={newEmployee.hire_date}
                  onChange={(e) => setNewEmployee({...newEmployee, hire_date: e.target.value})}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="work_model">Work Model</Label>
              <select
                id="work_model"
                className="w-full px-3 py-2 border border-input rounded-md bg-background"
                value={newEmployee.work_model}
                onChange={(e) => setNewEmployee({...newEmployee, work_model: e.target.value})}
              >
                <option value="">Not set</option>
                {WORK_MODEL_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
            {user?.role !== UserRole.SUPER_ADMIN && (
              <ProbationOnHireField value={probationOnHire} onChange={setProbationOnHire} />
            )}
            <EmployeeAddonsFields value={addons} onChange={setAddons} showPackage={user?.role === UserRole.ADMIN} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddEmployee(false)}>
              Cancel
            </Button>
            <Button onClick={() => submitLock.run(handleCreateEmployee)} disabled={submitLock.pending || isLoadingDepartments}>
              {submitLock.pending ? 'Creating...' : 'Add Employee'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bulk Import Dialog */}
      <Dialog
        open={showBulkImport}
        onOpenChange={(open) => {
          setShowBulkImport(open);
          if (!open) setBulkImportFile(null);
        }}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Upload className="w-5 h-5" />
              Bulk Import Employees
            </DialogTitle>
            <DialogDescription>
              Upload a CSV file. Employees are created in batches of up to 100 rows at a time, using the same rules as adding a single employee.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="bulk-import-file">Select CSV</Label>
              <Input
                id="bulk-import-file"
                type="file"
                accept=".csv,text/csv"
                disabled={bulkImportWorking}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  handleBulkImportFileSelected(file);
                }}
              />
            </div>
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                Required: email and name (column <code className="text-xs">name</code> or{' '}
                <code className="text-xs">first_name</code> / <code className="text-xs">last_name</code>).
                Optional: department_id or department (name must match your org), position, salary, hire_date,
                user_role (employee or hr_manager; hr_manager requires admin).
              </AlertDescription>
            </Alert>
            <div className="p-4 bg-muted/50 rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">
                Download the template (replace department_id with a real id from your org):
              </p>
              <Button variant="outline" size="sm" type="button" onClick={downloadEmployeeImportTemplate}>
                <Download className="w-4 h-4 mr-2" />
                Download Template CSV
              </Button>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowBulkImport(false);
                setBulkImportFile(null);
              }}
              disabled={bulkImportWorking}
            >
              Cancel
            </Button>
            <Button
              onClick={() => bulkImportFile && runBulkImport(bulkImportFile)}
              disabled={!bulkImportFile || bulkImportWorking}
            >
              {bulkImportWorking ? 'Importing…' : 'Upload & Import'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Employee Credentials Dialog */}
      <Dialog open={showCredentialsDialog} onOpenChange={setShowCredentialsDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserPlus className="w-5 h-5" />
              Employee Created Successfully
            </DialogTitle>
            <DialogDescription>
              Please share these credentials with the employee. They will need to change their password on first login.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                Save these credentials now. They will not be shown again.
              </AlertDescription>
            </Alert>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-sm font-semibold">Employee Name</Label>
                <div className="p-3 bg-muted rounded-md">
                  <p className="font-medium">{createdEmployeeCredentials?.name}</p>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-semibold">Email</Label>
                <div className="flex items-center gap-2">
                  <div className="flex-1 p-3 bg-muted rounded-md font-mono text-sm">
                    {createdEmployeeCredentials?.email}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      if (createdEmployeeCredentials?.email) {
                        await navigator.clipboard.writeText(createdEmployeeCredentials.email);
                        setCopiedField('email');
                        setTimeout(() => setCopiedField(null), 2000);
                      }
                    }}
                  >
                    {copiedField === 'email' ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-semibold">Temporary Password</Label>
                <div className="flex items-center gap-2">
                  <div className="flex-1 p-3 bg-muted rounded-md font-mono text-sm">
                    {createdEmployeeCredentials?.password}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      if (createdEmployeeCredentials?.password) {
                        await navigator.clipboard.writeText(createdEmployeeCredentials.password);
                        setCopiedField('password');
                        setTimeout(() => setCopiedField(null), 2000);
                      }
                    }}
                  >
                    {copiedField === 'password' ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button 
              onClick={() => {
                setShowCredentialsDialog(false);
                setCreatedEmployeeCredentials(null);
                toast({
                  title: "Employee Created",
                  description: "Employee has been added successfully. Credentials have been displayed.",
                });
              }}
            >
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
