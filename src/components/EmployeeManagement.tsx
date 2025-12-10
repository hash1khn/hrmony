"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from "framer-motion";
import CountUp from "react-countup";
import { UserPlus, Upload, Search, Download, Eye, MoreHorizontal, Building2, CalendarPlus, Clock, TrendingUp, Edit, Trash2, AlertTriangle } from 'lucide-react';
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
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types/auth.types';
import { useTheme } from '@/hooks/useTheme';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchEmployees, fetchEmployeeById, createEmployee, updateEmployee, deleteEmployee, setSelectedEmployee, setFilters, clearFilters, setCurrentPage, setPageSize, bulkImportEmployees } from '@/store/slices/employeesSlice';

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
  const { toast } = useToast();
  const router = useRouter();
  const dispatch = useAppDispatch();
  
  // Redux state
  const { employees, isLoading, error, totalCount, currentPage, pageSize, filters } = useAppSelector((state) => state.employees);
  
  // Local UI state
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [showAddEmployee, setShowAddEmployee] = useState(false);
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [newEmployee, setNewEmployee] = useState({
    first_name: '',
    last_name: '',
    email: '',
    department_id: '',
    position: '',
    salary: '',
    hire_date: new Date().toISOString().split('T')[0],
  });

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

  // Load employees on mount and when filters/page change
  useEffect(() => {
    const filtersToApply: any = {};
    if (searchTerm) filtersToApply.searchTerm = searchTerm;
    if (selectedDepartment && selectedDepartment !== "All") {
      // Pass department as-is (thunk will parse if it's a number)
      filtersToApply.department = selectedDepartment;
    }
    if (selectedStatus && selectedStatus !== "All") {
      // Pass status as-is (thunk will map to employment_status)
      filtersToApply.status = selectedStatus;
    }

    dispatch(fetchEmployees({
      page: currentPage,
      pageSize: pageSize,
      filters: filtersToApply,
    }));
  }, [dispatch, currentPage, pageSize, searchTerm, selectedDepartment, selectedStatus]);

  // Update Redux filters when local filter state changes
  useEffect(() => {
    const filtersToApply: any = {};
    if (searchTerm) filtersToApply.searchTerm = searchTerm;
    if (selectedDepartment && selectedDepartment !== "All") filtersToApply.department = selectedDepartment;
    if (selectedStatus && selectedStatus !== "All") filtersToApply.status = selectedStatus;
    
    dispatch(setFilters(filtersToApply));
    // Reset to first page when filters change
    if (currentPage !== 1) {
      dispatch(setCurrentPage(1));
    }
  }, [searchTerm, selectedDepartment, selectedStatus, dispatch]);

  // Navigation function - Fetch employee details and navigate
  const handleViewEmployee = async (employeeId: number) => {
    try {
      // Fetch employee details from API using Redux
      const employee = await dispatch(fetchEmployeeById(employeeId)).unwrap();
      if (employee) {
        dispatch(setSelectedEmployee(employee));
        router.push(`/admin/employees/${employeeId}`);
      } else {
        toast({
          title: "Error",
          description: "Employee not found",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error('Fetch employee error:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to fetch employee details",
        variant: "destructive",
      });
    }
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

    try {
      const employeeData: any = {
        email: newEmployee.email,
        first_name: newEmployee.first_name,
        last_name: newEmployee.last_name,
        department_id: parseInt(newEmployee.department_id),
        position: newEmployee.position || 'Employee',
        hire_date: newEmployee.hire_date,
        employment_status: 'employed',
        role: 'employee',
        ismanager: false,
      };

      // Only add optional fields if they have values
      if (newEmployee.salary && newEmployee.salary.trim() !== '') {
        employeeData.salary = parseFloat(newEmployee.salary);
      }

      console.log('Dispatching createEmployee with:', employeeData);
      const result = await dispatch(createEmployee(employeeData)).unwrap();
      console.log('Create employee result:', result);
      
      setNewEmployee({
        first_name: '',
        last_name: '',
        email: '',
        department_id: '',
        position: '',
        salary: '',
        hire_date: new Date().toISOString().split('T')[0],
      });
      setShowAddEmployee(false);
      toast({
        title: "Employee Created",
        description: "Employee has been added successfully.",
      });
      
      // Refresh the list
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
    if (confirm('Are you sure you want to delete this employee?')) {
      try {
        await dispatch(deleteEmployee(id)).unwrap();
        toast({
          title: "Employee Deleted",
          description: "Employee has been deleted successfully.",
        });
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
  const handleBulkImport = async (file: File) => {
    try {
      await dispatch(bulkImportEmployees(file)).unwrap();
      toast({
        title: "Import Started",
        description: "Employee import process has been initiated.",
      });
      setShowBulkImport(false);
      dispatch(fetchEmployees({
        page: currentPage,
        pageSize: pageSize,
        filters,
      }));
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Bulk import is not yet implemented",
        variant: "destructive",
      });
    }
  };

  // Employee statistics
  const totalEmployees = totalCount;
  const activeEmployees = employees.filter((e) => e.status === "Active").length;
  const onLeave = employees.filter((e) => e.status === "On Leave").length;
  const newThisMonth = employees.filter(
    (e) => new Date(e.hireDate).getMonth() === new Date().getMonth()
  ).length;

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
                    <CountUp end={totalEmployees} duration={1.5} separator="," />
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
                    <CountUp end={activeEmployees} duration={1.5} separator="," />
                  </div>
                  <p className="text-base text-gray-600 mb-4 font-medium">{((activeEmployees / totalEmployees) * 100).toFixed(1)}% of total workforce</p>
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
                    <CountUp end={newThisMonth} duration={1.5} separator="," />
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
                    <CountUp end={onLeave} duration={1.5} separator="," />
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
                    placeholder="Search employees by name, email, or department..."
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
                  {departments.map((dept: string) => (
                    <option key={dept} value={dept}>
                      {dept}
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
                <Button variant="outline" onClick={() => {
                  toast({
                    title: "Export Started",
                    description: "Employee data export has been initiated.",
                  });
                }}>
                  <Download className="w-4 h-4 mr-2" />
                  Export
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
                {departments.slice(1).map((dept: string) => (
                  <Button
                    key={dept}
                    variant={selectedDepartment === dept ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedDepartment(dept)}
                  >
                    {dept}
                  </Button>
                ))}
              </div>

              <p className="text-sm text-muted-foreground">
                Showing {employees.length} of {totalEmployees} employees{" "}
                {selectedDepartment && selectedDepartment !== "All"
                  ? `in ${selectedDepartment}`
                  : ""}{" "}
                {selectedStatus && selectedStatus !== "All"
                  ? `(${selectedStatus})`
                  : ""}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-0">
            {isLoading && (
              <div className="p-8 text-center">
                <p className="text-muted-foreground">Loading employees...</p>
              </div>
            )}
            {!isLoading && (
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
                    <TableCell>{employee.hireDate}</TableCell>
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
                          <DropdownMenuItem>
                            <Edit className="w-4 h-4 mr-2" />
                            Edit Details
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem>
                            <Download className="w-4 h-4 mr-2" />
                            Export Data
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
          </CardContent>
        </Card>
      </div>

      {/* Add Employee Dialog */}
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
                <Label htmlFor="department_id">Department ID</Label>
                <Input 
                  id="department_id" 
                  type="number"
                  placeholder="1" 
                  value={newEmployee.department_id}
                  onChange={(e) => setNewEmployee({...newEmployee, department_id: e.target.value})}
                />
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
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddEmployee(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateEmployee} disabled={isLoading}>
              {isLoading ? 'Creating...' : 'Add Employee'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bulk Import Dialog */}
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
              <Input 
                id="file" 
                type="file" 
                accept=".csv,.xlsx" 
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    handleBulkImport(file);
                  }
                }}
              />
            </div>
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                Bulk import is not yet implemented in the API. This feature will be available soon.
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
            <Button onClick={() => setShowBulkImport(false)} disabled={isLoading}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
