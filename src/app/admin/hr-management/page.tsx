"use client";

import React, { useState } from 'react';
import { motion } from "framer-motion";
import CountUp from "react-countup";
import { ShieldPlus, Users, Settings, Plus, Edit, Trash2, Mail, Phone, Calendar, UserPlus, Upload, Search, Download, Eye, MoreHorizontal, Building2, CalendarPlus, Clock, TrendingUp, TrendingDown, AlertTriangle } from 'lucide-react';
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
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types/auth.types';
import { useTheme } from '@/hooks/useTheme';
import EmployeeManagement from '@/components/EmployeeManagement';
import { apiClient } from '@/lib/api';
import { Department, CreateDepartmentDto } from '@/types/department.types';

export default function HRManagement() {
  const { user } = useAuth();
  const { theme, themeClasses, cssVariables, role } = useTheme();
  const { toast } = useToast();
  
  // Security: Only allow Admin access
  if (user?.role !== UserRole.ADMIN) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="p-8 text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h1>
          <p className="text-gray-600">You don't have permission to access this page.</p>
        </Card>
      </div>
    );
  }
  
  const isAdmin = true; // Only admins can reach this point
  // HR Manager Management State (Admin only)
  const [hrManagers, setHrManagers] = useState([
    {
      id: 1,
      name: 'Sarah Johnson',
      email: 'sarah.johnson@acme.com',
      phone: '+1 (555) 123-4567',
      department: 'Human Resources',
      status: 'Active',
      permissions: ['employees', 'leaves', 'attendance', 'payroll'],
      lastActive: '2024-01-15',
      createdBy: 'Admin'
    },
    {
      id: 2,
      name: 'Michael Chen',
      email: 'michael.chen@acme.com',
      phone: '+1 (555) 234-5678',
      department: 'Operations',
      status: 'Active',
      permissions: ['employees', 'leaves', 'attendance'],
      lastActive: '2024-01-14',
      createdBy: 'Admin'
    },
    {
      id: 3,
      name: 'Lisa Rodriguez',
      email: 'lisa.rodriguez@acme.com',
      phone: '+1 (555) 345-6789',
      department: 'Finance',
      status: 'Inactive',
      permissions: ['employees', 'payroll'],
      lastActive: '2024-01-10',
      createdBy: 'Admin'
    }
  ]);

  // Employee Management State
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [showAddEmployee, setShowAddEmployee] = useState(false);
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);
  const [showProfileDrawer, setShowProfileDrawer] = useState(false);

  const employees = [
    {
      id: 1,
      employeeId: "EMP001",
      name: "John Doe",
      email: "john@company.com",
      department: "Engineering",
      role: "Senior Developer",
      status: "Active",
      salary: 75000,
      hireDate: "2022-01-15",
      manager: "Sarah Johnson",
      outgoing: false,
    },
    {
      id: 2,
      employeeId: "EMP002",
      name: "Jane Smith",
      email: "jane@company.com",
      department: "Design",
      role: "UI/UX Designer",
      status: "Active",
      salary: 65000,
      hireDate: "2022-03-20",
      manager: "Mike Davis",
      outgoing: false,
    },
    {
      id: 3,
      employeeId: "EMP003",
      name: "Bob Wilson",
      email: "bob@company.com",
      department: "Sales",
      role: "Sales Manager",
      status: "Active",
      salary: 80000,
      hireDate: "2021-11-10",
      manager: "Lisa Wilson",
      outgoing: false,
    },
    {
      id: 4,
      employeeId: "EMP004",
      name: "Alice Brown",
      email: "alice@company.com",
      department: "Marketing",
      role: "Marketing Lead",
      status: "Active",
      salary: 70000,
      hireDate: "2022-05-01",
      manager: "Robert Brown",
      outgoing: false,
    },
    {
      id: 5,
      employeeId: "EMP005",
      name: "David Lee",
      email: "david@company.com",
      department: "Engineering",
      role: "Junior Developer",
      status: "On Leave",
      salary: 55000,
      hireDate: "2023-02-15",
      manager: "Sarah Johnson",
      outgoing: false,
    },
    {
      id: 6,
      employeeId: "EMP006",
      name: "Karen Hall",
      email: "karen@company.com",
      department: "Engineering",
      role: "Backend Developer",
      status: "Inactive",
      salary: 68000,
      hireDate: "2021-09-10",
      manager: "Sarah Johnson",
      outgoing: true,
    },
  ];

  const [newHRManager, setNewHRManager] = useState({
    name: '',
    email: '',
    phone: '',
    department: '',
    permissions: [] as string[]
  });

  const [selectedManager, setSelectedManager] = useState<{ 
    id: number; 
    name: string; 
    email: string; 
    phone: string; 
    department: string; 
    status: string; 
    permissions: string[]; 
    lastActive: string; 
    createdBy: string; 
  } | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);

  // Department Management State
  const [departments, setDepartments] = useState<Department[]>([]);
  const [showAddDepartment, setShowAddDepartment] = useState(false);
  const [isLoadingDepartments, setIsLoadingDepartments] = useState(false);
  const [newDepartment, setNewDepartment] = useState<CreateDepartmentDto>({
    name: '',
    description: '',
    organization_id: 1 // Default organization ID - should be dynamic based on user's organization
  });

  // Employee filtering logic
  const filteredEmployees = employees.filter((employee) => {
    const matchesSearch =
      employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employee.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      employee.department.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDepartment =
      selectedDepartment === "" ||
      selectedDepartment === "All" ||
      employee.department === selectedDepartment;
    const matchesStatus =
      selectedStatus === "" ||
      selectedStatus === "All" ||
      employee.status === selectedStatus;

    return matchesSearch && matchesDepartment && matchesStatus;
  });

  // Employee statistics
  const totalEmployees = employees.length;
  const activeEmployees = employees.filter((e) => e.status === "Active").length;
  const onLeave = employees.filter((e) => e.status === "On Leave").length;
  const newThisMonth = employees.filter(
    (e) => new Date(e.hireDate).getMonth() === new Date().getMonth()
  ).length;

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

  const departmentOptions = [
    "All",
    "Engineering",
    "Design",
    "Sales",
    "Marketing",
    "HR",
    "Finance",
  ];
  const statuses = ["All", "Active", "Inactive", "On Leave"];

  const addHRManager = () => {
    if (newHRManager.name && newHRManager.email) {
      const manager = {
        id: hrManagers.length + 1,
        ...newHRManager,
        status: 'Active',
        lastActive: new Date().toISOString().split('T')[0],
        createdBy: 'Admin'
      };
      setHrManagers([...hrManagers, manager]);
      setNewHRManager({ name: '', email: '', phone: '', department: '', permissions: [] });
      setShowCreateForm(false);
      toast({
        title: "HR Manager Created",
        description: `${newHRManager.name} has been added as an HR Manager successfully.`,
      });
    } else {
      toast({
        title: "Error",
        description: "Please fill in all required fields (Name and Email).",
      });
    }
  };

  const togglePermission = (permissionId: string) => {
    setNewHRManager(prev => ({
      ...prev,
      permissions: prev.permissions.includes(permissionId)
        ? prev.permissions.filter(p => p !== permissionId)
        : [...prev.permissions, permissionId]
    }));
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

  // Department Management Functions
  const fetchDepartments = async () => {
    try {
      setIsLoadingDepartments(true);
      const response = await apiClient.getDepartments();
      if (response.data) {
        setDepartments(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch departments:', error);
      toast({
        title: "Error",
        description: "Failed to load departments. Please try again.",
      });
    } finally {
      setIsLoadingDepartments(false);
    }
  };

  const createDepartment = async () => {
    try {
      if (!newDepartment.name.trim()) {
        toast({
          title: "Error",
          description: "Department name is required.",
        });
        return;
      }

      const response = await apiClient.createDepartment(newDepartment);
      if (response.data) {
        setDepartments(prev => [response.data, ...prev]);
        setNewDepartment({ name: '', description: '', organization_id: 1 });
        setShowAddDepartment(false);
        toast({
          title: "Department Created",
          description: `${newDepartment.name} has been created successfully.`,
        });
      }
    } catch (error: any) {
      console.error('Failed to create department:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to create department. Please try again.",
      });
    }
  };

  // Load departments on component mount
  React.useEffect(() => {
    fetchDepartments();
  }, []);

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
          <Button onClick={() => setShowAddEmployee(true)} className={themeClasses.primaryButton}>
            <UserPlus className="w-4 h-4 mr-2" />
            Add Employee
          </Button>
          
          {/* Department Management */}
          <Button onClick={() => setShowAddDepartment(true)} className={themeClasses.primaryButton}>
            <Building2 className="w-4 h-4 mr-2" />
            Add Department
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
                      {hrManagers.filter(m => new Date(m.lastActive) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).length}
                    </p>
                    <p className="text-sm text-foreground/70">Active This Week</p>
                  </div>
                </div>
              </CardContent>
            </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="managers" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="managers">HR Managers</TabsTrigger>
          <TabsTrigger value="departments">Departments</TabsTrigger>
          <TabsTrigger value="employees">Employees</TabsTrigger>
        </TabsList>

        {/* HR Managers Tab */}
        <TabsContent value="managers" className="space-y-6">
            <Card className="frosted-glass">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShieldPlus className="w-5 h-5" />
                  HR Manager Accounts
                </CardTitle>
                <CardDescription>Manage HR Manager accounts and their permissions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Manager</TableHead>
                        <TableHead>Contact</TableHead>
                        <TableHead>Department</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Permissions</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {hrManagers.map((manager) => (
                        <TableRow key={manager.id}>
                          <TableCell className="font-medium">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
                                <ShieldPlus className="w-4 h-4 text-primary" />
                              </div>
                              <div>
                                <div className="font-medium">{manager.name}</div>
                                <div className="text-sm text-muted-foreground">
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
                            <Badge variant={manager.status === 'Active' ? 'default' : 'secondary'}>
                              {manager.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1 max-w-xs">
                              {manager.permissions.slice(0, 2).map((permission) => (
                                <Badge key={permission} variant="secondary" className="text-xs">
                                  {availablePermissions.find(p => p.id === permission)?.name || permission}
                                </Badge>
                              ))}
                              {manager.permissions.length > 2 && (
                                <Badge variant="outline" className="text-xs">
                                  +{manager.permissions.length - 2} more
                                </Badge>
                              )}
                            </div>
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
                                <DropdownMenuItem onClick={() => setSelectedManager(manager)}>
                                  <Edit className="mr-2 h-4 w-4" />
                                  Edit Manager
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                  <Eye className="mr-2 h-4 w-4" />
                                  View Details
                                </DropdownMenuItem>
                                <DropdownMenuItem className="text-red-600">
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  Delete Manager
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

        {/* Departments Tab */}
        <TabsContent value="departments" className="space-y-6">
          <Card className="frosted-glass">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="w-5 h-5" />
                Department Management
              </CardTitle>
              <CardDescription>Manage organizational departments and their details</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingDepartments ? (
                <div className="flex items-center justify-center py-8">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-muted-foreground">Loading departments...</p>
                  </div>
                </div>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Department Name</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Employees</TableHead>
                        <TableHead>Jobs</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {departments.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                            No departments found. Create your first department to get started.
                          </TableCell>
                        </TableRow>
                      ) : (
                        departments.map((department) => (
                          <TableRow key={department.id}>
                            <TableCell className="font-medium">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
                                  <Building2 className="w-4 h-4 text-primary" />
                                </div>
                                <div>
                                  <div className="font-medium">{department.name}</div>
                                  {department.organizations && (
                                    <div className="text-sm text-muted-foreground">
                                      {department.organizations.name}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="max-w-xs truncate">
                                {department.description || 'No description'}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">
                                {department._count?.employees || 0} employees
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">
                                {department._count?.jobs || 0} jobs
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="text-sm text-muted-foreground">
                                {new Date(department.created_at).toLocaleDateString()}
                              </div>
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
                                  <DropdownMenuItem>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Edit Department
                                  </DropdownMenuItem>
                                  <DropdownMenuItem>
                                    <Eye className="mr-2 h-4 w-4" />
                                    View Details
                                  </DropdownMenuItem>
                                  <DropdownMenuItem className="text-red-600">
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
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Employee Management Tab */}
        <TabsContent value="employees" className="space-y-6">
          <EmployeeManagement showHeader={false} showStats={false} />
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
            <DialogDescription>Add a new HR Manager with specific permissions</DialogDescription>
          </DialogHeader>
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  value={newHRManager.name}
                  onChange={(e) => setNewHRManager({...newHRManager, name: e.target.value})}
                  placeholder="Enter full name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  value={newHRManager.email}
                  onChange={(e) => setNewHRManager({...newHRManager, email: e.target.value})}
                  placeholder="Enter email address"
                />
              </div>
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
                <Label htmlFor="department">Department</Label>
                <select
                  id="department"
                  className="w-full px-3 py-2 border border-input rounded-md"
                  value={newHRManager.department}
                  onChange={(e) => setNewHRManager({...newHRManager, department: e.target.value})}
                >
                  <option value="">Select department</option>
                  {hrDepartments.map(dept => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <Label className="text-base font-medium">Permissions</Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {availablePermissions.map((permission) => (
                  <div key={permission.id} className="flex items-start space-x-3 p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors">
                    <Checkbox
                      id={permission.id}
                      checked={newHRManager.permissions.includes(permission.id)}
                      onCheckedChange={() => togglePermission(permission.id)}
                    />
                    <div className="space-y-1">
                      <Label htmlFor={permission.id} className="font-medium cursor-pointer">
                        {permission.name}
                      </Label>
                      <p className="text-sm text-muted-foreground">{permission.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowCreateForm(false)}
            >
              Cancel
            </Button>
            <Button onClick={addHRManager}>
              Create HR Manager
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Employee Dialog - Available to both Admin and HR Manager */}
      <Dialog open={showAddEmployee} onOpenChange={setShowAddEmployee}>
        <DialogContent className="max-w-2xl">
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
                <Label htmlFor="firstName">First Name</Label>
                <Input id="firstName" placeholder="John" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name</Label>
                <Input id="lastName" placeholder="Doe" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="john@company.com" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="department">Department</Label>
                <select className="w-full px-3 py-2 border border-input rounded-md">
                  <option value="">Select department</option>
                  {departmentOptions.slice(1).map((dept: string) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="role">Role</Label>
                <Input id="role" placeholder="Developer" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="salary">Salary</Label>
              <Input id="salary" type="number" placeholder="50000" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddEmployee(false)}>
              Cancel
            </Button>
            <Button onClick={() => {
              setShowAddEmployee(false);
              toast({
                title: "Employee Added",
                description: "Employee has been added successfully.",
              });
            }}>
              Add Employee
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bulk Import Dialog - Available to both Admin and HR Manager */}
      <Dialog open={showBulkImport} onOpenChange={setShowBulkImport}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Upload className="w-5 h-5" />
              Bulk Import Employees
            </DialogTitle>
            <DialogDescription>
              Upload a CSV or Excel file to import multiple employees
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="file">Select File</Label>
              <Input id="file" type="file" accept=".csv,.xlsx" />
            </div>
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                File should contain: Name, Email, Department, Role, Salary, Hire Date
              </AlertDescription>
            </Alert>
            <div className="p-4 bg-muted/50 rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">
                Download our template to ensure proper formatting:
              </p>
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Download Template CSV
              </Button>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowBulkImport(false)}>
              Cancel
            </Button>
            <Button onClick={() => {
              setShowBulkImport(false);
              toast({
                title: "Import Started",
                description: "Employee import process has been initiated.",
              });
            }}>
              Upload & Import
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Department Dialog */}
      <Dialog open={showAddDepartment} onOpenChange={setShowAddDepartment}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Building2 className="w-5 h-5" />
              Add New Department
            </DialogTitle>
            <DialogDescription>
              Create a new department for your organization
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="deptName">Department Name</Label>
              <Input
                id="deptName"
                value={newDepartment.name}
                onChange={(e) => setNewDepartment({...newDepartment, name: e.target.value})}
                placeholder="Enter department name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="deptDescription">Description (Optional)</Label>
              <Input
                id="deptDescription"
                value={newDepartment.description || ''}
                onChange={(e) => setNewDepartment({...newDepartment, description: e.target.value})}
                placeholder="Enter department description"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="organization">Organization</Label>
              <select
                id="organization"
                className="w-full px-3 py-2 border border-input rounded-md"
                value={newDepartment.organization_id}
                onChange={(e) => setNewDepartment({...newDepartment, organization_id: parseInt(e.target.value)})}
              >
                <option value={1}>Default Organization</option>
                {/* Add more organizations as needed */}
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDepartment(false)}>
              Cancel
            </Button>
            <Button onClick={createDepartment}>
              Create Department
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}