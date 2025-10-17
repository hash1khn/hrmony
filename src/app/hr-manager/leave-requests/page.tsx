"use client";

import React, { useState } from 'react';
import { motion } from "framer-motion";
import { 
  Calendar, 
  Clock, 
  User, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Search,
  Filter,
  Download,
  Eye,
  Edit,
  MoreHorizontal,
  TrendingUp,
  TrendingDown,
  Users,
  CalendarDays,
  Timer,
  FileText,
  Send,
  Clock3,
  AlertCircle,
  CheckCircle2,
  X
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
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types/auth.types';
import { useTheme } from '@/hooks/useTheme';

export default function HRManagerLeaveRequests() {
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
  const [selectedType, setSelectedType] = useState("");
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [showRejectionModal, setShowRejectionModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  // Sample leave request data
  const leaveRequests = [
    {
      id: 1,
      employeeId: "EMP001",
      name: "John Doe",
      email: "john@company.com",
      department: "Engineering",
      position: "Senior Developer",
      leaveType: "Annual Leave",
      startDate: "2024-01-20",
      endDate: "2024-01-25",
      totalDays: 5,
      reason: "Family vacation",
      status: "Pending",
      submittedDate: "2024-01-15",
      avatar: "https://api.dicebear.com/7.x/initials/svg?seed=John%20Doe",
      priority: "Normal",
      manager: "Sarah Johnson",
      remainingBalance: 15
    },
    {
      id: 2,
      employeeId: "EMP002",
      name: "Jane Smith",
      email: "jane@company.com",
      department: "Design",
      position: "UI/UX Designer",
      leaveType: "Sick Leave",
      startDate: "2024-01-18",
      endDate: "2024-01-18",
      totalDays: 1,
      reason: "Medical appointment",
      status: "Approved",
      submittedDate: "2024-01-17",
      avatar: "https://api.dicebear.com/7.x/initials/svg?seed=Jane%20Smith",
      priority: "High",
      manager: "Mike Davis",
      remainingBalance: 8
    },
    {
      id: 3,
      employeeId: "EMP003",
      name: "Bob Wilson",
      email: "bob@company.com",
      department: "Sales",
      position: "Sales Manager",
      leaveType: "Personal Leave",
      startDate: "2024-01-22",
      endDate: "2024-01-24",
      totalDays: 3,
      reason: "Personal matters",
      status: "Rejected",
      submittedDate: "2024-01-16",
      avatar: "https://api.dicebear.com/7.x/initials/svg?seed=Bob%20Wilson",
      priority: "Normal",
      manager: "Lisa Wilson",
      remainingBalance: 12,
      rejectionReason: "Insufficient notice period"
    },
    {
      id: 4,
      employeeId: "EMP004",
      name: "Alice Brown",
      email: "alice@company.com",
      department: "Marketing",
      position: "Marketing Lead",
      leaveType: "Maternity Leave",
      startDate: "2024-02-01",
      endDate: "2024-05-01",
      totalDays: 90,
      reason: "Maternity leave",
      status: "Approved",
      submittedDate: "2024-01-10",
      avatar: "https://api.dicebear.com/7.x/initials/svg?seed=Alice%20Brown",
      priority: "High",
      manager: "Robert Brown",
      remainingBalance: 0
    },
    {
      id: 5,
      employeeId: "EMP005",
      name: "David Lee",
      email: "david@company.com",
      department: "Engineering",
      position: "Junior Developer",
      leaveType: "Emergency Leave",
      startDate: "2024-01-19",
      endDate: "2024-01-19",
      totalDays: 1,
      reason: "Family emergency",
      status: "Pending",
      submittedDate: "2024-01-19",
      avatar: "https://api.dicebear.com/7.x/initials/svg?seed=David%20Lee",
      priority: "High",
      manager: "Sarah Johnson",
      remainingBalance: 10
    },
    {
      id: 6,
      employeeId: "EMP006",
      name: "Karen Hall",
      email: "karen@company.com",
      department: "Engineering",
      position: "Backend Developer",
      leaveType: "Annual Leave",
      startDate: "2024-02-15",
      endDate: "2024-02-20",
      totalDays: 6,
      reason: "Holiday trip",
      status: "Pending",
      submittedDate: "2024-01-18",
      avatar: "https://api.dicebear.com/7.x/initials/svg?seed=Karen%20Hall",
      priority: "Normal",
      manager: "Sarah Johnson",
      remainingBalance: 18
    }
  ];

  const departments = ["All", "Engineering", "Design", "Sales", "Marketing", "HR", "Finance"];
  const statuses = ["All", "Pending", "Approved", "Rejected"];
  const leaveTypes = ["All", "Annual Leave", "Sick Leave", "Personal Leave", "Maternity Leave", "Emergency Leave"];
  const priorities = ["All", "High", "Normal", "Low"];

  // Filter leave requests
  const filteredRequests = leaveRequests.filter((request) => {
    const matchesSearch = 
      request.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.employeeId.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesDepartment = 
      selectedDepartment === "" || 
      selectedDepartment === "All" || 
      request.department === selectedDepartment;
    
    const matchesStatus = 
      selectedStatus === "" || 
      selectedStatus === "All" || 
      request.status === selectedStatus;

    const matchesType = 
      selectedType === "" || 
      selectedType === "All" || 
      request.leaveType === selectedType;

    return matchesSearch && matchesDepartment && matchesStatus && matchesType;
  });

  // Calculate statistics
  const totalRequests = leaveRequests.length;
  const pendingRequests = leaveRequests.filter(r => r.status === "Pending").length;
  const approvedRequests = leaveRequests.filter(r => r.status === "Approved").length;
  const rejectedRequests = leaveRequests.filter(r => r.status === "Rejected").length;
  const highPriorityRequests = leaveRequests.filter(r => r.priority === "High" && r.status === "Pending").length;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Pending":
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100"><Clock3 className="w-3 h-3 mr-1" />Pending</Badge>;
      case "Approved":
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100"><CheckCircle2 className="w-3 h-3 mr-1" />Approved</Badge>;
      case "Rejected":
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100"><X className="w-3 h-3 mr-1" />Rejected</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "High":
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100"><AlertCircle className="w-3 h-3 mr-1" />High</Badge>;
      case "Normal":
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Normal</Badge>;
      case "Low":
        return <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-100">Low</Badge>;
      default:
        return <Badge variant="secondary">{priority}</Badge>;
    }
  };

  const handleApprove = (request: any) => {
    setSelectedRequest(request);
    setShowApprovalModal(true);
  };

  const handleReject = (request: any) => {
    setSelectedRequest(request);
    setShowRejectionModal(true);
  };

  return (
    <div className="space-y-8" style={cssVariables}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className={`text-3xl font-bold ${themeClasses.primaryText}`}>Leave Request Management</h1>
          <p className="text-foreground/70 mt-2">
            Review, approve, and manage employee leave requests
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className={themeClasses.secondaryButton}>
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </Button>
          <Button className={themeClasses.primaryButton}>
            <Calendar className="w-4 h-4 mr-2" />
            Calendar View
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
                  <FileText className={`w-6 h-6 ${themeClasses.primaryIcon}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{totalRequests}</p>
                  <p className="text-sm text-foreground/70">Total Requests</p>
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
                  <Clock3 className={`w-6 h-6 ${themeClasses.primaryIcon}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{pendingRequests}</p>
                  <p className="text-sm text-foreground/70">Pending</p>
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
                  <CheckCircle2 className={`w-6 h-6 ${themeClasses.primaryIcon}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{approvedRequests}</p>
                  <p className="text-sm text-foreground/70">Approved</p>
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
                  <AlertTriangle className={`w-6 h-6 ${themeClasses.primaryIcon}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{highPriorityRequests}</p>
                  <p className="text-sm text-foreground/70">High Priority</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="requests" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="requests">Leave Requests</TabsTrigger>
          <TabsTrigger value="calendar">Calendar</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        {/* Leave Requests Tab */}
        <TabsContent value="requests" className="space-y-6">
          {/* Filters */}
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col gap-4">
                <div className="flex gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-foreground/50" />
                    <Input
                      placeholder="Search employees or requests..."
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
                    className="px-3 py-2 border border-input rounded-md min-w-[150px]"
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                  >
                    {leaveTypes.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
                <p className="text-sm text-muted-foreground">
                  Showing {filteredRequests.length} of {totalRequests} requests
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Leave Requests Table */}
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className={`${theme.primary}/20 hover:${theme.primary}/30 rounded-t-lg`}>
                    <TableHead className={`${themeClasses.primaryText} font-semibold rounded-tl-lg`}>Employee</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Leave Type</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Dates</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Duration</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Status</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Priority</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Manager</TableHead>
                    <TableHead className={`text-right ${themeClasses.primaryText} font-semibold rounded-tr-lg`}>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRequests.map((request) => (
                    <TableRow key={request.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="w-8 h-8">
                            <AvatarImage src={request.avatar} />
                            <AvatarFallback className="text-xs">
                              {request.name.split(' ').map((n: string) => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium">{request.name}</div>
                            <div className="text-sm text-foreground/70">{request.department}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{request.leaveType}</div>
                          <div className="text-sm text-foreground/70">{request.reason}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-mono text-sm">{request.startDate}</div>
                          <div className="font-mono text-sm text-foreground/70">to {request.endDate}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <CalendarDays className="w-4 h-4 text-foreground/50" />
                          <span className="font-medium">{request.totalDays} days</span>
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(request.status)}</TableCell>
                      <TableCell>{getPriorityBadge(request.priority)}</TableCell>
                      <TableCell>
                        <div className="text-sm">{request.manager}</div>
                        <div className="text-xs text-foreground/70">Balance: {request.remainingBalance} days</div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center gap-2 justify-end">
                          {request.status === "Pending" && (
                            <>
                              <Button
                                size="sm"
                                onClick={() => handleApprove(request)}
                                className="bg-green-600 hover:bg-green-700 text-white"
                              >
                                <CheckCircle className="w-4 h-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleReject(request)}
                              >
                                <XCircle className="w-4 h-4" />
                              </Button>
                            </>
                          )}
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
                                Edit Request
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <Download className="w-4 h-4 mr-2" />
                                Export Data
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Calendar Tab */}
        <TabsContent value="calendar" className="space-y-6">
          <Card className="frosted-glass">
            <CardHeader>
              <CardTitle>Leave Calendar</CardTitle>
              <CardDescription>Visual calendar view of all leave requests and approvals</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-7 gap-2 mb-4">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                  <div key={day} className="text-center font-semibold text-sm text-foreground/70 p-2">
                    {day}
                  </div>
                ))}
              </div>
              <div className="text-center py-12 text-foreground/50">
                <Calendar className="w-12 h-12 mx-auto mb-4" />
                <p>Calendar view will be implemented here</p>
                <p className="text-sm">This would show a monthly calendar with leave requests highlighted</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Reports Tab */}
        <TabsContent value="reports" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="frosted-glass">
              <CardHeader>
                <CardTitle>Leave Summary Report</CardTitle>
                <CardDescription>Monthly leave summary and trends</CardDescription>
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
                <CardDescription>Department-wise leave patterns</CardDescription>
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
                <CardTitle>Employee Leave Balance</CardTitle>
                <CardDescription>Individual employee leave balances</CardDescription>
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
              <CardTitle>Leave Policy Settings</CardTitle>
              <CardDescription>Configure leave policies and approval workflows</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="annualLeave">Annual Leave Days</Label>
                  <Input id="annualLeave" placeholder="21 days" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sickLeave">Sick Leave Days</Label>
                  <Input id="sickLeave" placeholder="10 days" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="noticePeriod">Minimum Notice Period (days)</Label>
                  <Input id="noticePeriod" placeholder="7 days" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="maxConsecutive">Max Consecutive Days</Label>
                  <Input id="maxConsecutive" placeholder="14 days" />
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

      {/* Approval Modal */}
      {showApprovalModal && selectedRequest && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md mx-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-600">
                <CheckCircle className="w-5 h-5" />
                Approve Leave Request
              </CardTitle>
              <CardDescription>
                Approve leave request for {selectedRequest.name}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-green-50 rounded-lg">
                <div className="font-medium">{selectedRequest.leaveType}</div>
                <div className="text-sm text-green-700">
                  {selectedRequest.startDate} to {selectedRequest.endDate} ({selectedRequest.totalDays} days)
                </div>
                <div className="text-sm text-green-600 mt-1">{selectedRequest.reason}</div>
              </div>
              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={() => setShowApprovalModal(false)}>
                  Cancel
                </Button>
                <Button 
                  className="bg-green-600 hover:bg-green-700"
                  onClick={() => {
                    // Handle approval logic here
                    setShowApprovalModal(false);
                  }}
                >
                  Approve Request
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Rejection Modal */}
      {showRejectionModal && selectedRequest && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md mx-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-600">
                <XCircle className="w-5 h-5" />
                Reject Leave Request
              </CardTitle>
              <CardDescription>
                Reject leave request for {selectedRequest.name}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-red-50 rounded-lg">
                <div className="font-medium">{selectedRequest.leaveType}</div>
                <div className="text-sm text-red-700">
                  {selectedRequest.startDate} to {selectedRequest.endDate} ({selectedRequest.totalDays} days)
                </div>
                <div className="text-sm text-red-600 mt-1">{selectedRequest.reason}</div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="rejectionReason">Rejection Reason</Label>
                <Textarea
                  id="rejectionReason"
                  placeholder="Please provide a reason for rejection..."
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                />
              </div>
              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={() => setShowRejectionModal(false)}>
                  Cancel
                </Button>
                <Button 
                  variant="destructive"
                  onClick={() => {
                    // Handle rejection logic here
                    setShowRejectionModal(false);
                    setRejectionReason("");
                  }}
                >
                  Reject Request
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
