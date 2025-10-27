"use client";

import React, { useState } from 'react';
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
  
  // Employee Management State
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [showAddEmployee, setShowAddEmployee] = useState(false);
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);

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

  // Navigation function
  const handleViewEmployee = (employeeId: number) => {
    router.push(`/admin/employees/${employeeId}`);
  };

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
                  onClick={() => setSelectedDepartment("")}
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
                Showing {filteredEmployees.length} of {totalEmployees} employees{" "}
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
                {filteredEmployees.map((employee) => (
                  <TableRow key={employee.id}>
                    <TableCell>
                      <div className="font-mono text-sm text-muted-foreground">
                        {employee.employeeId}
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
                    <TableCell>{employee.role}</TableCell>
                    <TableCell>{employee.manager}</TableCell>
                    <TableCell>${employee.salary.toLocaleString()}</TableCell>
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
                          <DropdownMenuItem className="text-red-600">
                            <Trash2 className="w-4 h-4 mr-2" />
                            Deactivate
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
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
                  {departments.slice(1).map((dept: string) => (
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
    </div>
  );
}
