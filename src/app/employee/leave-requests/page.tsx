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
  Trash2,
  Loader2,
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
import { fetchMyLeaves, submitLeaveRequest, cancelMyLeave, fetchMyLeaveBalances } from '@/store/slices/leaveSlice';
import { fetchMyEmployee } from '@/store/slices/employeesSlice';
import { TeamLeaveApprovalsPanel } from '@/components/leave/TeamLeaveApprovalsPanel';
import { mergeLeaveTypesWithBalanceRecords } from '@/lib/leaveBalanceApi';

export default function EmployeeLeaveRequests() {
  const { user } = useAuth();
  const { theme, themeClasses, cssVariables } = useTheme();
  const { toast } = useToast();
  const dispatch = useAppDispatch();
  const leaveTypes = useAppSelector((state) => state.leave.leaveTypes) ?? [];
  const leaveTypesLoading = useAppSelector((state) => state.leave.isLoading);
  const myLeaves = useAppSelector((state) => state.leave.myLeaves) ?? [];
  const myLeavesLoading = useAppSelector((state) => state.leave.myLeavesLoading);
  const myLeaveBalances = useAppSelector((state) => state.leave.myLeaveBalances) ?? [];
  const myLeaveBalancesLoading = useAppSelector((state) => state.leave.myLeaveBalancesLoading);
  
  const myEmployee = useAppSelector((state) => state.employees.myEmployee);
  const myEmployeeLoading = useAppSelector((state) => state.employees.myEmployeeLoading);

  const isManager = Boolean(
    myEmployee &&
      ((myEmployee as Record<string, unknown>).ismanager === true ||
        (myEmployee as Record<string, unknown>).is_manager === true),
  );

  const [mainTab, setMainTab] = useState("requests");

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const t = new URLSearchParams(window.location.search).get("tab");
    if (t === "team") setMainTab("team");
  }, []);

  React.useEffect(() => {
    if (mainTab === "team" && !isManager && !myEmployeeLoading) {
      setMainTab("requests");
    }
  }, [mainTab, isManager, myEmployeeLoading]);
  
  // State management
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [selectedType, setSelectedType] = useState("");
  const [showNewRequestModal, setShowNewRequestModal] = useState(false);
  const [newRequest, setNewRequest] = useState({
    leaveTypeId: "",
    startDate: "",
    endDate: "",
    reason: "",
  });

  React.useEffect(() => {
    const year = new Date().getFullYear();
    dispatch(fetchLeaveTypes());
    dispatch(fetchMyLeaves(undefined));
    dispatch(fetchMyLeaveBalances(year));
    dispatch(fetchMyEmployee());
  }, [dispatch]);

  // Use real API data
  const leaveRequests = myLeaves;

  const balanceYear = new Date().getFullYear();

  const mergedMyLeaveBalances = React.useMemo(
    () =>
      mergeLeaveTypesWithBalanceRecords(
        leaveTypes.map((lt) => ({
          id: lt.id,
          name: lt.name,
          annual_allowance: lt.annual_allowance,
        })),
        myLeaveBalances,
        balanceYear,
      ),
    [leaveTypes, myLeaveBalances, balanceYear],
  );

  // Leave balance derived from API + org leave types (policy defaults when no DB row)
  const leaveBalance = React.useMemo(() => {
    const totalUsed = mergedMyLeaveBalances.reduce((sum, b) => sum + b.used, 0);
    const totalAllowed = mergedMyLeaveBalances.reduce(
      (sum, b) => sum + b.total_allocated + b.carried_forward,
      0,
    );
    const totalRemaining = mergedMyLeaveBalances.reduce(
      (sum, b) => sum + Math.max(0, b.total_allocated + b.carried_forward - b.used),
      0,
    );
    return { totalUsed, totalRemaining, totalAllowed };
  }, [mergedMyLeaveBalances]);

  // Get leave types from API, with "All" option for filtering
  const leaveTypeOptions = ["All", ...leaveTypes.map(lt => lt.name)];
  const statuses = ["All", "pending", "approved", "rejected"];

  // Helper to normalise status capitalisation for display
  const normaliseStatus = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();

  // Filter leave requests
  const filteredRequests = leaveRequests.filter((request: any) => {
    const typeName = request.leave_types?.name ?? '';
    const matchesSearch =
      typeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (request.reason ?? '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      !selectedStatus || selectedStatus === 'All' ||
      (request.status ?? '').toLowerCase() === selectedStatus.toLowerCase();
    const matchesType =
      !selectedType || selectedType === 'All' || typeName === selectedType;
    return matchesSearch && matchesStatus && matchesType;
  });

  // Calculate statistics
  const totalRequests = leaveRequests.length;
  const pendingRequests = leaveRequests.filter((r: any) => r.status === 'pending').length;
  const approvedRequests = leaveRequests.filter((r: any) => r.status === 'approved').length;
  const rejectedRequests = leaveRequests.filter((r: any) => r.status === 'rejected').length;

  const getStatusBadge = (status: string) => {
    const s = status?.toLowerCase();
    switch (s) {
      case "pending":
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-yellow-800 shadow-none hover:bg-transparent"><Clock3 className="w-3 h-3 mr-1" />Pending</Badge>;
      case "approved":
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-green-800 shadow-none hover:bg-transparent"><CheckCircle2 className="w-3 h-3 mr-1" />Approved</Badge>;
      case "rejected":
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-red-800 shadow-none hover:bg-transparent"><X className="w-3 h-3 mr-1" />Rejected</Badge>;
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

  const handleSubmitNewRequest = async () => {
    if (!newRequest.leaveTypeId || !newRequest.startDate || !newRequest.endDate || !newRequest.reason) {
      toast({ title: "Validation Error", description: "Please fill in all required fields", variant: "destructive" });
      return;
    }
    const result = await dispatch(submitLeaveRequest({
      leave_type_id: Number(newRequest.leaveTypeId),
      start_date: newRequest.startDate,
      end_date: newRequest.endDate,
      reason: newRequest.reason,
    }));
    if (submitLeaveRequest.rejected.match(result)) {
      toast({ title: "Error", description: (result.payload as string) || "Failed to submit request", variant: "destructive" });
      return;
    }
    toast({ title: "Leave Request Submitted", description: "Your leave request has been submitted for approval" });
    setShowNewRequestModal(false);
    setNewRequest({ leaveTypeId: "", startDate: "", endDate: "", reason: "" });
    dispatch(fetchMyLeaves(undefined));
    dispatch(fetchMyLeaveBalances(new Date().getFullYear()));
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
    <div className="space-y-6 sm:space-y-8" style={cssVariables}>
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className={`text-2xl sm:text-3xl font-bold ${themeClasses.primaryText}`}>
            {isManager ? "Leave" : "My Leave Requests"}
          </h1>
          <p className="text-foreground/70 mt-2">
            {isManager
              ? "Manage your own leave and approve requests from your team."
              : "View and manage your leave requests"}
          </p>
        </div>
        <div className="flex w-full sm:w-auto flex-col sm:flex-row gap-3">
          <Button variant="outline" className={`w-full sm:w-auto ${themeClasses.secondaryButton}`}>
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </Button>
          <Button 
            className={`w-full sm:w-auto ${themeClasses.primaryButton}`}
            onClick={() => setShowNewRequestModal(true)}
          >
            <Plus className="w-4 h-4 mr-2" />
            New Request
          </Button>
        </div>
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
      <Tabs value={mainTab} onValueChange={setMainTab} className="space-y-6">
        <TabsList className={`grid w-full gap-2 ${isManager ? "grid-cols-3" : "grid-cols-2"}`}>
          <TabsTrigger value="requests">My Requests</TabsTrigger>
          {isManager ? (
            <TabsTrigger value="team">Team approvals</TabsTrigger>
          ) : null}
          <TabsTrigger value="balance">Leave Balance</TabsTrigger>
        </TabsList>

        {/* Leave Requests Tab */}
        <TabsContent value="requests" className="space-y-6">
          {/* Filters */}
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative w-full sm:flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-foreground/50" />
                    <Input
                      placeholder="Search leave requests..."
                      className="pl-10"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <select
                    className="w-full sm:w-auto px-3 py-2 border border-input rounded-md bg-background"
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    disabled={leaveTypesLoading}
                  >
                    {leaveTypeOptions.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                  <select
                    className="w-full sm:w-auto px-3 py-2 border border-input rounded-md bg-background"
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
              <div className="w-full overflow-x-auto">
                <Table className="min-w-[980px]">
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
                    {myLeavesLoading ? (
                      <TableRow><TableCell colSpan={8} className="text-center py-8 text-foreground/50">Loading...</TableCell></TableRow>
                    ) : filteredRequests.length === 0 ? (
                      <TableRow><TableCell colSpan={8} className="text-center py-8 text-foreground/50">No leave requests found</TableCell></TableRow>
                    ) : filteredRequests.map((request: any) => (
                      <TableRow key={request.id}>
                        <TableCell>
                          <div className="font-medium">{request.leave_types?.name ?? '-'}</div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-mono text-sm">{formatDate(request.start_date)}</div>
                            <div className="font-mono text-sm text-foreground/70">to {formatDate(request.end_date)}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <CalendarDays className="w-4 h-4 text-foreground/50" />
                            <span className="font-medium">{request.days_taken ?? '-'} days</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="max-w-xs truncate" title={request.reason}>
                            {request.reason ?? '-'}
                          </div>
                        </TableCell>
                        <TableCell>{getStatusBadge(request.status)}</TableCell>
                        <TableCell>
                          <div className="text-sm">{formatDate(request.created_at)}</div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            {request.users ? `${request.users.first_name ?? ''} ${request.users.last_name ?? ''}`.trim() || '-' : '-'}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center gap-2 justify-end">
                            {request.status === 'pending' && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={async () => {
                                  const result = await dispatch(cancelMyLeave(request.id));
                                  if (cancelMyLeave.rejected.match(result)) {
                                    toast({ title: 'Error', description: 'Failed to cancel leave', variant: 'destructive' });
                                  } else {
                                    toast({ title: 'Cancelled', description: 'Leave request cancelled' });
                                    dispatch(fetchMyLeaves(undefined));
                                    dispatch(fetchMyLeaveBalances(new Date().getFullYear()));
                                  }
                                }}
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            )}
                            {request.status === 'rejected' && request.comments && (
                              <div className="text-xs text-red-600 max-w-xs" title={request.comments}>
                                {request.comments}
                              </div>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {isManager ? (
          <TabsContent value="team" className="space-y-6">
            <TeamLeaveApprovalsPanel />
          </TabsContent>
        ) : null}

        {/* Leave Balance Tab */}
        <TabsContent value="balance" className="space-y-6">
          {myLeaveBalancesLoading ? (
            <div className="flex justify-center py-12 text-muted-foreground">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
                {mergedMyLeaveBalances.length === 0 ? (
                  <div className="sm:col-span-2 xl:col-span-4 text-center py-8 text-foreground/50">
                    No leave balance data available
                  </div>
                ) : (
                  mergedMyLeaveBalances.map((b) => (
                    <Card key={b.id} className="frosted-glass">
                      <CardHeader>
                        <CardTitle className="text-lg">{b.leave_types?.name ?? "Leave"}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-3xl font-bold text-foreground mb-2">
                          {Math.max(0, b.total_allocated + b.carried_forward - b.used)}
                        </div>
                        <p className="text-sm text-foreground/70">days remaining</p>
                        <p className="text-xs text-foreground/50 mt-1">
                          {b.used} used of {b.total_allocated + b.carried_forward} allocated
                          {b.carried_forward > 0 ? ` (${b.carried_forward} carried)` : ""}
                        </p>
                        {b.fromPolicy ? (
                          <p className="text-xs text-muted-foreground mt-2">
                            No balance record for {balanceYear} yet — showing default from your leave type. HR can
                            record your official balance.
                          </p>
                        ) : null}
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>

              <Card className="frosted-glass">
                <CardHeader>
                  <CardTitle>Leave Summary</CardTitle>
                  <CardDescription>Overview of your leave balance and usage</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                      <span className="text-sm font-medium text-foreground/80">Total Used</span>
                      <span className="text-xl font-bold text-red-600">{leaveBalance.totalUsed}</span>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                      <span className="text-sm font-medium text-foreground/80">Total Remaining</span>
                      <span className="text-xl font-bold text-green-600">{leaveBalance.totalRemaining}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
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
                value={newRequest.leaveTypeId}
                onChange={(e) => setNewRequest({ ...newRequest, leaveTypeId: e.target.value })}
                disabled={leaveTypesLoading}
              >
                <option value="">Select leave type</option>
                {leaveTypes.map((leaveType) => (
                  <option key={leaveType.id} value={leaveType.id}>
                    {leaveType.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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

