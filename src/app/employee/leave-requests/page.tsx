"use client";

import React, { useState } from 'react';
import { motion } from "framer-motion";
import { 
  Calendar, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Search,
  Filter,
  Download,
  Plus,
  CalendarDays,
  Timer,
  FileText,
  Send,
  Clock3,
  AlertCircle,
  CheckCircle2,
  X,
  Edit,
  Trash2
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
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/hooks/useTheme';
import { useToast } from '@/components/ui/use-toast';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchLeaveTypes } from '@/store/slices/leaveSlice';

export default function EmployeeLeaveRequests() {
  const { user } = useAuth();
  const { theme, themeClasses, cssVariables } = useTheme();
  const { toast } = useToast();
  const dispatch = useAppDispatch();
  const leaveTypes = useAppSelector((state) => state.leave.leaveTypes) ?? [];
  const leaveTypesLoading = useAppSelector((state) => state.leave.isLoading);
  
  React.useEffect(() => {
    dispatch(fetchLeaveTypes());
  }, [dispatch]);
  
  // State management
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [selectedType, setSelectedType] = useState("");
  const [showNewRequestModal, setShowNewRequestModal] = useState(false);
  const [newRequest, setNewRequest] = useState({
    leaveType: "",
    startDate: "",
    endDate: "",
    reason: "",
  });

  // Sample leave request data (in real app, this would come from API)
  const leaveRequests = [
    {
      id: 1,
      leaveType: "Annual Leave",
      startDate: "2024-01-20",
      endDate: "2024-01-25",
      totalDays: 5,
      reason: "Family vacation",
      status: "Pending",
      submittedDate: "2024-01-15",
      manager: "Sarah Johnson",
      rejectionReason: null,
    },
    {
      id: 2,
      leaveType: "Sick Leave",
      startDate: "2024-01-18",
      endDate: "2024-01-18",
      totalDays: 1,
      reason: "Medical appointment",
      status: "Approved",
      submittedDate: "2024-01-17",
      manager: "Sarah Johnson",
      rejectionReason: null,
    },
    {
      id: 3,
      leaveType: "Personal Leave",
      startDate: "2024-01-22",
      endDate: "2024-01-24",
      totalDays: 3,
      reason: "Personal matters",
      status: "Rejected",
      submittedDate: "2024-01-16",
      manager: "Sarah Johnson",
      rejectionReason: "Insufficient notice period",
    },
    {
      id: 4,
      leaveType: "Annual Leave",
      startDate: "2024-02-15",
      endDate: "2024-02-20",
      totalDays: 6,
      reason: "Holiday trip",
      status: "Pending",
      submittedDate: "2024-01-18",
      manager: "Sarah Johnson",
      rejectionReason: null,
    },
    {
      id: 5,
      leaveType: "Sick Leave",
      startDate: "2024-01-10",
      endDate: "2024-01-10",
      totalDays: 1,
      reason: "Feeling unwell",
      status: "Approved",
      submittedDate: "2024-01-10",
      manager: "Sarah Johnson",
      rejectionReason: null,
    },
  ];

  // Leave balance data
  const leaveBalance = {
    annualLeave: 15,
    sickLeave: 8,
    personalLeave: 5,
    emergencyLeave: 3,
    totalUsed: 6,
    totalRemaining: 25,
  };

  // Get leave types from API, with "All" option for filtering
  const leaveTypeOptions = ["All", ...leaveTypes.map(lt => lt.name)];
  const statuses = ["All", "Pending", "Approved", "Rejected"];

  // Filter leave requests
  const filteredRequests = leaveRequests.filter((request) => {
    const matchesSearch = 
      request.leaveType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.reason.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = 
      selectedStatus === "" || 
      selectedStatus === "All" || 
      request.status === selectedStatus;

    const matchesType = 
      selectedType === "" || 
      selectedType === "All" || 
      request.leaveType === selectedType;

    return matchesSearch && matchesStatus && matchesType;
  });

  // Calculate statistics
  const totalRequests = leaveRequests.length;
  const pendingRequests = leaveRequests.filter(r => r.status === "Pending").length;
  const approvedRequests = leaveRequests.filter(r => r.status === "Approved").length;
  const rejectedRequests = leaveRequests.filter(r => r.status === "Rejected").length;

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

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const handleSubmitNewRequest = () => {
    if (!newRequest.leaveType || !newRequest.startDate || !newRequest.endDate || !newRequest.reason) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    // In real app, this would call an API
    toast({
      title: "Leave Request Submitted",
      description: "Your leave request has been submitted for approval",
    });

    setShowNewRequestModal(false);
    setNewRequest({
      leaveType: "",
      startDate: "",
      endDate: "",
      reason: "",
    });
  };

  const calculateDays = () => {
    if (newRequest.startDate && newRequest.endDate) {
      const start = new Date(newRequest.startDate);
      const end = new Date(newRequest.endDate);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      return diffDays;
    }
    return 0;
  };

  return (
    <div className="space-y-8" style={cssVariables}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className={`text-3xl font-bold ${themeClasses.primaryText}`}>My Leave Requests</h1>
          <p className="text-foreground/70 mt-2">
            View and manage your leave requests
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className={themeClasses.secondaryButton}>
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </Button>
          <Button 
            className={themeClasses.primaryButton}
            onClick={() => setShowNewRequestModal(true)}
          >
            <Plus className="w-4 h-4 mr-2" />
            New Request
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
                  <CalendarDays className={`w-6 h-6 ${themeClasses.primaryIcon}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{leaveBalance.totalRemaining}</p>
                  <p className="text-sm text-foreground/70">Days Remaining</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="requests" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="requests">My Requests</TabsTrigger>
          <TabsTrigger value="balance">Leave Balance</TabsTrigger>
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
                      placeholder="Search leave requests..."
                      className="pl-10"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <select
                    className="px-3 py-2 border border-input rounded-md min-w-[150px] bg-background"
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    disabled={leaveTypesLoading}
                  >
                    {leaveTypeOptions.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                  <select
                    className="px-3 py-2 border border-input rounded-md min-w-[120px] bg-background"
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                  >
                    {statuses.map((status) => (
                      <option key={status} value={status}>{status}</option>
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
                    <TableHead className={`${themeClasses.primaryText} font-semibold rounded-tl-lg`}>Leave Type</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Dates</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Duration</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Reason</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Status</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Submitted</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Manager</TableHead>
                    <TableHead className={`text-right ${themeClasses.primaryText} font-semibold rounded-tr-lg`}>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRequests.map((request) => (
                    <TableRow key={request.id}>
                      <TableCell>
                        <div className="font-medium">{request.leaveType}</div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-mono text-sm">{formatDate(request.startDate)}</div>
                          <div className="font-mono text-sm text-foreground/70">to {formatDate(request.endDate)}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <CalendarDays className="w-4 h-4 text-foreground/50" />
                          <span className="font-medium">{request.totalDays} days</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-xs truncate" title={request.reason}>
                          {request.reason}
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(request.status)}</TableCell>
                      <TableCell>
                        <div className="text-sm">{formatDate(request.submittedDate)}</div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">{request.manager}</div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center gap-2 justify-end">
                          {request.status === "Pending" && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                toast({
                                  title: "Request Cancelled",
                                  description: "Your leave request has been cancelled",
                                });
                              }}
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          )}
                          {request.status === "Rejected" && request.rejectionReason && (
                            <div className="text-xs text-red-600 max-w-xs" title={request.rejectionReason}>
                              {request.rejectionReason}
                            </div>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Leave Balance Tab */}
        <TabsContent value="balance" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="frosted-glass">
              <CardHeader>
                <CardTitle className="text-lg">Annual Leave</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-foreground mb-2">{leaveBalance.annualLeave}</div>
                <p className="text-sm text-foreground/70">days remaining</p>
              </CardContent>
            </Card>

            <Card className="frosted-glass">
              <CardHeader>
                <CardTitle className="text-lg">Sick Leave</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-foreground mb-2">{leaveBalance.sickLeave}</div>
                <p className="text-sm text-foreground/70">days remaining</p>
              </CardContent>
            </Card>

            <Card className="frosted-glass">
              <CardHeader>
                <CardTitle className="text-lg">Personal Leave</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-foreground mb-2">{leaveBalance.personalLeave}</div>
                <p className="text-sm text-foreground/70">days remaining</p>
              </CardContent>
            </Card>

            <Card className="frosted-glass">
              <CardHeader>
                <CardTitle className="text-lg">Emergency Leave</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-foreground mb-2">{leaveBalance.emergencyLeave}</div>
                <p className="text-sm text-foreground/70">days remaining</p>
              </CardContent>
            </Card>
          </div>

          <Card className="frosted-glass">
            <CardHeader>
              <CardTitle>Leave Summary</CardTitle>
              <CardDescription>Overview of your leave balance and usage</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                  <span className="text-sm font-medium text-foreground/80">Total Leave Days</span>
                  <span className="text-xl font-bold">{leaveBalance.totalRemaining + leaveBalance.totalUsed}</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                  <span className="text-sm font-medium text-foreground/80">Used</span>
                  <span className="text-xl font-bold text-red-600">{leaveBalance.totalUsed}</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                  <span className="text-sm font-medium text-foreground/80">Remaining</span>
                  <span className="text-xl font-bold text-green-600">{leaveBalance.totalRemaining}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* New Request Modal */}
      <Dialog open={showNewRequestModal} onOpenChange={setShowNewRequestModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>New Leave Request</DialogTitle>
            <DialogDescription>
              Submit a new leave request for approval
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="leaveType">Leave Type *</Label>
              <select
                id="leaveType"
                className="w-full px-3 py-2 border border-input rounded-md bg-background"
                value={newRequest.leaveType}
                onChange={(e) => setNewRequest({ ...newRequest, leaveType: e.target.value })}
                disabled={leaveTypesLoading}
              >
                <option value="">Select leave type</option>
                {leaveTypes.map((leaveType) => (
                  <option key={leaveType.id} value={leaveType.name}>
                    {leaveType.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startDate">Start Date *</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={newRequest.startDate}
                  onChange={(e) => setNewRequest({ ...newRequest, startDate: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endDate">End Date *</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={newRequest.endDate}
                  onChange={(e) => setNewRequest({ ...newRequest, endDate: e.target.value })}
                  min={newRequest.startDate}
                />
              </div>
            </div>

            {newRequest.startDate && newRequest.endDate && (
              <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <div className="text-sm font-medium text-blue-900 dark:text-blue-100">
                  Total Days: {calculateDays()} day{calculateDays() !== 1 ? 's' : ''}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="reason">Reason *</Label>
              <Textarea
                id="reason"
                placeholder="Please provide a reason for your leave request..."
                value={newRequest.reason}
                onChange={(e) => setNewRequest({ ...newRequest, reason: e.target.value })}
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowNewRequestModal(false)}>
              Cancel
            </Button>
            <Button 
              className={themeClasses.primaryButton}
              onClick={handleSubmitNewRequest}
            >
              <Send className="w-4 h-4 mr-2" />
              Submit Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

