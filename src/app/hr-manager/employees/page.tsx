"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import CountUp from "react-countup";
import {
  UserPlus,
  Upload,
  Search,
  Download,
  Edit,
  Trash2,
  Eye,
  MoreHorizontal,
  Users,
  Building2,
  Calendar,
  CalendarPlus,
  Clock,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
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
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function EmployeeManagement() {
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

  const totalEmployees = employees.length;
  const activeEmployees = employees.filter((e) => e.status === "Active").length;
  const onLeave = employees.filter((e) => e.status === "On Leave").length;
  const newThisMonth = employees.filter(
    (e) => new Date(e.hireDate).getMonth() === new Date().getMonth()
  ).length;
  
  // Additional KPI calculations
  const averageTenure = employees.reduce((sum, e) => {
    const hireDate = new Date(e.hireDate);
    const currentDate = new Date();
    const tenureMonths = (currentDate.getFullYear() - hireDate.getFullYear()) * 12 + 
                       (currentDate.getMonth() - hireDate.getMonth());
    return sum + tenureMonths;
  }, 0) / employees.length;
  
  const pendingApprovals = employees.filter(e => e.status === "Inactive").length;
  const outgoingThisMonth = employees.filter(e => e.outgoing && 
    new Date().getMonth() === new Date().getMonth()).length;

  const departmentStats = employees.reduce((acc, e) => {
    acc[e.department] = (acc[e.department] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const hiringTrends = Object.entries(departmentStats).map(([dept]) => {
    const hired = employees.filter(
      (e) => e.department === dept && !e.outgoing
    ).length;
    const left = employees.filter(
      (e) => e.department === dept && e.outgoing
    ).length;
    const growth = hired - left;
    return { dept, hired, left, growth };
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Employee Management
          </h1>
          <p className="text-foreground/70 mt-2">
            Manage your workforce, add employees, and handle bulk operations
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => setShowBulkImport(true)}>
            <Upload className="w-4 h-4 mr-2" />
            Bulk Import
          </Button>
          <Button onClick={() => setShowAddEmployee(true)}>
            <UserPlus className="w-4 h-4 mr-2" />
            Add Employee
          </Button>
        </div>
      </div>

       {/* Admin Theme KPI Cards */}
       <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
         <motion.div
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ delay: 0.1, duration: 0.5 }}
           className="h-full"
         >
           <Card className="h-full p-5 hover:shadow-xl hover:scale-[1.01] transition-all duration-300 rounded-2xl frosted-glass cursor-default flex flex-col relative overflow-hidden">
             {/* Background Pattern */}
             <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-50 to-blue-100 rounded-full -translate-y-16 translate-x-16 opacity-30"></div>
             
             {/* Main Content */}
             <div className="flex items-start mb-4 relative z-10">
               {/* Interactive Icon */}
               <div className="mr-4 flex-shrink-0">
                 <motion.div 
                   className="relative w-20 h-20 rounded-full flex items-center justify-center shadow-lg cursor-pointer"
                   style={{
                     background: `linear-gradient(135deg, hsl(var(--theme-primary)), hsl(var(--theme-accent)))`
                   }}
                   whileHover={{ scale: 1.1, rotate: 5 }}
                   whileTap={{ scale: 0.95 }}
                   transition={{ type: "spring", stiffness: 300, damping: 20 }}
                 >
                   <Users className="w-10 h-10 text-white" />
                   <motion.div 
                     className="absolute -top-2 -right-2 w-5 h-5 rounded-full border-2 border-white"
                     style={{ backgroundColor: 'hsl(var(--theme-accent))' }}
                     animate={{ scale: [1, 1.2, 1] }}
                     transition={{ duration: 2, repeat: Infinity }}
                   />
                 </motion.div>
               </div>
               
               <div className="flex-1">
                 {/* Title */}
                 <h3 className="text-lg font-semibold text-gray-700 mb-3">Total Employees</h3>
                 
                 {/* Value */}
                 <div className="text-5xl font-bold text-gray-900 mb-3">
                   <CountUp end={totalEmployees} duration={1.5} separator="," />
                 </div>
                 
                 {/* Description */}
                 <p className="text-base text-gray-600 mb-4 font-medium">All registered employees</p>
                 
                 {/* Trend */}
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
           <Card className="h-full p-5 hover:shadow-xl hover:scale-[1.01] transition-all duration-300 rounded-2xl frosted-glass cursor-default flex flex-col relative overflow-hidden">
             {/* Background Pattern */}
             <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-green-50 to-green-100 rounded-full -translate-y-16 translate-x-16 opacity-30"></div>
             
             {/* Main Content */}
             <div className="flex items-start mb-4 relative z-10">
               {/* Interactive Icon */}
               <div className="mr-4 flex-shrink-0">
                 <motion.div 
                   className="relative w-20 h-20 rounded-full flex items-center justify-center shadow-lg cursor-pointer"
                   style={{
                     background: `linear-gradient(135deg, hsl(var(--theme-accent)), hsl(var(--theme-primary)))`
                   }}
                   whileHover={{ scale: 1.1, rotate: -5 }}
                   whileTap={{ scale: 0.95 }}
                   transition={{ type: "spring", stiffness: 300, damping: 20 }}
                 >
                   <Building2 className="w-10 h-10 text-white" />
                   <motion.div 
                     className="absolute -top-1 -right-1 w-4 h-4 rounded-full border-2 border-white"
                     style={{ backgroundColor: 'hsl(var(--theme-accent))' }}
                     animate={{ opacity: [1, 0.5, 1] }}
                     transition={{ duration: 1.5, repeat: Infinity }}
                   />
                 </motion.div>
               </div>
               
               <div className="flex-1">
                 {/* Title */}
                 <h3 className="text-lg font-semibold text-gray-700 mb-3">Active Employees</h3>
                 
                 {/* Value */}
                 <div className="text-5xl font-bold text-gray-900 mb-3">
                   <CountUp end={activeEmployees} duration={1.5} separator="," />
                 </div>
                 
                 {/* Description */}
                 <p className="text-base text-gray-600 mb-4 font-medium">{((activeEmployees / totalEmployees) * 100).toFixed(1)}% of total workforce</p>
                 
                 {/* Trend */}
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
           <Card className="h-full p-5 hover:shadow-xl hover:scale-[1.01] transition-all duration-300 rounded-2xl frosted-glass cursor-default flex flex-col relative overflow-hidden">
             {/* Background Pattern */}
             <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-orange-50 to-orange-100 rounded-full -translate-y-16 translate-x-16 opacity-30"></div>
             
             {/* Main Content */}
             <div className="flex items-start mb-4 relative z-10">
               {/* Interactive Icon */}
               <div className="mr-4 flex-shrink-0">
                 <motion.div 
                   className="relative w-20 h-20 rounded-full flex items-center justify-center shadow-lg cursor-pointer"
                   style={{
                     background: `linear-gradient(135deg, hsl(var(--theme-primary)), hsl(var(--theme-secondary)))`
                   }}
                   whileHover={{ scale: 1.1, rotate: 5 }}
                   whileTap={{ scale: 0.95 }}
                   transition={{ type: "spring", stiffness: 300, damping: 20 }}
                 >
                   <CalendarPlus className="w-10 h-10 text-white" />
                   <motion.div 
                     className="absolute -top-1 -right-1 w-4 h-4 rounded-full border-2 border-white"
                     style={{ backgroundColor: 'hsl(var(--theme-accent))' }}
                     animate={{ scale: [1, 1.3, 1] }}
                     transition={{ duration: 2, repeat: Infinity }}
                   />
                 </motion.div>
               </div>
               
               <div className="flex-1">
                 {/* Title */}
                 <h3 className="text-lg font-semibold text-gray-700 mb-3">New This Month</h3>
                 
                 {/* Value */}
                 <div className="text-5xl font-bold text-gray-900 mb-3">
                   <CountUp end={newThisMonth} duration={1.5} separator="," />
                 </div>
                 
                 {/* Description */}
                 <p className="text-base text-gray-600 mb-4 font-medium">Recent hires this month</p>
                 
                 {/* Trend */}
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
           <Card className="h-full p-5 hover:shadow-xl hover:scale-[1.01] transition-all duration-300 rounded-2xl frosted-glass cursor-default flex flex-col relative overflow-hidden">
             {/* Background Pattern */}
             <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-purple-50 to-purple-100 rounded-full -translate-y-16 translate-x-16 opacity-30"></div>
             
             {/* Main Content */}
             <div className="flex items-start mb-4 relative z-10">
               {/* Interactive Icon */}
               <div className="mr-4 flex-shrink-0">
                 <motion.div 
                   className="relative w-20 h-20 rounded-full flex items-center justify-center shadow-lg cursor-pointer"
                   style={{
                     background: `linear-gradient(135deg, hsl(var(--theme-secondary)), hsl(var(--theme-primary)))`
                   }}
                   whileHover={{ scale: 1.1, rotate: -5 }}
                   whileTap={{ scale: 0.95 }}
                   transition={{ type: "spring", stiffness: 300, damping: 20 }}
                 >
                   <Clock className="w-10 h-10 text-white" />
                   <motion.div 
                     className="absolute -top-1 -right-1 w-4 h-4 rounded-full border-2 border-white"
                     style={{ backgroundColor: 'hsl(var(--theme-accent))' }}
                     animate={{ 
                       scale: [1, 1.2, 1],
                       rotate: [0, 180, 360]
                     }}
                     transition={{ duration: 3, repeat: Infinity }}
                   />
                 </motion.div>
               </div>
               
               <div className="flex-1">
                 {/* Title */}
                 <h3 className="text-lg font-semibold text-gray-700 mb-3">On Leave</h3>
                 
                 {/* Value */}
                 <div className="text-5xl font-bold text-gray-900 mb-3">
                   <CountUp end={onLeave} duration={1.5} separator="," />
                 </div>
                 
                 {/* Description */}
                 <p className="text-base text-gray-600 mb-4 font-medium">Currently on leave</p>
                 
                 {/* Trend */}
                 <div className="flex items-center gap-2">
                   <Clock className="w-5 h-5 text-purple-500" />
                   <span className="text-base font-semibold text-purple-600">Away status</span>
                 </div>
               </div>
             </div>
           </Card>
         </motion.div>
       </div>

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
                     {departments.map((dept) => (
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
                     {statuses.map((status) => (
                       <option key={status} value={status}>
                         {status}
                       </option>
                     ))}
                   </select>
                   <Button variant="outline">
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
                   {departments.slice(1).map((dept) => (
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
                  <TableRow className="bg-[hsl(var(--theme-primary))]/20 hover:bg-[hsl(var(--theme-primary))]/30 rounded-t-lg">
                    <TableHead className="text-[hsl(var(--theme-primary))] font-semibold rounded-tl-lg">Employee ID</TableHead>
                    <TableHead className="text-[hsl(var(--theme-primary))] font-semibold">Employee</TableHead>
                    <TableHead className="text-[hsl(var(--theme-primary))] font-semibold">Department</TableHead>
                    <TableHead className="text-[hsl(var(--theme-primary))] font-semibold">Role</TableHead>
                    <TableHead className="text-[hsl(var(--theme-primary))] font-semibold">Manager</TableHead>
                    <TableHead className="text-[hsl(var(--theme-primary))] font-semibold">Salary</TableHead>
                    <TableHead className="text-[hsl(var(--theme-primary))] font-semibold">Status</TableHead>
                    <TableHead className="text-[hsl(var(--theme-primary))] font-semibold">Hire Date</TableHead>
                    <TableHead className="text-center text-[hsl(var(--theme-primary))] font-semibold">View</TableHead>
                    <TableHead className="text-right text-[hsl(var(--theme-primary))] font-semibold rounded-tr-lg">Actions</TableHead>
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
                            employee.status === "Active" ? "default" : "secondary"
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
                          onClick={() => window.location.href = `/hr-manager/employees/${employee.id}`}
                          className="hover:bg-[hsl(var(--theme-primary))]/10"
                        >
                          <Eye className="w-4 h-4 text-[hsl(var(--theme-primary))]" />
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
                            <DropdownMenuItem onClick={() => { window.location.href = `/hr-manager/employees/${employee.id}`; }}>
                              <Edit className="w-4 h-4 mr-2" />
                              Edit Details
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => {
                                const headers = ["Name", "Email", "Department", "Role", "Manager", "Salary", "Status", "Hire Date"];
                                const row = [employee.name, employee.email, employee.department, employee.role, employee.manager, employee.salary, employee.status, employee.hireDate];
                                const csv = [headers, row].map((r) => r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
                                const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
                                const url = URL.createObjectURL(blob);
                                const a = document.createElement("a");
                                a.href = url;
                                a.download = `employee-${employee.id}.csv`;
                                a.click();
                                URL.revokeObjectURL(url);
                              }}
                            >
                              <Download className="w-4 h-4 mr-2" />
                              Export Data
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-red-600" disabled>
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

      {/* Add Employee Modal */}
      {showAddEmployee && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-2xl mx-4">
            <CardHeader>
              <CardTitle>Add New Employee</CardTitle>
              <CardDescription>
                Enter employee details to add them to the system
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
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
                    {departments.slice(1).map((dept) => (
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
              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={() => setShowAddEmployee(false)}>
                  Cancel
                </Button>
                <Button onClick={() => setShowAddEmployee(false)}>Add Employee</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Bulk Import Modal */}
      {showBulkImport && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-2xl mx-4">
            <CardHeader>
              <CardTitle>Bulk Import Employees</CardTitle>
              <CardDescription>
                Upload a CSV or Excel file to import multiple employees
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="file">Select File</Label>
                <Input id="file" type="file" accept=".csv,.xlsx" />
              </div>
              <div className="p-4 bg-muted/50 rounded-lg">
                <p className="text-sm text-foreground/70">
                  File should contain: Name, Email, Department, Role, Salary, Hire
                  Date
                </p>
                <Button variant="link" className="px-0 text-sm text-primary mt-1">
                  Download Template CSV
                </Button>
              </div>
              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={() => setShowBulkImport(false)}>
                  Cancel
                </Button>
                <Button onClick={() => setShowBulkImport(false)}>Upload & Import</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Employee Profile Modal */}
      {showProfileDrawer && selectedEmployee && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-2xl mx-4 max-h-[90vh] overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <div className="flex items-center gap-3">
                <Avatar className="w-12 h-12">
                  <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${selectedEmployee.name}`} />
                  <AvatarFallback>
                    {selectedEmployee.name.split(' ').map((n: string) => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <CardTitle className="text-xl">{selectedEmployee.name}</CardTitle>
                  <CardDescription>{selectedEmployee.employeeId}</CardDescription>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowProfileDrawer(false)}
              >
                ×
              </Button>
            </CardHeader>
            
            <CardContent className="space-y-6 overflow-y-auto max-h-[60vh]">
              {/* Basic Info */}
              <div>
                <h3 className="font-semibold mb-3">Basic Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-muted-foreground">Employee ID</label>
                    <p className="font-medium font-mono">{selectedEmployee.employeeId}</p>
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground">Full Name</label>
                    <p className="font-medium">{selectedEmployee.name}</p>
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground">Email</label>
                    <p className="font-medium">{selectedEmployee.email}</p>
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground">Department</label>
                    <p className="font-medium">{selectedEmployee.department}</p>
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground">Role</label>
                    <p className="font-medium">{selectedEmployee.role}</p>
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground">Manager</label>
                    <p className="font-medium">{selectedEmployee.manager}</p>
                  </div>
                </div>
              </div>

              {/* Employment Details */}
              <div>
                <h3 className="font-semibold mb-3">Employment Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="text-sm text-muted-foreground">Hire Date</label>
                    <p className="font-medium">{selectedEmployee.hireDate}</p>
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground">Status</label>
                    <div className="mt-1">
                      <Badge
                        variant={
                          selectedEmployee.status === "Active" ? "default" : "secondary"
                        }
                      >
                        {selectedEmployee.status}
                      </Badge>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground">Salary</label>
                    <p className="font-medium">${selectedEmployee.salary.toLocaleString()}</p>
                  </div>
                </div>
              </div>

              {/* Quick Stats */}
              <div>
                <h3 className="font-semibold mb-3">Quick Stats</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-primary/5 rounded-lg">
                    <p className="text-sm text-primary">Tenure</p>
                    <p className="font-bold text-primary">
                      {Math.floor((new Date().getTime() - new Date(selectedEmployee.hireDate).getTime()) / (1000 * 60 * 60 * 24 * 30))} months
                    </p>
                  </div>
                  <div className="p-4 bg-primary/5 rounded-lg">
                    <p className="text-sm text-primary">Department</p>
                    <p className="font-bold text-primary">
                      {departmentStats[selectedEmployee.department]} employees
                    </p>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div>
                <h3 className="font-semibold mb-3">Quick Actions</h3>
                <div className="grid grid-cols-2 gap-3">
                  <Button variant="outline" onClick={() => { window.location.href = `/hr-manager/employees/${selectedEmployee.id}`; }}>
                    <Edit className="w-4 h-4 mr-2" />
                    Edit Profile
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      const headers = ["Name", "Email", "Department", "Role", "Manager", "Salary", "Status", "Hire Date"];
                      const row = [selectedEmployee.name, selectedEmployee.email, selectedEmployee.department, selectedEmployee.role, selectedEmployee.manager, selectedEmployee.salary, selectedEmployee.status, selectedEmployee.hireDate];
                      const csv = [headers, row].map((r) => r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
                      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = `employee-${selectedEmployee.id}.csv`;
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export Data
                  </Button>
                  <Button variant="outline" onClick={() => { window.location.href = '/hr-manager/attendance'; }}>
                    <Clock className="w-4 h-4 mr-2" />
                    View Attendance
                  </Button>
                  <Button variant="destructive" disabled>
                    <Trash2 className="w-4 h-4 mr-2" />
                    Deactivate
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
