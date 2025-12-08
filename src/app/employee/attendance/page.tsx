"use client";

import React, { useState } from 'react';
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
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/hooks/useTheme';
import { useToast } from '@/components/ui/use-toast';

export default function EmployeeAttendance() {
  const { user } = useAuth();
  const { theme, themeClasses, cssVariables } = useTheme();
  const { toast } = useToast();
  
  // State management
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [checkInTime, setCheckInTime] = useState<string | null>(null);
  const [checkOutTime, setCheckOutTime] = useState<string | null>(null);
  const [location, setLocation] = useState<string>("Office");
  const [selectedDateRange, setSelectedDateRange] = useState("This Month");

  // Sample attendance history data (in real app, this would come from API)
  const attendanceHistory = [
    {
      id: 1,
      date: "2024-01-15",
      checkIn: "08:45 AM",
      checkOut: "05:30 PM",
      totalHours: "8h 45m",
      status: "Present",
      location: "Office",
      overtime: "45m",
      lateMinutes: 0,
    },
    {
      id: 2,
      date: "2024-01-14",
      checkIn: "09:15 AM",
      checkOut: "06:00 PM",
      totalHours: "8h 45m",
      status: "Late",
      location: "Office",
      overtime: "45m",
      lateMinutes: 15,
    },
    {
      id: 3,
      date: "2024-01-13",
      checkIn: "08:00 AM",
      checkOut: "05:00 PM",
      totalHours: "9h 0m",
      status: "Present",
      location: "Office",
      overtime: "0m",
      lateMinutes: 0,
    },
    {
      id: 4,
      date: "2024-01-12",
      checkIn: "-",
      checkOut: "-",
      totalHours: "0h 0m",
      status: "Absent",
      location: "-",
      overtime: "0m",
      lateMinutes: 0,
    },
    {
      id: 5,
      date: "2024-01-11",
      checkIn: "08:30 AM",
      checkOut: "05:15 PM",
      totalHours: "8h 45m",
      status: "Present",
      location: "Remote",
      overtime: "15m",
      lateMinutes: 0,
    },
    {
      id: 6,
      date: "2024-01-10",
      checkIn: "09:30 AM",
      checkOut: "06:30 PM",
      totalHours: "9h 0m",
      status: "Late",
      location: "Office",
      overtime: "30m",
      lateMinutes: 30,
    },
  ];

  // Calculate statistics
  const totalDays = attendanceHistory.length;
  const presentDays = attendanceHistory.filter(r => r.status === "Present" || r.status === "Late").length;
  const absentDays = attendanceHistory.filter(r => r.status === "Absent").length;
  const lateDays = attendanceHistory.filter(r => r.status === "Late").length;
  const attendanceRate = totalDays > 0 ? ((presentDays / totalDays) * 100).toFixed(1) : "0";
  
  // Calculate total hours worked
  const totalHoursWorked = attendanceHistory
    .filter(r => r.status === "Present" || r.status === "Late")
    .reduce((total, record) => {
      const hours = record.totalHours.match(/(\d+)h/)?.[1] || "0";
      const minutes = record.totalHours.match(/(\d+)m/)?.[1] || "0";
      return total + parseInt(hours) + parseInt(minutes) / 60;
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
  const handleCheckIn = () => {
    const currentTime = getCurrentTime();
    setCheckInTime(currentTime);
    setIsCheckedIn(true);
    setCheckOutTime(null);
    
    // In real app, this would call an API
    toast({
      title: "Checked In Successfully",
      description: `You checked in at ${currentTime}`,
    });
  };

  // Handle check out
  const handleCheckOut = () => {
    const currentTime = getCurrentTime();
    setCheckOutTime(currentTime);
    setIsCheckedIn(false);
    
    // Calculate hours worked
    if (checkInTime) {
      // In real app, this would calculate from actual timestamps
      toast({
        title: "Checked Out Successfully",
        description: `You checked out at ${currentTime}`,
      });
    }
  };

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
    <div className="space-y-8" style={cssVariables}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className={`text-3xl font-bold ${themeClasses.primaryText}`}>My Attendance</h1>
          <p className="text-foreground/70 mt-2">
            Mark your attendance and view your attendance history
          </p>
        </div>
        <Button variant="outline" className={themeClasses.secondaryButton}>
          <Download className="w-4 h-4 mr-2" />
          Export Report
        </Button>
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
                <div className={`w-12 h-12 ${theme.secondaryColor}/20 rounded-full flex items-center justify-center`}>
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
                <div className={`w-12 h-12 ${theme.accentColor}/20 rounded-full flex items-center justify-center`}>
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
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                    <Clock className="w-4 h-4 text-white" />
                  </div>
                  Today's Attendance
                </CardTitle>
                <CardDescription className="text-sm text-foreground/60">
                  {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Current Status */}
                <div className="text-center p-6 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
                  <div className="text-4xl font-bold text-foreground mb-2">
                    {getCurrentTime()}
                  </div>
                  <div className="text-sm text-foreground/60">Current Time</div>
                </div>

                {/* Check In/Out Times */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-800">
                    <div className="flex items-center gap-2 mb-2">
                      <LogIn className="w-4 h-4 text-green-600 dark:text-green-400" />
                      <span className="text-sm font-medium text-green-600 dark:text-green-400">Check In</span>
                    </div>
                    <div className="text-xl font-bold text-foreground">
                      {checkInTime || "-"}
                    </div>
                  </div>
                  <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800">
                    <div className="flex items-center gap-2 mb-2">
                      <LogOut className="w-4 h-4 text-red-600 dark:text-red-400" />
                      <span className="text-sm font-medium text-red-600 dark:text-red-400">Check Out</span>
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
                    >
                      <LogIn className="w-5 h-5 mr-2" />
                      Check In
                    </Button>
                  ) : (
                    <Button 
                      className={`w-full bg-red-600 hover:bg-red-700 text-white`}
                      onClick={handleCheckOut}
                      size="lg"
                    >
                      <LogOut className="w-5 h-5 mr-2" />
                      Check Out
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Today's Summary */}
            <Card className="frosted-glass">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserCheck className="w-5 h-5" />
                  Today's Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                    <span className="text-sm font-medium text-foreground/80">Status</span>
                    {isCheckedIn ? (
                      <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                        <CheckCircle className="w-3 h-3 mr-1" />Checked In
                      </Badge>
                    ) : checkInTime ? (
                      <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-100">
                        <Clock className="w-3 h-3 mr-1" />Checked Out
                      </Badge>
                    ) : (
                      <Badge variant="secondary">Not Checked In</Badge>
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
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col gap-4">
                <div className="flex gap-4">
                  <select
                    className="px-3 py-2 border border-input rounded-md min-w-[150px] bg-background"
                    value={selectedDateRange}
                    onChange={(e) => setSelectedDateRange(e.target.value)}
                  >
                    <option value="Today">Today</option>
                    <option value="This Week">This Week</option>
                    <option value="This Month">This Month</option>
                    <option value="Last Month">Last Month</option>
                    <option value="All Time">All Time</option>
                  </select>
                </div>
                <p className="text-sm text-muted-foreground">
                  Showing {attendanceHistory.length} records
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
                    <TableHead className={`${themeClasses.primaryText} font-semibold rounded-tl-lg`}>Date</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Check In</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Check Out</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Total Hours</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Status</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold rounded-tr-lg`}>Location</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {attendanceHistory.map((record) => (
                    <TableRow key={record.id}>
                      <TableCell>
                        <div className="font-medium">{formatDate(record.date)}</div>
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
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

