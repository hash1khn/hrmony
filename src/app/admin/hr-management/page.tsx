"use client";

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from "framer-motion";
import CountUp from "react-countup";
import { ShieldPlus, Users, Settings, Plus, Edit, Trash2, Mail, Phone, Calendar, UserPlus, Upload, Search, Download, Eye, MoreHorizontal, Building2, CalendarPlus, Clock, TrendingUp, TrendingDown, AlertTriangle, Copy, Check, Save, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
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
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types/auth.types';
import { useTheme } from '@/hooks/useTheme';
import EmployeeManagement from '@/components/EmployeeManagement';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchHRManagers, createHRManager, updateHRManager, deleteHRManager, setSelectedHRManager, setFilters as setHRManagerFilters, clearFilters as clearHRManagerFilters } from '@/store/slices/hrManagersSlice';
import { fetchEmployees, bulkImportEmployees } from '@/store/slices/employeesSlice';
import { EMPLOYEE_IMPORT_CSV_TEMPLATE } from '@/lib/csvEmployeeImport';
import { fetchDepartments } from '@/store/slices/organizationSlice';

export default function HRManagement() {
  const { user } = useAuth();
  const { theme, themeClasses, cssVariables, role } = useTheme();
  const { toast } = useToast();
  const dispatch = useAppDispatch();
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState("managers");
  const actionHandled = useRef(false);
  
  // Redux state for HR Managers
  const { hrManagers, isLoading: hrManagersLoading, error: hrManagersError, totalCount: hrManagersTotal, currentPage: hrManagersPage, pageSize: hrManagersPageSize } = useAppSelector((state) => state.hrManagers);
  const selectedHRManager = useAppSelector((state) => state.hrManagers.selectedHRManager);
  
  // Fetch departments from Redux
  const fetchedDepartments = useAppSelector((state) => state.organization.departments) ?? [];
  const isLoadingDepartments = useAppSelector((state) => state.organization.isLoading);

  useEffect(() => {
    dispatch(fetchDepartments({ page: 1, limit: 100 }));
  }, [dispatch]);

  const { currentPage: empPage, pageSize: empPageSize, filters: empFilters } = useAppSelector(
    (state) => state.employees,
  );

  const departmentNameToId = useMemo(() => {
    const m: Record<string, number> = {};
    for (const d of fetchedDepartments) {
      m[d.name.trim().toLowerCase()] = d.id;
    }
    return m;
  }, [fetchedDepartments]);
  
  // Local UI state
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [bulkImportFile, setBulkImportFile] = useState<File | null>(null);
  const [bulkImportWorking, setBulkImportWorking] = useState(false);
  const [showCredentialsDialog, setShowCredentialsDialog] = useState(false);
  const [showEditManagerDialog, setShowEditManagerDialog] = useState(false);
  const [editManagerForm, setEditManagerForm] = useState<{ department_id: string; status: 'Active' | 'Inactive' }>({
    department_id: '',
    status: 'Active',
  });
  const [isUpdatingManager, setIsUpdatingManager] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [createdHRManagerCredentials, setCreatedHRManagerCredentials] = useState<{
    email: string;
    password: string;
    name: string;
  } | null>(null);

  // Load HR Managers on mount and when filters change
  useEffect(() => {
    dispatch(fetchHRManagers({
      page: hrManagersPage,
      pageSize: hrManagersPageSize,
    }));
  }, [dispatch, hrManagersPage, hrManagersPageSize]);

  // Handle URL query params: ?tab=employees&action=add
  useEffect(() => {
    if (actionHandled.current) return;
    const tab = searchParams.get('tab');
    const action = searchParams.get('action');
    if (tab === 'employees') {
      setActiveTab('employees');
      if (action === 'add') {
        actionHandled.current = true;
        // Dispatch custom event after a short tick so EmployeeManagement has mounted
        setTimeout(() => {
          window.dispatchEvent(new Event('openAddEmployeeModal'));
        }, 200);
      }
    }
  }, [searchParams]);

  const [newHRManager, setNewHRManager] = useState({

    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    department_id: '',
    position: 'HR Manager',
    salary: '',
    hire_date: new Date().toISOString().split('T')[0],
  });

  // Security: Only allow Admin access
  if (user?.role !== UserRole.ADMIN) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="p-8 text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h1>
          <p className="text-gray-600">You don&apos;t have permission to access this page.</p>
        </Card>
      </div>
    );
  }

  const isAdmin = true; // Only admins can reach this point

  const availablePermissions = [
    { id: 'employees', name: 'Employee Management', description: 'Add, edit, and manage employees' },
    { id: 'leaves', name: 'Leave Management', description: 'Approve and manage leave requests' },
    { id: 'attendance', name: 'Attendance Tracking', description: 'View and manage attendance records' },
    { id: 'payroll', name: 'Payroll Management', description: 'Process and approve payroll' },
    { id: 'reports', name: 'Reports & Analytics', description: 'Access to reports and analytics' },
    { id: 'announcements', name: 'Announcements', description: 'Create and manage announcements' },
    { id: 'recruitment', name: 'Recruitment', description: 'Manage job postings and applications' }
  ];

  const hrDepartments = ['Human Resources', 'Operations', 'Finance', 'Engineering', 'Marketing', 'Sales'];

  const departments = [
    "All",
    "Engineering",
    "Design",
    "Sales",
    "Marketing",
    "HR",
    "Finance",
  ];
  const statuses = ["All", "Active", "Inactive", "On Leave"];

  const handleCreateHRManager = async () => {
    if (!newHRManager.first_name || !newHRManager.last_name || !newHRManager.email) {
      toast({
        title: "Error",
        description: "Please fill in all required fields (First Name, Last Name, and Email).",
        variant: "destructive",
      });
      return;
    }

    if (!newHRManager.department_id) {
      toast({
        title: "Error",
        description: "Please select a department.",
        variant: "destructive",
      });
      return;
    }

    try {
      const hrManagerData: any = {
        email: newHRManager.email,
        first_name: newHRManager.first_name,
        last_name: newHRManager.last_name,
        role: 'hr_manager',
        department_id: parseInt(newHRManager.department_id),
        position: newHRManager.position,
        hire_date: new Date().toISOString().split('T')[0],
        employment_status: 'employed',
        ismanager: false,
      };

      // Only add optional fields if they have values
      if (newHRManager.phone && newHRManager.phone.trim() !== '') {
        hrManagerData.phone = newHRManager.phone;
      }
      if (newHRManager.salary && newHRManager.salary.trim() !== '') {
        hrManagerData.salary = parseFloat(newHRManager.salary);
      }

      console.log('Creating HR manager with:', JSON.stringify(hrManagerData, null, 2));
      const result: any = await dispatch(createHRManager(hrManagerData)).unwrap();

      console.log('HR Manager created successfully:', result);

      // Store credentials if temporary password is provided
      if (result.temporaryPassword) {
        setCreatedHRManagerCredentials({
          email: result.email || newHRManager.email,
          password: result.temporaryPassword,
          name: `${newHRManager.first_name} ${newHRManager.last_name}`.trim(),
        });
        setShowCredentialsDialog(true);
      } else {
        // If no password, show success toast
        toast({
          title: "HR Manager Created",
          description: `${newHRManager.first_name} ${newHRManager.last_name} has been added as an HR Manager successfully.`,
        });
      }

      setNewHRManager({ first_name: '', last_name: '', email: '', phone: '', department_id: '', position: 'HR Manager', salary: '', hire_date: new Date().toISOString().split('T')[0] });
      setShowCreateForm(false);
      
      // Refresh the list
      dispatch(fetchHRManagers({ page: hrManagersPage, pageSize: hrManagersPageSize }));
    } catch (error: any) {
      console.error('Create HR manager error:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to create HR Manager",
        variant: "destructive",
      });
    }
  };


  const getPermissionBadgeColor = (permission: string) => {
    const colors: Record<string, string> = {
      employees: 'bg-blue-500/20 text-blue-700',
      leaves: 'bg-green-500/20 text-green-700',
      attendance: 'bg-orange-500/20 text-orange-700',
      payroll: 'bg-purple-500/20 text-purple-700',
      reports: 'bg-indigo-500/20 text-indigo-700',
      announcements: 'bg-pink-500/20 text-pink-700',
      recruitment: 'bg-cyan-500/20 text-cyan-700'
    };
    return colors[permission] || 'bg-gray-500/20 text-gray-700';
  };

  const downloadEmployeeImportTemplate = () => {
    const blob = new Blob([EMPLOYEE_IMPORT_CSV_TEMPLATE], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'employee_import_template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const runBulkImportFromHeader = async (file: File) => {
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
      dispatch(
        fetchEmployees({
          page: empPage,
          pageSize: empPageSize,
          filters: empFilters,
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

  return (
    <div className="space-y-8" style={cssVariables}>
      {/* Header - Role-based title and description */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className={`text-3xl font-bold ${themeClasses.primaryText}`}>
            HR Management & Employee Management
          </h1>
          <p className="text-foreground/70 mt-2">
            Manage HR Managers and employees with full administrative control
          </p>
        </div>
        <div className="flex gap-3">
          {/* Employee Management Buttons */}
          <Button variant="outline" onClick={() => setShowBulkImport(true)} className={themeClasses.secondaryButton}>
            <Upload className="w-4 h-4 mr-2" />
            Bulk Import
          </Button>
          
          {/* Add Employee Button */}
          <Button onClick={() => {
            // Switch to employees tab first
            setActiveTab("employees");
            // Trigger the add employee modal in EmployeeManagement component
            // Tiny delay to ensure Tab content is rendered if it wasn't
            setTimeout(() => {
              const event = new CustomEvent('openAddEmployeeModal');
              window.dispatchEvent(event);
            }, 50);
          }} className={themeClasses.primaryButton}>
            <UserPlus className="w-4 h-4 mr-2" />
            Add Employee
          </Button>
          
          {/* HR Manager Creation */}
          <Button onClick={() => setShowCreateForm(true)} className={themeClasses.primaryButton}>
            <Plus className="w-4 h-4 mr-2" />
            Create HR Manager
          </Button>
        </div>
      </div>

      {/* Stats Cards - Admin HR Manager stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card className={`frosted-glass ${themeClasses.gradientCard}`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 ${theme.primary}/20 rounded-full flex items-center justify-center`}>
                    <ShieldPlus className={`w-6 h-6 ${themeClasses.primaryIcon}`} />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">{hrManagers.length}</p>
                    <p className="text-sm text-foreground/70">Total HR Managers</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className={`frosted-glass ${themeClasses.gradientCard}`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 ${theme.secondaryColor}/20 rounded-full flex items-center justify-center`}>
                    <Users className={`w-6 h-6 ${themeClasses.primaryIcon}`} />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">
                      {hrManagers.filter(m => m.status === 'Active').length}
                    </p>
                    <p className="text-sm text-foreground/70">Active Managers</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className={`frosted-glass ${themeClasses.gradientCard}`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 ${theme.accentColor}/20 rounded-full flex items-center justify-center`}>
                    <Settings className={`w-6 h-6 ${themeClasses.primaryIcon}`} />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">
                      {hrManagers.filter(m => m.status === 'Inactive').length}
                    </p>
                    <p className="text-sm text-foreground/70">Inactive Managers</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className={`frosted-glass ${themeClasses.gradientCard}`}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 ${theme.primaryColor}/20 rounded-full flex items-center justify-center`}>
                    <Calendar className={`w-6 h-6 ${themeClasses.primaryIcon}`} />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">
                      {hrManagers.filter(m => m.lastActive && new Date(m.lastActive) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).length}
                    </p>
                    <p className="text-sm text-foreground/70">Active This Week</p>
                  </div>
                </div>
              </CardContent>
            </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
        >
          <div className="relative">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="managers">HR Managers</TabsTrigger>
              <TabsTrigger value="employees">Employees</TabsTrigger>
            </TabsList>
            
            {/* Animated sliding indicator */}
            <motion.div
              className="absolute bottom-0 left-0 h-0.5 bg-primary rounded-full"
              initial={false}
              animate={{
                x: activeTab === "managers" ? "0%" : "100%",
                width: "50%"
              }}
              transition={{
                type: "spring",
                stiffness: 300,
                damping: 30
              }}
            />
          </div>
        </motion.div>

        {/* HR Managers Tab */}
        <TabsContent value="managers" className="space-y-6">
          {hrManagersError && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{hrManagersError}</AlertDescription>
            </Alert>
          )}
          <motion.div
            key="managers"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
          >
            <Card>
            <CardContent className="p-0">
              {hrManagersLoading && (
                <div className="p-8 text-center">
                  <p className="text-muted-foreground">Loading HR Managers...</p>
                </div>
              )}
              {!hrManagersLoading && (
                <Table>
                  <TableHeader>
                    <TableRow className={`${theme.primary}/20 hover:${theme.primary}/30 rounded-t-lg`}>
                      <TableHead className={`${themeClasses.primaryText} font-semibold rounded-tl-lg`}>Manager ID</TableHead>
                      <TableHead className={`${themeClasses.primaryText} font-semibold`}>Manager</TableHead>
                      <TableHead className={`${themeClasses.primaryText} font-semibold`}>Contact</TableHead>
                      <TableHead className={`${themeClasses.primaryText} font-semibold`}>Department</TableHead>
                      <TableHead className={`${themeClasses.primaryText} font-semibold`}>Status</TableHead>
                      <TableHead className={`text-center ${themeClasses.primaryText} font-semibold`}>View</TableHead>
                      <TableHead className={`text-right ${themeClasses.primaryText} font-semibold rounded-tr-lg`}>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {hrManagers.map((manager) => (
                      <TableRow key={manager.id}>
                        <TableCell>
                          <div className="font-mono text-sm text-muted-foreground">
                            HR{manager.id.toString().padStart(3, '0')}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="w-8 h-8">
                              <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${manager.name}`} />
                              <AvatarFallback className="text-xs">
                                {manager.name.split(' ').map((n: string) => n[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <div className="font-medium">{manager.name}</div>
                              <div className="text-sm text-foreground/70">
                                Last active: {manager.lastActive}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-sm">
                              <Mail className="w-4 h-4" />
                              {manager.email}
                            </div>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Phone className="w-4 h-4" />
                              {manager.phone}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{manager.department}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              manager.status === "Active" 
                                ? "default" 
                                : manager.status === "Inactive"
                                ? "destructive"
                                : "secondary"
                            }
                          >
                            {manager.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => dispatch(setSelectedHRManager(manager))}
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
                              <DropdownMenuItem onClick={() => dispatch(setSelectedHRManager(manager))}>
                                <Eye className="w-4 h-4 mr-2" />
                                View Details
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => {
                                  dispatch(setSelectedHRManager(manager));
                                  setEditManagerForm({
                                    department_id: manager.department_id ? String(manager.department_id) : '',
                                    status: manager.status || 'Active',
                                  });
                                  setShowEditManagerDialog(true);
                                }}
                              >
                                <Edit className="w-4 h-4 mr-2" />
                                Edit Manager
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => {
                                  const headers = ["Name", "Email", "Department", "Status", "Permissions", "Last Active"];
                                  const row = [
                                    manager.name,
                                    manager.email,
                                    manager.department,
                                    manager.status,
                                    (manager.permissions || []).join("; "),
                                    manager.lastActive || "",
                                  ];
                                  const csv = [headers, row]
                                    .map((r) => r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(","))
                                    .join("\n");
                                  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
                                  const url = URL.createObjectURL(blob);
                                  const a = document.createElement("a");
                                  a.href = url;
                                  a.download = `hr-manager-${manager.id}.csv`;
                                  a.click();
                                  URL.revokeObjectURL(url);
                                }}
                              >
                                <Download className="w-4 h-4 mr-2" />
                                Export Data
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                className="text-red-600"
                                onClick={async () => {
                                  if (confirm(`Are you sure you want to delete ${manager.name}?`)) {
                                    try {
                                      await dispatch(deleteHRManager(manager.id)).unwrap();
                                      toast({
                                        title: "HR Manager Deleted",
                                        description: `${manager.name} has been deleted successfully.`,
                                      });
                                      dispatch(fetchHRManagers({ page: hrManagersPage, pageSize: hrManagersPageSize }));
                                    } catch (error: any) {
                                      toast({
                                        title: "Error",
                                        description: error.message || "Failed to delete HR Manager",
                                        variant: "destructive",
                                      });
                                    }
                                  }
                                }}
                              >
                                <Trash2 className="w-4 h-4 mr-2" />
                                Delete Manager
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
          </motion.div>
        </TabsContent>

        {/* Employee Management Tab */}
        <TabsContent value="employees" className="space-y-6">
          <motion.div
            key="employees"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
          >
            <EmployeeManagement showHeader={false} showStats={false} />
          </motion.div>
        </TabsContent>

        {/* Permission Templates Tab - Admin only */}
        {isAdmin && (
          <TabsContent value="permissions" className="space-y-6">
            <Card className="frosted-glass">
              <CardHeader>
                <CardTitle>Permission Templates</CardTitle>
                <CardDescription>Predefined permission sets for different HR roles</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="p-4 border border-white/20 rounded-lg">
                    <h4 className="font-semibold mb-2">Full Access</h4>
                    <p className="text-sm text-foreground/70 mb-3">Complete access to all HR functions</p>
                    <div className="flex flex-wrap gap-1">
                      {availablePermissions.map(permission => (
                        <Badge key={permission.id} className="text-xs">
                          {permission.name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div className="p-4 border border-white/20 rounded-lg">
                    <h4 className="font-semibold mb-2">Employee Management</h4>
                    <p className="text-sm text-foreground/70 mb-3">Focus on employee lifecycle management</p>
                    <div className="flex flex-wrap gap-1">
                      <Badge className="text-xs">Employee Management</Badge>
                      <Badge className="text-xs">Leave Management</Badge>
                      <Badge className="text-xs">Attendance Tracking</Badge>
                    </div>
                  </div>
                  <div className="p-4 border border-white/20 rounded-lg">
                    <h4 className="font-semibold mb-2">Payroll Specialist</h4>
                    <p className="text-sm text-foreground/70 mb-3">Payroll and financial management</p>
                    <div className="flex flex-wrap gap-1">
                      <Badge className="text-xs">Employee Management</Badge>
                      <Badge className="text-xs">Payroll Management</Badge>
                      <Badge className="text-xs">Reports & Analytics</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        )}

      </Tabs>

      {/* Create HR Manager Dialog - Admin only */}
      <Dialog open={showCreateForm} onOpenChange={setShowCreateForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShieldPlus className="w-5 h-5" />
              Create New HR Manager
            </DialogTitle>
            <DialogDescription>Add a new HR Manager to the system</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="first_name">First Name *</Label>
                <Input
                  id="first_name"
                  value={newHRManager.first_name}
                  onChange={(e) => setNewHRManager({...newHRManager, first_name: e.target.value})}
                  placeholder="Enter first name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="last_name">Last Name *</Label>
                <Input
                  id="last_name"
                  value={newHRManager.last_name}
                  onChange={(e) => setNewHRManager({...newHRManager, last_name: e.target.value})}
                  placeholder="Enter last name"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                value={newHRManager.email}
                onChange={(e) => setNewHRManager({...newHRManager, email: e.target.value})}
                placeholder="Enter email address"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="department_id">Department *</Label>
                <select
                  id="department_id"
                  className="w-full px-3 py-2 border border-input rounded-md bg-background"
                  value={newHRManager.department_id}
                  onChange={(e) => setNewHRManager({...newHRManager, department_id: e.target.value})}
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
                  value={newHRManager.position}
                  onChange={(e) => setNewHRManager({...newHRManager, position: e.target.value})}
                  placeholder="HR Manager"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  value={newHRManager.phone}
                  onChange={(e) => setNewHRManager({...newHRManager, phone: e.target.value})}
                  placeholder="Enter phone number"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="salary">Salary</Label>
                <Input
                  id="salary"
                  type="number"
                  value={newHRManager.salary}
                  onChange={(e) => setNewHRManager({...newHRManager, salary: e.target.value})}
                  placeholder="50000"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="hire_date">Hire Date</Label>
              <Input
                id="hire_date"
                type="date"
                value={newHRManager.hire_date}
                onChange={(e) => setNewHRManager({...newHRManager, hire_date: e.target.value})}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowCreateForm(false)}
            >
              Cancel
            </Button>
            <Button onClick={handleCreateHRManager} disabled={hrManagersLoading}>
              {hrManagersLoading ? 'Creating...' : 'Create HR Manager'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bulk Import Dialog - Available to both Admin and HR Manager */}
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
              <Label htmlFor="admin-bulk-import-file">Select CSV</Label>
              <Input
                id="admin-bulk-import-file"
                type="file"
                accept=".csv,text/csv"
                disabled={bulkImportWorking}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  setBulkImportFile(f ?? null);
                }}
              />
            </div>
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                Required: email and name (column <code className="text-xs">name</code> or{' '}
                <code className="text-xs">first_name</code> / <code className="text-xs">last_name</code>).
                Optional: department_id or department name, position, salary, hire_date, user_role.
              </AlertDescription>
            </Alert>
            <div className="p-4 bg-muted/50 rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">
                Download the template (set department_id to a real department in your organization):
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
              onClick={() => bulkImportFile && runBulkImportFromHeader(bulkImportFile)}
              disabled={!bulkImportFile || bulkImportWorking}
            >
              {bulkImportWorking ? 'Importing…' : 'Upload & Import'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* HR Manager Credentials Dialog */}
      <Dialog open={showCredentialsDialog} onOpenChange={setShowCredentialsDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShieldPlus className="w-5 h-5" />
              HR Manager Created Successfully
            </DialogTitle>
            <DialogDescription>
              Please share these credentials with the HR Manager. They will need to change their password on first login.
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
                <Label className="text-sm font-semibold">HR Manager Name</Label>
                <div className="p-3 bg-muted rounded-md">
                  <p className="font-medium">{createdHRManagerCredentials?.name}</p>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-semibold">Email</Label>
                <div className="flex items-center gap-2">
                  <div className="flex-1 p-3 bg-muted rounded-md font-mono text-sm">
                    {createdHRManagerCredentials?.email}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      if (createdHRManagerCredentials?.email) {
                        await navigator.clipboard.writeText(createdHRManagerCredentials.email);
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
                    {createdHRManagerCredentials?.password}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      if (createdHRManagerCredentials?.password) {
                        await navigator.clipboard.writeText(createdHRManagerCredentials.password);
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
                setCreatedHRManagerCredentials(null);
                toast({
                  title: "HR Manager Created",
                  description: "HR Manager has been added successfully. Credentials have been displayed.",
                });
              }}
            >
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit HR Manager Dialog */}
      <Dialog open={showEditManagerDialog} onOpenChange={(open) => {
        setShowEditManagerDialog(open);
        if (!open) {
          setIsUpdatingManager(false);
        }
      }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit className={`w-5 h-5 ${themeClasses.primaryIcon}`} />
              Edit HR Manager
            </DialogTitle>
            <DialogDescription>
              Update HR manager details. Name and email are managed from the user account.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input value={selectedHRManager?.name || ''} disabled />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input value={selectedHRManager?.email || ''} disabled />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-manager-department">Department</Label>
              <Select
                value={editManagerForm.department_id}
                onValueChange={(value) => setEditManagerForm((prev) => ({ ...prev, department_id: value }))}
                disabled={isLoadingDepartments}
              >
                <SelectTrigger id="edit-manager-department">
                  <SelectValue placeholder={isLoadingDepartments ? "Loading departments..." : "Select department"} />
                </SelectTrigger>
                <SelectContent>
                  {fetchedDepartments.map((dept: any) => (
                    <SelectItem key={dept.id} value={String(dept.id)}>
                      {dept.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-manager-status">Status</Label>
              <Select
                value={editManagerForm.status}
                onValueChange={(value) => setEditManagerForm((prev) => ({ ...prev, status: value as 'Active' | 'Inactive' }))}
              >
                <SelectTrigger id="edit-manager-status">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowEditManagerDialog(false)}
              disabled={isUpdatingManager}
            >
              Cancel
            </Button>
            <Button
              onClick={async () => {
                if (!selectedHRManager) return;
                if (!editManagerForm.status) {
                  toast({ title: "Validation error", description: "Status is required.", variant: "destructive" });
                  return;
                }
                setIsUpdatingManager(true);
                try {
                  await dispatch(updateHRManager({
                    id: selectedHRManager.id,
                    data: {
                      department_id: editManagerForm.department_id ? Number(editManagerForm.department_id) : undefined,
                      status: editManagerForm.status,
                    },
                  })).unwrap();
                  toast({
                    title: "HR Manager Updated",
                    description: `${selectedHRManager.name} has been updated successfully.`,
                  });
                  setShowEditManagerDialog(false);
                  dispatch(fetchHRManagers({ page: hrManagersPage, pageSize: hrManagersPageSize }));
                } catch (error: any) {
                  toast({
                    title: "Error",
                    description: error?.message || "Failed to update HR Manager",
                    variant: "destructive",
                  });
                } finally {
                  setIsUpdatingManager(false);
                }
              }}
              disabled={isUpdatingManager}
            >
              {isUpdatingManager ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}