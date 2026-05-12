"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { motion } from "framer-motion";
import { 
  Clock, 
  CheckCircle, 
  XCircle, 
  Calendar,
  Download,
  LogIn,
  LogOut,
  MapPin,
  TrendingUp,
  UserCheck,
  Timer,
  CalendarDays
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { useTheme } from '@/hooks/useTheme';
import { useToast } from '@/components/ui/use-toast';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchMyAttendance, markAttendance } from '@/store/slices/attendanceSlice';
import { AttendanceViewType, AttendanceStatus, AttendanceAction } from '@/types/attendance.types';

export default function EmployeeAttendance() {
  const { themeClasses, cssVariables } = useTheme();
  const { toast } = useToast();
  const dispatch = useAppDispatch();

  // Redux state
  const attendances = useAppSelector((state) => state.attendance.myAttendances) ?? [];
  const summary = useAppSelector((state) => state.attendance.mySummary) ?? null;
  const isLoading = useAppSelector((state) => state.attendance.isLoading);
  const error = useAppSelector((state) => state.attendance.error) ?? null;
  const viewInfo = useAppSelector((state) => state.attendance.myViewInfo) ?? null;
  
  // State management
  const [viewType, setViewType] = useState<AttendanceViewType>(AttendanceViewType.MONTHLY);
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [location, setLocation] = useState<string>("Office");
  const [isActionLoading, setIsActionLoading] = useState(false);
  
  // Memoize query to prevent unnecessary re-renders
  const attendanceQuery = useMemo(() => ({
    view: viewType,
    date: selectedDate,
    limit: 100,
  }), [viewType, selectedDate]);
  
  // Fetch attendance data via Redux
  useEffect(() => {
    dispatch(fetchMyAttendance(attendanceQuery));
  }, [dispatch, attendanceQuery]);

  // Get today's attendance record
  const today = new Date().toISOString().split('T')[0];
  const todayAttendance = attendances.find(a => a.date === today);
  const isCheckedIn = todayAttendance?.check_in_time !== null && todayAttendance?.check_out_time === null;
  const checkInTime = todayAttendance?.check_in_time 
    ? new Date(todayAttendance.check_in_time).toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
      })
    : null;
  const checkOutTime = todayAttendance?.check_out_time 
    ? new Date(todayAttendance.check_out_time).toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
      })
    : null;

  // Calculate statistics from summary
  const totalDays = summary?.total_days || 0;
  const presentDays = summary?.present || 0;
  const lateDays = summary?.late || 0;
  const attendanceRate = totalDays > 0 
    ? (((presentDays + (summary?.half_day || 0)) / totalDays) * 100).toFixed(1) 
    : "0";
  
  // Calculate total hours worked from attendances
  const totalHoursWorked = attendances
    .filter(a => a.check_in_time && a.check_out_time)
    .reduce((total, record) => {
      if (record.check_in_time && record.check_out_time) {
        const checkIn = new Date(record.check_in_time);
        const checkOut = new Date(record.check_out_time);
        const hours = (checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60);
        return total + hours;
      }
      return total;
    }, 0);

  // Get current time
  const getCurrentTime = () => {
    return new Date().toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  // Handle check in
  const handleCheckIn = async () => {
    try {
      setIsActionLoading(true);
      const result = await dispatch(markAttendance({
        action: AttendanceAction.CHECK_IN,
        notes: location !== "Office" ? `Location: ${location}` : undefined,
      }));
      if (markAttendance.rejected.match(result)) {
        throw new Error(result.error.message || 'Failed to check in');
      }
      dispatch(fetchMyAttendance(attendanceQuery));
      toast({
        title: "Checked In Successfully",
        description: `You checked in at ${getCurrentTime()}`,
      });
    } catch (err) {
      toast({
        title: "Check In Failed",
        description: err instanceof Error ? err.message : "Failed to check in",
        variant: "destructive",
      });
    } finally {
      setIsActionLoading(false);
    }
  };

  // Handle check out
  const handleCheckOut = async () => {
    try {
      setIsActionLoading(true);
      const result = await dispatch(markAttendance({
        action: AttendanceAction.CHECK_OUT,
        notes: location !== "Office" ? `Location: ${location}` : undefined,
      }));
      if (markAttendance.rejected.match(result)) {
        throw new Error(result.error.message || 'Failed to check out');
      }
      dispatch(fetchMyAttendance(attendanceQuery));
      toast({
        title: "Checked Out Successfully",
        description: `You checked out at ${getCurrentTime()}`,
      });
    } catch (err) {
      toast({
        title: "Check Out Failed",
        description: err instanceof Error ? err.message : "Failed to check out",
        variant: "destructive",
      });
    } finally {
      setIsActionLoading(false);
    }
  };

  const exportToCSV = () => {
    const headers = ["Date", "Check In", "Check Out", "Hours", "Status", "Late Minutes", "Notes"];
    const rows = attendances.map(record => {
      const date = new Date(record.date).toLocaleDateString();
      const ci = record.check_in_time ? new Date(record.check_in_time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }) : "-";
      const co = record.check_out_time ? new Date(record.check_out_time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }) : "-";
      const hours = calculateHours(record.check_in_time, record.check_out_time);
      return [date, ci, co, hours, record.status || "-", record.late_minutes ?? 0, record.notes || ""];
    });
    const csv = [headers, ...rows].map(row => row.map(v => `"${v}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `my_attendance_${viewType}_${selectedDate}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getStatusBadge = (status: AttendanceStatus) => {
    switch (status) {
      case AttendanceStatus.PRESENT:
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-[hsl(var(--theme-primary))] shadow-none hover:bg-transparent"><CheckCircle className="w-3 h-3 mr-1" />Present</Badge>;
      case AttendanceStatus.LATE:
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-[hsl(var(--theme-primary))] shadow-none hover:bg-transparent"><Clock className="w-3 h-3 mr-1" />Late</Badge>;
      case AttendanceStatus.ABSENT:
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-[hsl(var(--theme-secondary))] shadow-none hover:bg-transparent"><XCircle className="w-3 h-3 mr-1" />Absent</Badge>;
      case AttendanceStatus.HALF_DAY:
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-[hsl(var(--theme-primary))] shadow-none hover:bg-transparent"><Clock className="w-3 h-3 mr-1" />Half Day</Badge>;
      case AttendanceStatus.ON_LEAVE:
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-[hsl(var(--theme-primary))] shadow-none hover:bg-transparent"><Calendar className="w-3 h-3 mr-1" />On Leave</Badge>;
      case AttendanceStatus.HOLIDAY:
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-[hsl(var(--theme-primary))] shadow-none hover:bg-transparent"><Calendar className="w-3 h-3 mr-1" />Holiday</Badge>;
      case AttendanceStatus.WEEKEND:
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-gray-800 shadow-none hover:bg-transparent"><Calendar className="w-3 h-3 mr-1" />Weekend</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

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

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  return (
    <div className="space-y-6 sm:space-y-8" style={cssVariables}>
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className={`text-2xl sm:text-3xl font-bold ${themeClasses.primaryText}`}>My Attendance</h1>
          <p className="text-foreground/70 mt-2">
            Mark your attendance and view your attendance history
          </p>
        </div>
        <Button variant="outline" className={`w-full sm:w-auto ${themeClasses.secondaryButton}`} onClick={exportToCSV}>
          <Download className="w-4 h-4 mr-2" />
          Export CSV
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
        >
          <Card className={`frosted-glass ${themeClasses.gradientCard}`}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-[hsl(var(--theme-primary))]/10 rounded-full flex items-center justify-center">
                  <CalendarDays className={`w-6 h-6 ${themeClasses.primaryIcon}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{presentDays}</p>
                  <p className="text-sm text-foreground/70">Days Present</p>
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
                <div className="w-12 h-12 bg-[hsl(var(--theme-primary))]/10 rounded-full flex items-center justify-center">
                  <Clock className={`w-6 h-6 ${themeClasses.primaryIcon}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{lateDays}</p>
                  <p className="text-sm text-foreground/70">Late Arrivals</p>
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
                <div className="w-12 h-12 bg-[hsl(var(--theme-accent))]/10 rounded-full flex items-center justify-center">
                  <Timer className={`w-6 h-6 ${themeClasses.primaryIcon}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{totalHoursWorked.toFixed(1)}h</p>
                  <p className="text-sm text-foreground/70">Total Hours</p>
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
                <div className="w-12 h-12 bg-[hsl(var(--theme-primary))]/10 rounded-full flex items-center justify-center">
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
      <Tabs defaultValue="mark" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="mark">Mark Attendance</TabsTrigger>
          <TabsTrigger value="history">Attendance History</TabsTrigger>
        </TabsList>

        {/* Mark Attendance Tab */}
        <TabsContent value="mark" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Check In/Out Card */}
            <Card className="frosted-glass overflow-hidden">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-xl">
                  <div className="w-8 h-8 bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-accent))] rounded-lg flex items-center justify-center">
                    <Clock className="w-4 h-4 text-white" />
                  </div>
                  Today&apos;s Attendance
                </CardTitle>
                <CardDescription className="text-sm text-foreground/60">
                  {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Current Status */}
                <div className="text-center p-6 bg-gradient-to-r from-[hsl(var(--theme-primary))]/10 to-[hsl(var(--theme-accent))]/10 rounded-xl border border-[hsl(var(--theme-primary))]/20 shadow-sm">
                  <div className="text-4xl font-bold text-foreground mb-2">
                    {getCurrentTime()}
                  </div>
                  <div className="text-sm text-foreground/60">Current Time</div>
                </div>

                {/* Check In/Out Times */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-[hsl(var(--theme-primary))]/10 rounded-xl border border-[hsl(var(--theme-primary))]/20 shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                      <LogIn className="w-4 h-4 text-[hsl(var(--theme-primary))]" />
                      <span className="text-sm font-medium text-[hsl(var(--theme-primary))]">Check In</span>
                    </div>
                    <div className="text-xl font-bold text-foreground">
                      {checkInTime || "-"}
                    </div>
                  </div>
                  <div className="p-4 bg-[hsl(var(--theme-secondary))]/10 rounded-xl border border-[hsl(var(--theme-secondary))]/20 shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                      <LogOut className="w-4 h-4 text-[hsl(var(--theme-secondary))]" />
                      <span className="text-sm font-medium text-[hsl(var(--theme-secondary))]">Check Out</span>
                    </div>
                    <div className="text-xl font-bold text-foreground">
                      {checkOutTime || "-"}
                    </div>
                  </div>
                </div>

                {/* Location Selection */}
                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <select
                    id="location"
                    className="w-full px-3 py-2 border border-input rounded-md bg-background"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                  >
                    <option value="Office">Office</option>
                    <option value="Remote">Remote</option>
                    <option value="On-site">On-site</option>
                  </select>
                </div>

                {/* Action Buttons */}
                <div className="space-y-3">
                  {!isCheckedIn ? (
                    <Button 
                      className={`w-full ${themeClasses.primaryButton}`}
                      onClick={handleCheckIn}
                      size="lg"
                      disabled={isActionLoading || isLoading}
                    >
                      <LogIn className="w-5 h-5 mr-2" />
                      {isActionLoading ? "Checking In..." : "Check In"}
                    </Button>
                  ) : (
                    <Button 
                      className="w-full bg-[hsl(var(--theme-secondary))] text-white hover:bg-[hsl(var(--theme-accent))]"
                      onClick={handleCheckOut}
                      size="lg"
                      disabled={isActionLoading || isLoading}
                    >
                      <LogOut className="w-5 h-5 mr-2" />
                      {isActionLoading ? "Checking Out..." : "Check Out"}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Today's Summary */}
            <Card className="frosted-glass">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-[hsl(var(--theme-primary))]" />
                  Today&apos;s Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                    <span className="text-sm font-medium text-foreground/80">Status</span>
                    {isCheckedIn ? (
                      <Badge variant="outline" className="border-transparent bg-transparent font-bold text-[hsl(var(--theme-primary))] shadow-none hover:bg-transparent">
                        <CheckCircle className="w-3 h-3 mr-1" />Checked In
                      </Badge>
                    ) : checkInTime ? (
                      <Badge variant="outline" className="border-transparent bg-transparent font-bold text-[hsl(var(--theme-secondary))] shadow-none hover:bg-transparent">
                        <Clock className="w-3 h-3 mr-1" />Checked Out
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="border-transparent bg-transparent font-bold text-gray-700 shadow-none hover:bg-transparent">Not Checked In</Badge>
                    )}
                  </div>
                  
                  {checkInTime && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                        <span className="text-sm font-medium text-foreground/80">Check In Time</span>
                        <span className="font-mono text-sm font-bold">{checkInTime}</span>
                      </div>
                      {checkOutTime && (
                        <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                          <span className="text-sm font-medium text-foreground/80">Check Out Time</span>
                          <span className="font-mono text-sm font-bold">{checkOutTime}</span>
                        </div>
                      )}
                      <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                        <span className="text-sm font-medium text-foreground/80">Location</span>
                        <div className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-foreground/50" />
                          <span className="text-sm font-medium">{location}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Attendance History Tab */}
        <TabsContent value="history" className="space-y-6">
          {/* Filters */}
          <Card className="frosted-glass">
            <CardContent className="p-6">
              <div className="flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row gap-3">
                  <select
                    className="w-full sm:w-auto px-3 py-2 border border-input rounded-md bg-background"
                    value={viewType}
                    onChange={(e) => setViewType(e.target.value as AttendanceViewType)}
                  >
                    <option value={AttendanceViewType.DAILY}>Daily</option>
                    <option value={AttendanceViewType.WEEKLY}>Weekly</option>
                    <option value={AttendanceViewType.MONTHLY}>Monthly</option>
                  </select>
                  <Input
                    type="date"
                    className="w-full sm:w-auto px-3 py-2 border border-input rounded-md"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                  />
                </div>
                {viewInfo && (
                  <p className="text-sm text-muted-foreground">
                    Showing {attendances.length} records from {new Date(viewInfo.dateFrom).toLocaleDateString()} to {new Date(viewInfo.dateTo).toLocaleDateString()}
                  </p>
                )}
                {error && (
                  <p className="text-sm text-red-600">{error}</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Attendance Table */}
          <Card className="frosted-glass overflow-hidden">
            <CardContent className="p-0">
              <div className="w-full overflow-x-auto">
                <Table className="min-w-[760px]">
                  <TableHeader>
                    <TableRow className="bg-[hsl(var(--theme-primary))]/10 hover:bg-[hsl(var(--theme-primary))]/15 rounded-t-lg">
                      <TableHead className={`${themeClasses.primaryText} font-semibold rounded-tl-lg`}>Date</TableHead>
                      <TableHead className={`${themeClasses.primaryText} font-semibold`}>Check In</TableHead>
                      <TableHead className={`${themeClasses.primaryText} font-semibold`}>Check Out</TableHead>
                      <TableHead className={`${themeClasses.primaryText} font-semibold`}>Total Hours</TableHead>
                      <TableHead className={`${themeClasses.primaryText} font-semibold`}>Status</TableHead>
                      <TableHead className={`${themeClasses.primaryText} font-semibold rounded-tr-lg`}>Location</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoading ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8">
                          Loading attendance records...
                        </TableCell>
                      </TableRow>
                    ) : attendances.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                          No attendance records found
                        </TableCell>
                      </TableRow>
                    ) : (
                      attendances.map((record) => {
                        const hours = calculateHours(record.check_in_time, record.check_out_time);
                        return (
                          <TableRow key={record.id}>
                            <TableCell>
                              <div className="font-medium">{formatDate(record.date)}</div>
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
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

