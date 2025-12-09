"use client";

import React, { useState, useMemo } from 'react';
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
import { useAttendances, useAttendanceActions } from '@/hooks/useAttendance';
import { useDepartments } from '@/hooks/useDepartments';
import { AttendanceQueryDto, AttendanceStatus, AttendanceAction } from '@/types/attendance.types';
import { useToast } from '@/components/ui/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

export default function HRManagerAttendance() {
  const { user } = useAuth();
  const { theme, themeClasses, cssVariables } = useTheme();
  const { toast } = useToast();
  
  // State management
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState<number | undefined>(undefined);
  const [selectedStatus, setSelectedStatus] = useState<AttendanceStatus | undefined>(undefined);
  const [dateFrom, setDateFrom] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [dateTo, setDateTo] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | undefined>(undefined);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [selectedAttendance, setSelectedAttendance] = useState<any>(null);
  const [updateReason, setUpdateReason] = useState("");
  const [updateCheckIn, setUpdateCheckIn] = useState("");
  const [updateCheckOut, setUpdateCheckOut] = useState("");

  // Fetch departments
  const { departments } = useDepartments();

  // Build query for attendance (memoized to prevent unnecessary re-renders)
  const attendanceQuery: AttendanceQueryDto = useMemo(() => ({
    department_id: selectedDepartment,
    status: selectedStatus,
    employee_id: selectedEmployeeId,
    from: dateFrom,
    to: dateTo,
    page: 1,
    limit: 100,
  }), [selectedDepartment, selectedStatus, selectedEmployeeId, dateFrom, dateTo]);

  // Fetch attendances
  const { 
    attendances, 
    isLoading, 
    error, 
    pagination,
    fetchAttendances,
    updateAttendance 
  } = useAttendances(attendanceQuery);

  const { checkIn, checkOut, isLoading: isActionLoading } = useAttendanceActions();

  // Filter attendances by search term
  const filteredAttendance = attendances.filter((record) => {
    if (!searchTerm) return true;
    const employee = record.employees?.users_employees_user_idTousers;
    if (!employee) return false;
    const name = `${employee.first_name} ${employee.last_name}`.toLowerCase();
    const email = employee.email?.toLowerCase() || "";
    return name.includes(searchTerm.toLowerCase()) || email.includes(searchTerm.toLowerCase());
  });

  // Calculate statistics
  const totalEmployees = attendances.length;
  const presentEmployees = attendances.filter(r => r.status === AttendanceStatus.PRESENT).length;
  const lateEmployees = attendances.filter(r => r.status === AttendanceStatus.LATE).length;
  const absentEmployees = attendances.filter(r => r.status === AttendanceStatus.ABSENT).length;
  const attendanceRate = totalEmployees > 0 
    ? (((presentEmployees + lateEmployees) / totalEmployees) * 100).toFixed(1) 
    : "0";

  // Helper functions
  const formatTime = (timeString: string | null) => {
    if (!timeString) return "-";
    return new Date(timeString).toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const calculateHours = (checkIn: string | null, checkOut: string | null) => {
    if (!checkIn || !checkOut) return "0h 0m";
    const checkInTime = new Date(checkIn);
    const checkOutTime = new Date(checkOut);
    const diffMs = checkOutTime.getTime() - checkInTime.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    return `${diffHours}h ${diffMinutes}m`;
  };

  const handleUpdateAttendance = async () => {
    if (!selectedAttendance || !updateReason) {
      toast({
        title: "Error",
        description: "Please provide a reason for the update",
        variant: "destructive",
      });
      return;
    }

    try {
      const updateData: any = {
        reason: updateReason,
      };

      if (updateCheckIn) {
        updateData.check_in_time = new Date(updateCheckIn).toISOString();
      }
      if (updateCheckOut) {
        updateData.check_out_time = new Date(updateCheckOut).toISOString();
      }

      await updateAttendance(selectedAttendance.id, updateData);
      setShowUpdateModal(false);
      setUpdateReason("");
      setUpdateCheckIn("");
      setUpdateCheckOut("");
      setSelectedAttendance(null);
      toast({
        title: "Success",
        description: "Attendance record updated successfully",
      });
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to update attendance",
        variant: "destructive",
      });
    }
  };

  const getStatusBadge = (status: AttendanceStatus) => {
    switch (status) {
      case AttendanceStatus.PRESENT:
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100"><CheckCircle className="w-3 h-3 mr-1" />Present</Badge>;
      case AttendanceStatus.LATE:
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100"><Clock className="w-3 h-3 mr-1" />Late</Badge>;
      case AttendanceStatus.ABSENT:
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100"><XCircle className="w-3 h-3 mr-1" />Absent</Badge>;
      case AttendanceStatus.HALF_DAY:
        return <Badge className="bg-orange-100 text-orange-800 hover:bg-orange-100"><Clock className="w-3 h-3 mr-1" />Half Day</Badge>;
      case AttendanceStatus.ON_LEAVE:
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100"><Calendar className="w-3 h-3 mr-1" />On Leave</Badge>;
      case AttendanceStatus.HOLIDAY:
        return <Badge className="bg-purple-100 text-purple-800 hover:bg-purple-100"><Calendar className="w-3 h-3 mr-1" />Holiday</Badge>;
      case AttendanceStatus.WEEKEND:
        return <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-100"><Calendar className="w-3 h-3 mr-1" />Weekend</Badge>;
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
                    className="px-3 py-2 border border-input rounded-md min-w-[150px] bg-background"
                    value={selectedDepartment || ""}
                    onChange={(e) => setSelectedDepartment(e.target.value ? parseInt(e.target.value) : undefined)}
                  >
                    <option value="">All Departments</option>
                    {departments.map((dept) => (
                      <option key={dept.id} value={dept.id}>{dept.name}</option>
                    ))}
                  </select>
                  <select
                    className="px-3 py-2 border border-input rounded-md min-w-[120px] bg-background"
                    value={selectedStatus || ""}
                    onChange={(e) => setSelectedStatus(e.target.value ? e.target.value as AttendanceStatus : undefined)}
                  >
                    <option value="">All Statuses</option>
                    {Object.values(AttendanceStatus).map((status) => (
                      <option key={status} value={status}>{status.replace('_', ' ').toUpperCase()}</option>
                    ))}
                  </select>
                  <Input
                    type="date"
                    className="px-3 py-2 border border-input rounded-md min-w-[150px]"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    placeholder="From Date"
                  />
                  <Input
                    type="date"
                    className="px-3 py-2 border border-input rounded-md min-w-[150px]"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    placeholder="To Date"
                  />
                </div>
                {error && (
                  <p className="text-sm text-red-600">{error}</p>
                )}
                <p className="text-sm text-muted-foreground">
                  Showing {filteredAttendance.length} of {totalEmployees} records
                  {isLoading && " (Loading...)"}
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
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8">
                        Loading attendance records...
                      </TableCell>
                    </TableRow>
                  ) : filteredAttendance.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                        No attendance records found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredAttendance.map((record) => {
                      const employee = record.employees?.users_employees_user_idTousers;
                      const employeeName = employee 
                        ? `${employee.first_name} ${employee.last_name}` 
                        : "Unknown";
                      const initials = employee 
                        ? `${employee.first_name?.[0] || ''}${employee.last_name?.[0] || ''}`.toUpperCase()
                        : "??";
                      const hours = calculateHours(record.check_in_time, record.check_out_time);
                      
                      return (
                        <TableRow key={record.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="w-8 h-8">
                                <AvatarFallback className="text-xs">
                                  {initials}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <div className="font-medium">{employeeName}</div>
                                <div className="text-sm text-foreground/70">ID: {record.employee_id}</div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div>
                              <div className="font-medium">Dept: {record.employees?.department_id || "N/A"}</div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-sm">{formatTime(record.check_in_time)}</span>
                              {record.late_minutes > 0 && (
                                <Badge variant="destructive" className="text-xs">
                                  +{record.late_minutes}m
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className="font-mono text-sm">{formatTime(record.check_out_time)}</span>
                          </TableCell>
                          <TableCell>
                            <span className="font-mono text-sm">{hours}</span>
                          </TableCell>
                          <TableCell>{getStatusBadge(record.status)}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-foreground/50" />
                              <span className="text-sm">{record.notes || "Office"}</span>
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
                                <DropdownMenuItem
                                  onClick={() => {
                                    setSelectedAttendance(record);
                                    setUpdateCheckIn(record.check_in_time || "");
                                    setUpdateCheckOut(record.check_out_time || "");
                                    setShowUpdateModal(true);
                                  }}
                                >
                                  <Edit className="w-4 h-4 mr-2" />
                                  Edit Record
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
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

      {/* Update Attendance Modal */}
      <Dialog open={showUpdateModal} onOpenChange={setShowUpdateModal}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Update Attendance Record</DialogTitle>
            <DialogDescription>
              Update the attendance record. All changes will be logged with a reason.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="checkIn">Check In Time</Label>
              <Input
                id="checkIn"
                type="datetime-local"
                value={updateCheckIn ? new Date(updateCheckIn).toISOString().slice(0, 16) : ""}
                onChange={(e) => setUpdateCheckIn(e.target.value ? new Date(e.target.value).toISOString() : "")}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="checkOut">Check Out Time</Label>
              <Input
                id="checkOut"
                type="datetime-local"
                value={updateCheckOut ? new Date(updateCheckOut).toISOString().slice(0, 16) : ""}
                onChange={(e) => setUpdateCheckOut(e.target.value ? new Date(e.target.value).toISOString() : "")}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reason">Reason for Update *</Label>
              <Textarea
                id="reason"
                placeholder="Please provide a reason for this update..."
                value={updateReason}
                onChange={(e) => setUpdateReason(e.target.value)}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowUpdateModal(false);
                setUpdateReason("");
                setUpdateCheckIn("");
                setUpdateCheckOut("");
                setSelectedAttendance(null);
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpdateAttendance}
              disabled={!updateReason || isLoading}
              className={themeClasses.primaryButton}
            >
              {isLoading ? "Updating..." : "Update Record"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
