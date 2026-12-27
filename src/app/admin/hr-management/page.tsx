"use client";

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';

import { ShieldPlus, Plus, Edit, Trash2, Mail, Phone, UserPlus, Upload, Download, Eye, MoreHorizontal, AlertTriangle, Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { StatTile } from '@/components/StatTile';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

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

import { useToast } from '@/components/ui/use-toast';
import { useConfirm } from '@/components/ui/confirm-provider';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types/auth.types';

import EmployeeManagement from '@/components/EmployeeManagement';
import EditHRManagerDialog from '@/components/hr/EditHRManagerDialog';
import { HRManager } from '@/types/hrManager.types';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useSubmitLock } from '@/hooks/useSubmitLock';
import { fetchHRManagers, createHRManager, deleteHRManager } from '@/store/slices/hrManagersSlice';
import { fetchEmployees, bulkImportEmployees } from '@/store/slices/employeesSlice';
import { EMPLOYEE_IMPORT_CSV_TEMPLATE } from '@/lib/csvEmployeeImport';
import { fetchDepartments } from '@/store/slices/organizationSlice';
import { formatDateOnly } from '@/lib/dateUtils';
import { StatusBadge } from '@/components/StatusBadge';

export default function HRManagement() {
  const { user } = useAuth();
  const role = useAuth().user?.role;
  const confirm = useConfirm();
  const { toast } = useToast();
  const dispatch = useAppDispatch();
  const searchParams = useSearchParams();
  const submitLock = useSubmitLock();
  const [activeTab, setActiveTab] = useState("managers");
  const actionHandled = useRef(false);
  
  // Redux state for HR Managers
  const { hrManagers, isLoading: hrManagersLoading, error: hrManagersError, totalCount: hrManagersTotal, currentPage: hrManagersPage, pageSize: hrManagersPageSize } = useAppSelector((state) => state.hrManagers);
  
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
  const [editingManager, setEditingManager] = useState<HRManager | null>(null);
  const [bulkImportFile, setBulkImportFile] = useState<File | null>(null);
  const [bulkImportWorking, setBulkImportWorking] = useState(false);
  const [showCredentialsDialog, setShowCredentialsDialog] = useState(false);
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
    <div className="space-y-8">
      {/* Header - Role-based title and description */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">
            HR Management & Employee Management
          </h1>
          <p className="text-foreground/70 mt-2">
            Manage HR Managers and employees with full administrative control
          </p>
        </div>
        <div className="flex gap-3">
          {/* Employee Management Buttons */}
          <Button variant="outline" onClick={() => setShowBulkImport(true)}>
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
          }}>
            <UserPlus className="w-4 h-4 mr-2" />
            Add Employee
          </Button>
          
          {/* HR Manager Creation */}
          <Button onClick={() => setShowCreateForm(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Create HR Manager
          </Button>
        </div>
      </div>

      {/* HR manager counts */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
        <StatTile label="HR managers" value={hrManagers.length} />
        <StatTile label="Active" value={hrManagers.filter(m => m.status === 'Active').length} />
        <StatTile label="Inactive" value={hrManagers.filter(m => m.status === 'Inactive').length} />
        <StatTile label="Active this week" value={hrManagers.filter(m => m.lastActive && new Date(m.lastActive) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).length} />
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <div
        >
          <div className="relative">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="managers">HR Managers</TabsTrigger>
              <TabsTrigger value="employees">Employees</TabsTrigger>
            </TabsList>
            
            {/* Animated sliding indicator */}
            <div
              className="absolute bottom-0 left-0 h-0.5 bg-primary rounded-full"
            />
          </div>
        </div>

        {/* HR Managers Tab */}
        <TabsContent value="managers" className="space-y-6">
          {hrManagersError && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{hrManagersError}</AlertDescription>
            </Alert>
          )}
          <div
            key="managers"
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
                    <TableRow className="bg-primary/20 hover:bg-primary/30 rounded-t-lg">
                      <TableHead className="text-primary font-semibold rounded-tl-lg">Manager ID</TableHead>
                      <TableHead className="text-primary font-semibold">Manager</TableHead>
                      <TableHead className="text-primary font-semibold">Contact</TableHead>
                      <TableHead className="text-primary font-semibold">Department</TableHead>
                      <TableHead className="text-primary font-semibold">Status</TableHead>
                      <TableHead className="text-center text-primary font-semibold">View</TableHead>
                      <TableHead className="text-right text-primary font-semibold rounded-tr-lg">Actions</TableHead>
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
                              <AvatarImage src={manager.avatar} alt="" />
                              <AvatarFallback className="text-xs">
                                {manager.name.split(' ').map((n: string) => n[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <div className="font-medium">{manager.name}</div>
                              <div className="text-sm text-foreground/70">
                                Last active: {formatDateOnly(manager.lastActive)}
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
                          <StatusBadge status={manager.status} />
                        </TableCell>
                        <TableCell className="text-center">
                          <Button asChild variant="ghost" size="sm" className="hover:bg-primary/10">
                            <Link href={`/hr-manager/employees/${manager.id}`} aria-label={`View ${manager.name}`}>
                              <Eye className="w-4 h-4 text-primary" />
                            </Link>
                          </Button>
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm" aria-label={`Actions for ${manager.name}`}>
                                <MoreHorizontal className="w-4 h-4" aria-hidden="true" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem asChild>
                                <Link href={`/hr-manager/employees/${manager.id}`}>
                                  <Eye className="w-4 h-4 mr-2" />
                                  View Details
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => setEditingManager(manager)}>
                                <Edit className="w-4 h-4 mr-2" />
                                Edit Manager
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem 
                                className="text-red-600"
                                onClick={async () => {
                                  if (await confirm({ title: `Delete ${manager.name}?`, description: "This cannot be undone.", confirmLabel: "Delete manager" })) {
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
          </div>
        </TabsContent>

        {/* Employee Management Tab */}
        <TabsContent value="employees" className="space-y-6">
          <div
            key="employees"
          >
            <EmployeeManagement showHeader={false} showStats={false} />
          </div>
        </TabsContent>

        {/* Permission Templates Tab - Admin only */}
        {isAdmin && (
          <TabsContent value="permissions" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Permission Templates</CardTitle>
                <CardDescription>Predefined permission sets for different HR roles</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="p-4 border rounded-lg">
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
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-semibold mb-2">Employee Management</h4>
                    <p className="text-sm text-foreground/70 mb-3">Focus on employee lifecycle management</p>
                    <div className="flex flex-wrap gap-1">
                      <Badge className="text-xs">Employee Management</Badge>
                      <Badge className="text-xs">Leave Management</Badge>
                      <Badge className="text-xs">Attendance Tracking</Badge>
                    </div>
                  </div>
                  <div className="p-4 border rounded-lg">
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
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
            <Button onClick={() => submitLock.run(handleCreateHRManager)} disabled={submitLock.pending || hrManagersLoading}>
              {hrManagersLoading ? 'Creating...' : 'Create HR Manager'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <EditHRManagerDialog manager={editingManager} departments={fetchedDepartments} onClose={() => setEditingManager(null)} />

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
                <p className="text-sm font-semibold">HR Manager Name</p>
                <div className="p-3 bg-muted rounded-md">
                  <p className="font-medium">{createdHRManagerCredentials?.name}</p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-semibold">Email</p>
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
                <p className="text-sm font-semibold">Temporary Password</p>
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
    </div>
  );
}