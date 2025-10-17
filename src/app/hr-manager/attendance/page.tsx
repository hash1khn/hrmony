"use client";

import React, { useState } from 'react';
import { motion } from "framer-motion";
import { 
  Clock, 
  Users, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Calendar,
  Download,
  Search,
  Filter,
  Eye,
  Edit,
  MoreHorizontal,
  TrendingUp,
  TrendingDown,
  UserCheck,
  UserX,
  Timer,
  MapPin
} from 'lucide-react';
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
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types/auth.types';
import { useTheme } from '@/hooks/useTheme';

export default function HRManagerAttendance() {
  const { user } = useAuth();
  const { theme, themeClasses, cssVariables } = useTheme();
  
  // Ensure only HR Managers can access this page
  if (user?.role !== UserRole.HR_MANAGER) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="p-8 text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h1>
          <p className="text-gray-600">You don't have permission to access this page.</p>
        </Card>
      </div>
    );
  }

  // State management
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [showAttendanceModal, setShowAttendanceModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);

  // Sample attendance data
  const attendanceData = [
    {
      id: 1,
      employeeId: "EMP001",
      name: "John Doe",
      email: "john@company.com",
      department: "Engineering",
      position: "Senior Developer",
      date: "2024-01-15",
      checkIn: "08:45 AM",
      checkOut: "05:30 PM",
      totalHours: "8h 45m",
      status: "Present",
      location: "Office",
      overtime: "45m",
      lateMinutes: 0,
      avatar: "https://api.dicebear.com/7.x/initials/svg?seed=John%20Doe"
    },
    {
      id: 2,
      employeeId: "EMP002",
      name: "Jane Smith",
      email: "jane@company.com",
      department: "Design",
      position: "UI/UX Designer",
      date: "2024-01-15",
      checkIn: "09:15 AM",
      checkOut: "06:00 PM",
      totalHours: "8h 45m",
      status: "Late",
      location: "Office",
      overtime: "45m",
      lateMinutes: 15,
      avatar: "https://api.dicebear.com/7.x/initials/svg?seed=Jane%20Smith"
    },
    {
      id: 3,
      employeeId: "EMP003",
      name: "Bob Wilson",
      email: "bob@company.com",
      department: "Sales",
      position: "Sales Manager",
      date: "2024-01-15",
      checkIn: "08:00 AM",
      checkOut: "05:00 PM",
      totalHours: "9h 0m",
      status: "Present",
      location: "Office",
      overtime: "0m",
      lateMinutes: 0,
      avatar: "https://api.dicebear.com/7.x/initials/svg?seed=Bob%20Wilson"
    },
    {
      id: 4,
      employeeId: "EMP004",
      name: "Alice Brown",
      email: "alice@company.com",
      department: "Marketing",
      position: "Marketing Lead",
      date: "2024-01-15",
      checkIn: "-",
      checkOut: "-",
      totalHours: "0h 0m",
      status: "Absent",
      location: "-",
      overtime: "0m",
      lateMinutes: 0,
      avatar: "https://api.dicebear.com/7.x/initials/svg?seed=Alice%20Brown"
    },
    {
      id: 5,
      employeeId: "EMP005",
      name: "David Lee",
      email: "david@company.com",
      department: "Engineering",
      position: "Junior Developer",
      date: "2024-01-15",
      checkIn: "08:30 AM",
      checkOut: "05:15 PM",
      totalHours: "8h 45m",
      status: "Present",
      location: "Remote",
      overtime: "15m",
      lateMinutes: 0,
      avatar: "https://api.dicebear.com/7.x/initials/svg?seed=David%20Lee"
    },
    {
      id: 6,
      employeeId: "EMP006",
      name: "Karen Hall",
      email: "karen@company.com",
      department: "Engineering",
      position: "Backend Developer",
      date: "2024-01-15",
      checkIn: "09:30 AM",
      checkOut: "06:30 PM",
      totalHours: "9h 0m",
      status: "Late",
      location: "Office",
      overtime: "30m",
      lateMinutes: 30,
      avatar: "https://api.dicebear.com/7.x/initials/svg?seed=Karen%20Hall"
    }
  ];

  const departments = ["All", "Engineering", "Design", "Sales", "Marketing", "HR", "Finance"];
  const statuses = ["All", "Present", "Late", "Absent", "Remote"];
  const dates = ["Today", "Yesterday", "This Week", "Last Week", "This Month"];

  // Filter attendance data
  const filteredAttendance = attendanceData.filter((record) => {
    const matchesSearch = 
      record.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.employeeId.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesDepartment = 
      selectedDepartment === "" || 
      selectedDepartment === "All" || 
      record.department === selectedDepartment;
    
    const matchesStatus = 
      selectedStatus === "" || 
      selectedStatus === "All" || 
      record.status === selectedStatus;

    return matchesSearch && matchesDepartment && matchesStatus;
  });

  // Calculate statistics
  const totalEmployees = attendanceData.length;
  const presentEmployees = attendanceData.filter(r => r.status === "Present").length;
  const lateEmployees = attendanceData.filter(r => r.status === "Late").length;
  const absentEmployees = attendanceData.filter(r => r.status === "Absent").length;
  const attendanceRate = ((presentEmployees + lateEmployees) / totalEmployees * 100).toFixed(1);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Present":
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100"><CheckCircle className="w-3 h-3 mr-1" />Present</Badge>;
      case "Late":
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100"><Clock className="w-3 h-3 mr-1" />Late</Badge>;
      case "Absent":
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100"><XCircle className="w-3 h-3 mr-1" />Absent</Badge>;
      case "Remote":
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100"><MapPin className="w-3 h-3 mr-1" />Remote</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-8" style={cssVariables}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className={`text-3xl font-bold ${themeClasses.primaryText}`}>Attendance Management</h1>
          <p className="text-foreground/70 mt-2">
            Monitor and manage employee attendance, track hours, and identify patterns
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className={themeClasses.secondaryButton}>
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </Button>
          <Button className={themeClasses.primaryButton}>
            <Calendar className="w-4 h-4 mr-2" />
            Generate Report
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
        >
          <Card className={`frosted-glass ${themeClasses.gradientCard}`}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 ${theme.primary}/20 rounded-full flex items-center justify-center`}>
                  <Users className={`w-6 h-6 ${themeClasses.primaryIcon}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{totalEmployees}</p>
                  <p className="text-sm text-foreground/70">Total Employees</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <Card className={`frosted-glass ${themeClasses.gradientCard}`}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 ${theme.secondaryColor}/20 rounded-full flex items-center justify-center`}>
                  <UserCheck className={`w-6 h-6 ${themeClasses.primaryIcon}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{presentEmployees}</p>
                  <p className="text-sm text-foreground/70">Present Today</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <Card className={`frosted-glass ${themeClasses.gradientCard}`}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 ${theme.accentColor}/20 rounded-full flex items-center justify-center`}>
                  <Clock className={`w-6 h-6 ${themeClasses.primaryIcon}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{lateEmployees}</p>
                  <p className="text-sm text-foreground/70">Late Arrivals</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          <Card className={`frosted-glass ${themeClasses.gradientCard}`}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 ${theme.primaryColor}/20 rounded-full flex items-center justify-center`}>
                  <TrendingUp className={`w-6 h-6 ${themeClasses.primaryIcon}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{attendanceRate}%</p>
                  <p className="text-sm text-foreground/70">Attendance Rate</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="records">Attendance Records</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Today's Summary */}
            <Card className="frosted-glass overflow-hidden">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-xl">
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                    <Calendar className="w-4 h-4 text-white" />
                  </div>
                  Today's Summary
                </CardTitle>
                <CardDescription className="text-sm text-foreground/60">
                  Real-time attendance overview for {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Attendance Rate Progress */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground/80">Overall Attendance Rate</span>
                    <span className="text-2xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
                      {attendanceRate}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
                    <motion.div 
                      className="h-full bg-gradient-to-r from-green-500 via-blue-500 to-purple-500 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${attendanceRate}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                    />
                  </div>
                </div>

                {/* Status Breakdown */}
                <div className="grid grid-cols-3 gap-4">
                  <motion.div 
                    className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-800"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 }}
                  >
                    <div className="w-12 h-12 bg-green-100 dark:bg-green-800/30 rounded-full flex items-center justify-center mx-auto mb-2">
                      <UserCheck className="w-6 h-6 text-green-600 dark:text-green-400" />
                    </div>
                    <div className="text-2xl font-bold text-green-600 dark:text-green-400">{presentEmployees}</div>
                    <div className="text-xs text-green-600 dark:text-green-400 font-medium">Present</div>
                  </motion.div>

                  <motion.div 
                    className="text-center p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl border border-yellow-200 dark:border-yellow-800"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 }}
                  >
                    <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-800/30 rounded-full flex items-center justify-center mx-auto mb-2">
                      <Clock className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
                    </div>
                    <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{lateEmployees}</div>
                    <div className="text-xs text-yellow-600 dark:text-yellow-400 font-medium">Late</div>
                  </motion.div>

                  <motion.div 
                    className="text-center p-4 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4 }}
                  >
                    <div className="w-12 h-12 bg-red-100 dark:bg-red-800/30 rounded-full flex items-center justify-center mx-auto mb-2">
                      <UserX className="w-6 h-6 text-red-600 dark:text-red-400" />
                    </div>
                    <div className="text-2xl font-bold text-red-600 dark:text-red-400">{absentEmployees}</div>
                    <div className="text-xs text-red-600 dark:text-red-400 font-medium">Absent</div>
                  </motion.div>
                </div>

                {/* Quick Stats */}
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl p-4 border border-blue-200 dark:border-blue-800">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                        <TrendingUp className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-foreground/80">Total Employees</div>
                        <div className="text-xs text-foreground/60">Active workforce</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-foreground">{totalEmployees}</div>
                      <div className="text-xs text-foreground/60">100% coverage</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="frosted-glass">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Timer className="w-5 h-5" />
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Button className={`w-full ${themeClasses.primaryButton}`}>
                    <Clock className="w-4 h-4 mr-2" />
                    Mark Attendance
                  </Button>
                  <Button variant="outline" className={`w-full ${themeClasses.secondaryButton}`}>
                    <Download className="w-4 h-4 mr-2" />
                    Export Today's Data
                  </Button>
                  <Button variant="outline" className={`w-full ${themeClasses.secondaryButton}`}>
                    <AlertTriangle className="w-4 h-4 mr-2" />
                    Send Reminders
                  </Button>
                  <Button variant="outline" className={`w-full ${themeClasses.secondaryButton}`}>
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Approve Manual Corrections
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Attendance Records Tab */}
        <TabsContent value="records" className="space-y-6">
          {/* Filters */}
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col gap-4">
                <div className="flex gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-foreground/50" />
                    <Input
                      placeholder="Search employees..."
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
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </select>
                  <select
                    className="px-3 py-2 border border-input rounded-md min-w-[120px]"
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                  >
                    {statuses.map((status) => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                  <select
                    className="px-3 py-2 border border-input rounded-md min-w-[120px]"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                  >
                    {dates.map((date) => (
                      <option key={date} value={date}>{date}</option>
                    ))}
                  </select>
                </div>
                <p className="text-sm text-muted-foreground">
                  Showing {filteredAttendance.length} of {totalEmployees} records
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Attendance Table */}
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className={`${theme.primary}/20 hover:${theme.primary}/30 rounded-t-lg`}>
                    <TableHead className={`${themeClasses.primaryText} font-semibold rounded-tl-lg`}>Employee</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Department</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Check In</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Check Out</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Total Hours</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Status</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Location</TableHead>
                    <TableHead className={`text-right ${themeClasses.primaryText} font-semibold rounded-tr-lg`}>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAttendance.map((record) => (
                    <TableRow key={record.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="w-8 h-8">
                            <AvatarImage src={record.avatar} />
                            <AvatarFallback className="text-xs">
                              {record.name.split(' ').map((n: string) => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium">{record.name}</div>
                            <div className="text-sm text-foreground/70">{record.employeeId}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{record.department}</div>
                          <div className="text-sm text-foreground/70">{record.position}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm">{record.checkIn}</span>
                          {record.lateMinutes > 0 && (
                            <Badge variant="destructive" className="text-xs">
                              +{record.lateMinutes}m
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="font-mono text-sm">{record.checkOut}</span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm">{record.totalHours}</span>
                          {record.overtime !== "0m" && (
                            <Badge className="bg-blue-100 text-blue-800 text-xs">
                              +{record.overtime}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(record.status)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-foreground/50" />
                          <span className="text-sm">{record.location}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>
                              <Eye className="w-4 h-4 mr-2" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Edit className="w-4 h-4 mr-2" />
                              Edit Record
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <CheckCircle className="w-4 h-4 mr-2" />
                              Approve Manual Correction
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Download className="w-4 h-4 mr-2" />
                              Export Data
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
        </TabsContent>

        {/* Reports Tab */}
        <TabsContent value="reports" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="frosted-glass">
              <CardHeader>
                <CardTitle>Daily Attendance Report</CardTitle>
                <CardDescription>Generate daily attendance summary</CardDescription>
              </CardHeader>
              <CardContent>
                <Button className={`w-full ${themeClasses.primaryButton}`}>
                  <Download className="w-4 h-4 mr-2" />
                  Generate Report
                </Button>
              </CardContent>
            </Card>

            <Card className="frosted-glass">
              <CardHeader>
                <CardTitle>Monthly Summary</CardTitle>
                <CardDescription>Monthly attendance trends and patterns</CardDescription>
              </CardHeader>
              <CardContent>
                <Button className={`w-full ${themeClasses.primaryButton}`}>
                  <Download className="w-4 h-4 mr-2" />
                  Generate Report
                </Button>
              </CardContent>
            </Card>

            <Card className="frosted-glass">
              <CardHeader>
                <CardTitle>Department Analysis</CardTitle>
                <CardDescription>Department-wise attendance analysis</CardDescription>
              </CardHeader>
              <CardContent>
                <Button className={`w-full ${themeClasses.primaryButton}`}>
                  <Download className="w-4 h-4 mr-2" />
                  Generate Report
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings" className="space-y-6">
          <Card className="frosted-glass">
            <CardHeader>
              <CardTitle>Attendance Settings</CardTitle>
              <CardDescription>Configure attendance policies and rules</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="workHours">Standard Work Hours</Label>
                  <Input id="workHours" placeholder="8 hours" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lateThreshold">Late Arrival Threshold (minutes)</Label>
                  <Input id="lateThreshold" placeholder="15 minutes" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="overtimeThreshold">Overtime Threshold (hours)</Label>
                  <Input id="overtimeThreshold" placeholder="8 hours" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="workDays">Working Days per Week</Label>
                  <Input id="workDays" placeholder="5 days" />
                </div>
              </div>
              <div className="flex justify-end gap-3">
                <Button variant="outline">Cancel</Button>
                <Button className={themeClasses.primaryButton}>Save Settings</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
