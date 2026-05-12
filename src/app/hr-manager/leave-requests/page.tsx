"use client";

import React, { useEffect, useMemo, useState } from 'react';
import { motion } from "framer-motion";
import {
  Calendar,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Search,
  Download,
  Eye,
  Edit,
  MoreHorizontal,
  CalendarDays,
  FileText,
  Clock3,
  CheckCircle2,
  X,
  Loader2,
  ChevronLeft,
  ChevronRight,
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useTheme } from '@/hooks/useTheme';
import { useHrLeaves } from '@/hooks/useHrLeaves';
import type { HrLeaveRequestRow } from '@/types/leave.types';
import { useToast } from '@/components/ui/use-toast';
import { apiClient } from '@/lib/api';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchLeaveTypes, fetchLeaveBalances, updateLeaveBalance as updateLeaveBalanceThunk, fetchLeaveReport } from '@/store/slices/leaveSlice';
import { fetchDepartments } from '@/store/slices/organizationSlice';

export default function HRManagerLeaveRequests() {
  const { theme, themeClasses, cssVariables } = useTheme();
  const { toast } = useToast();
  const dispatch = useAppDispatch();
  const leaveTypes = useAppSelector((state) => state.leave.leaveTypes) ?? [];
  const leaveTypesLoading = useAppSelector((state) => state.leave.isLoading);
  const apiDepartments = useAppSelector((state) => state.organization.departments) ?? [];
  const departmentsLoading = useAppSelector((state) => state.organization.isLoading);
  const leaveBalances = useAppSelector((state) => state.leave.leaveBalances) ?? [];
  const leaveBalancesLoading = useAppSelector((state) => state.leave.leaveBalancesLoading);
  const leaveReport = useAppSelector((state) => state.leave.leaveReport);
  const leaveReportLoading = useAppSelector((state) => state.leave.leaveReportLoading);

  // View Details modal state
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [detailsRequest, setDetailsRequest] = useState<HrLeaveRequestRow | null>(null);

  const handleViewDetails = (request: HrLeaveRequestRow) => {
    setDetailsRequest(request);
    setShowDetailsModal(true);
  };

  // Adjust Balance modal state
  const [showAdjustBalanceModal, setShowAdjustBalanceModal] = useState(false);
  const [adjustBalanceForm, setAdjustBalanceForm] = useState({
    employee_id: '',
    leave_type_id: '',
    year: new Date().getFullYear(),
    balance: 0,
  });
  const [adjustBalanceSaving, setAdjustBalanceSaving] = useState(false);

  // Report filter state
  const [reportYear, setReportYear] = useState(new Date().getFullYear());
  const [reportMonth, setReportMonth] = useState<number | undefined>(undefined);
  const [reportDeptId, setReportDeptId] = useState<string>('');

  React.useEffect(() => {
    dispatch(fetchLeaveTypes());
    dispatch(fetchDepartments({ page: 1, limit: 100 }));
    dispatch(fetchLeaveBalances());
    dispatch(fetchLeaveReport());
  }, [dispatch]);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [selectedType, setSelectedType] = useState("All");
  const [page, setPage] = useState(1);
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [showRejectionModal, setShowRejectionModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<HrLeaveRequestRow | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const leaveQuery = useMemo(() => {
    const q: {
      department_id?: number;
      leave_type_id?: number;
      status?: "pending" | "approved" | "rejected";
      page: number;
      limit: number;
    } = { page, limit: 100 };

    if (selectedDepartment && selectedDepartment !== "All") {
      const id = Number(selectedDepartment);
      if (!Number.isNaN(id)) q.department_id = id;
    }
    if (selectedStatus && selectedStatus !== "All") {
      const map: Record<string, "pending" | "approved" | "rejected"> = {
        Pending: "pending",
        Approved: "approved",
        Rejected: "rejected",
      };
      const s = map[selectedStatus];
      if (s) q.status = s;
    }
    if (selectedType && selectedType !== "All") {
      const lt = leaveTypes.find((t) => t.name === selectedType);
      if (lt) q.leave_type_id = lt.id;
    }
    return q;
  }, [
    page,
    selectedDepartment,
    selectedStatus,
    selectedType,
    leaveTypes,
  ]);

  const { rows: leaveRequests, pagination, isLoading, error, refetch } =
    useHrLeaves(leaveQuery);

  const statuses = ["All", "Pending", "Approved", "Rejected"];
  const leaveTypeOptions = ["All", ...leaveTypes.map((lt) => lt.name)];

  useEffect(() => {
    setPage(1);
  }, [selectedDepartment, selectedStatus, selectedType]);

  const filteredRequests = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return leaveRequests;
    return leaveRequests.filter((request) => {
      const matchesSearch =
        request.name.toLowerCase().includes(q) ||
        request.contact.toLowerCase().includes(q) ||
        request.employeeId.toLowerCase().includes(q) ||
        request.leaveType.toLowerCase().includes(q);
      return matchesSearch;
    });
  }, [leaveRequests, searchTerm]);

  const totalRequests = pagination?.total ?? leaveRequests.length;
  const pendingRequests = leaveRequests.filter(
    (r) => r.statusRaw === "pending"
  ).length;
  const approvedRequests = leaveRequests.filter(
    (r) => r.statusRaw === "approved"
  ).length;
  const rejectedRequests = leaveRequests.filter(
    (r) => r.statusRaw === "rejected"
  ).length;
  const showPageScopedStats = Boolean(
    pagination && (pagination.hasNext || pagination.hasPrev)
  );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Pending":
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-yellow-800 shadow-none hover:bg-transparent"><Clock3 className="w-3 h-3 mr-1" />Pending</Badge>;
      case "Approved":
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-green-800 shadow-none hover:bg-transparent"><CheckCircle2 className="w-3 h-3 mr-1" />Approved</Badge>;
      case "Rejected":
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-red-800 shadow-none hover:bg-transparent"><X className="w-3 h-3 mr-1" />Rejected</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const handleApprove = (request: HrLeaveRequestRow) => {
    setSelectedRequest(request);
    setShowApprovalModal(true);
  };

  const handleReject = (request: HrLeaveRequestRow) => {
    setSelectedRequest(request);
    setShowRejectionModal(true);
  };

  const handleAdjustBalance = async () => {
    if (!adjustBalanceForm.employee_id || !adjustBalanceForm.leave_type_id) {
      toast({ title: 'Error', description: 'Employee and leave type are required.', variant: 'destructive' });
      return;
    }
    setAdjustBalanceSaving(true);
    try {
      const result = await dispatch(updateLeaveBalanceThunk({
        employee_id: Number(adjustBalanceForm.employee_id),
        leave_type_id: Number(adjustBalanceForm.leave_type_id),
        year: adjustBalanceForm.year,
        balance: adjustBalanceForm.balance,
      }));
      if (updateLeaveBalanceThunk.rejected.match(result)) {
        throw new Error(result.payload as string);
      }
      toast({ title: 'Balance Updated', description: 'Employee leave balance has been adjusted.' });
      setShowAdjustBalanceModal(false);
      dispatch(fetchLeaveBalances());
    } catch (error) {
      toast({ title: 'Error', description: error instanceof Error ? error.message : 'Failed to update balance', variant: 'destructive' });
    } finally {
      setAdjustBalanceSaving(false);
    }
  };

  const handleFetchReport = () => {
    dispatch(fetchLeaveReport({
      year: reportYear,
      month: reportMonth,
      department_id: reportDeptId ? Number(reportDeptId) : undefined,
    }));
  };

  const submitApprove = async () => {
    if (!selectedRequest) return;
    try {
      setActionLoading(true);
      await apiClient.approveLeave(selectedRequest.id, { status: "approved" });
      toast({ title: "Leave updated", description: "The request was approved." });
      setShowApprovalModal(false);
      setSelectedRequest(null);
      await refetch();
    } catch (e) {
      toast({
        variant: "destructive",
        title: "Approval failed",
        description: e instanceof Error ? e.message : "Could not approve leave.",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const submitReject = async () => {
    if (!selectedRequest) return;
    try {
      setActionLoading(true);
      await apiClient.approveLeave(selectedRequest.id, {
        status: "rejected",
        comments: rejectionReason.trim() || undefined,
      });
      toast({ title: "Leave updated", description: "The request was rejected." });
      setShowRejectionModal(false);
      setRejectionReason("");
      setSelectedRequest(null);
      await refetch();
    } catch (e) {
      toast({
        variant: "destructive",
        title: "Rejection failed",
        description: e instanceof Error ? e.message : "Could not reject leave.",
      });
    } finally {
      setActionLoading(false);
    }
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
          <Button variant="outline" className={themeClasses.secondaryButton} disabled title="Coming soon">
            <Download className="w-4 h-4 mr-2" />
            Export Report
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
                  <p className="text-2xl font-bold text-foreground">{rejectedRequests}</p>
                  <p className="text-sm text-foreground/70">Rejected</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      {showPageScopedStats ? (
        <p className="text-xs text-muted-foreground">
          Pending, approved, and rejected counts reflect the current page of
          results. Total counts all matching records.
        </p>
      ) : null}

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
                    disabled={departmentsLoading}
                  >
                    <option value="All">All departments</option>
                    {apiDepartments.map((dept) => (
                      <option key={dept.id} value={String(dept.id)}>
                        {dept.name}
                      </option>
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
                    disabled={leaveTypesLoading}
                  >
                    {leaveTypeOptions.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
                <p className="text-sm text-muted-foreground">
                  {isLoading ? (
                    <span className="inline-flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Loading…
                    </span>
                  ) : (
                    <>
                      Showing {filteredRequests.length} row
                      {filteredRequests.length === 1 ? "" : "s"} (search) ·{" "}
                      {totalRequests} total matching
                      {pagination
                        ? ` · page ${pagination.page} of ${pagination.pages || 1}`
                        : ""}
                    </>
                  )}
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
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Manager</TableHead>
                    <TableHead className={`text-right ${themeClasses.primaryText} font-semibold rounded-tr-lg`}>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading && leaveRequests.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="h-24 text-center">
                        <Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" />
                      </TableCell>
                    </TableRow>
                  ) : null}
                  {!isLoading && filteredRequests.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={7}
                        className="h-24 text-center text-muted-foreground"
                      >
                        No leave requests found.
                      </TableCell>
                    </TableRow>
                  ) : null}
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
                      <TableCell>
                        <div className="text-sm">{request.manager}</div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center gap-2 justify-end">
                          {request.statusRaw === "pending" && (
                            <>
                              <Button
                                size="sm"
                                onClick={() => handleApprove(request)}
                                className="bg-primary hover:bg-primary/90 text-primary-foreground"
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
                              <DropdownMenuItem onClick={() => handleViewDetails(request)}>
                                <Eye className="w-4 h-4 mr-2" />
                                View Details
                              </DropdownMenuItem>
                              <DropdownMenuItem disabled className="opacity-50 cursor-not-allowed">
                                <Edit className="w-4 h-4 mr-2" />
                                Edit Request (not available)
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {pagination && pagination.pages > 1 ? (
                <div className="flex items-center justify-end gap-2 p-4 border-t">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={!pagination.hasPrev || isLoading}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  <span className="text-sm text-muted-foreground px-2">
                    Page {pagination.page} / {pagination.pages}
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={!pagination.hasNext || isLoading}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              ) : null}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Calendar Tab */}
        <TabsContent value="calendar" className="space-y-6">
          <Card className="frosted-glass">
            <CardHeader>
              <CardTitle>Leave Calendar</CardTitle>
              <CardDescription>
                Leave requests for the current period — calendar view coming soon
              </CardDescription>
            </CardHeader>
            <CardContent>
              {leaveRequests.length === 0 ? (
                <div className="text-center py-12 text-foreground/50">
                  <Calendar className="w-12 h-12 mx-auto mb-4" />
                  <p className="font-medium">No leave requests found</p>
                  <p className="text-sm">Adjust filters on the Leave Requests tab to load data</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {leaveRequests.map((req) => (
                    <div
                      key={req.id}
                      className="flex items-center justify-between p-3 bg-muted/20 rounded-lg border"
                    >
                      <div>
                        <p className="font-medium text-sm">{req.name}</p>
                        <p className="text-xs text-muted-foreground">{req.leaveType} · {req.department}</p>
                      </div>
                      <div className="text-right text-xs text-muted-foreground">
                        <p>{req.startDate} — {req.endDate}</p>
                        <p>{req.totalDays} days · {req.status}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Reports Tab */}
        <TabsContent value="reports" className="space-y-6">
          {/* Leave Report Section */}
          <Card className="frosted-glass">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Leave Report</CardTitle>
                  <CardDescription>Filter and view leave data by year, month, or department</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-3 items-end">
                <div className="space-y-1">
                  <Label>Year</Label>
                  <Input
                    type="number"
                    className="w-28"
                    value={reportYear}
                    onChange={(e) => setReportYear(Number(e.target.value))}
                  />
                </div>
                <div className="space-y-1">
                  <Label>Month (optional)</Label>
                  <Select
                    value={reportMonth ? String(reportMonth) : 'all'}
                    onValueChange={(v) => setReportMonth(v === 'all' ? undefined : Number(v))}
                  >
                    <SelectTrigger className="w-36">
                      <SelectValue placeholder="All months" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Months</SelectItem>
                      {['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map((m, i) => (
                        <SelectItem key={i+1} value={String(i+1)}>{m}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label>Department (optional)</Label>
                  <Select
                    value={reportDeptId || 'all'}
                    onValueChange={(v) => setReportDeptId(v === 'all' ? '' : v)}
                  >
                    <SelectTrigger className="w-44">
                      <SelectValue placeholder="All departments" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Departments</SelectItem>
                      {apiDepartments.map((dept) => (
                        <SelectItem key={dept.id} value={String(dept.id)}>{dept.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button onClick={handleFetchReport} disabled={leaveReportLoading}>
                  {leaveReportLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Download className="w-4 h-4 mr-2" />}
                  Generate Report
                </Button>
              </div>

              {leaveReport?.summary && (
                <div className="flex flex-wrap gap-4 mt-4 p-4 bg-muted/20 rounded-lg border text-sm">
                  {leaveReport.summary.total_requests != null && (
                    <span><span className="font-medium">Total Requests:</span> {leaveReport.summary.total_requests}</span>
                  )}
                  {leaveReport.summary.approved != null && (
                    <span><span className="font-medium">Approved:</span> {leaveReport.summary.approved}</span>
                  )}
                  {leaveReport.summary.pending != null && (
                    <span><span className="font-medium">Pending:</span> {leaveReport.summary.pending}</span>
                  )}
                  {leaveReport.summary.rejected != null && (
                    <span><span className="font-medium">Rejected:</span> {leaveReport.summary.rejected}</span>
                  )}
                  {leaveReport.summary.total_days != null && (
                    <span><span className="font-medium">Total Days:</span> {leaveReport.summary.total_days}</span>
                  )}
                  {leaveReport.period && (
                    <span className="ml-auto text-muted-foreground">
                      Period: {leaveReport.period.start || leaveReport.period.year || ''}{leaveReport.period.end ? ` – ${leaveReport.period.end}` : ''}
                    </span>
                  )}
                </div>
              )}
              {leaveReport && (
                <div className="rounded-md border mt-4">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Employee</TableHead>
                        <TableHead>Leave Type</TableHead>
                        <TableHead>Days Taken</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {leaveReport?.leaves && Array.isArray(leaveReport.leaves) && leaveReport.leaves.length > 0 ? (
                        leaveReport.leaves.map((row: any, idx: number) => (
                          <TableRow key={idx}>
                            <TableCell>{row.employee_name || row.employee_id || '-'}</TableCell>
                            <TableCell>{row.leave_type || '-'}</TableCell>
                            <TableCell>{row.days_taken ?? row.total_days ?? '-'}</TableCell>
                            <TableCell>
                              <Badge variant="outline" className="border-transparent bg-transparent font-bold text-gray-700 shadow-none hover:bg-transparent">{row.status || '-'}</Badge>
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={4} className="text-center py-4 text-muted-foreground">
                            {leaveReport ? 'No leave records for the selected filters.' : 'No report data. Click Generate Report to load.'}
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Employee Leave Balances Section */}
          <Card className="frosted-glass">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Employee Leave Balances</CardTitle>
                  <CardDescription>View and adjust individual employee leave balances</CardDescription>
                </div>
                <Button onClick={() => setShowAdjustBalanceModal(true)}>
                  <Edit className="w-4 h-4 mr-2" />
                  Adjust Balance
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Employee</TableHead>
                      <TableHead>Leave Type</TableHead>
                      <TableHead>Year</TableHead>
                      <TableHead>Balance (days)</TableHead>
                      <TableHead>Used (days)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {leaveBalancesLoading ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8">
                          <div className="flex items-center justify-center gap-2">
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Loading balances...
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : leaveBalances.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                          No leave balance records found.
                        </TableCell>
                      </TableRow>
                    ) : (
                      leaveBalances.map((bal: any, idx: number) => (
                        <TableRow key={idx}>
                          <TableCell>{bal.employee_name || bal.employee_id || '-'}</TableCell>
                          <TableCell>{bal.leave_type_name || bal.leave_type_id || '-'}</TableCell>
                          <TableCell>{bal.year || '-'}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{bal.balance ?? '-'} days</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary">{bal.used_days ?? bal.days_used ?? '-'} days</Badge>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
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

      {/* Adjust Balance Modal */}
      <Dialog open={showAdjustBalanceModal} onOpenChange={(v) => !v && setShowAdjustBalanceModal(false)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit className="w-5 h-5 text-primary" />
              Adjust Leave Balance
            </DialogTitle>
            <DialogDescription>Manually update an employee's leave balance for a specific year</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Employee ID <span className="text-red-500">*</span></Label>
              <Input
                type="number"
                placeholder="Enter employee ID"
                value={adjustBalanceForm.employee_id}
                onChange={(e) => setAdjustBalanceForm({ ...adjustBalanceForm, employee_id: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Leave Type <span className="text-red-500">*</span></Label>
              <Select
                value={adjustBalanceForm.leave_type_id}
                onValueChange={(v) => setAdjustBalanceForm({ ...adjustBalanceForm, leave_type_id: v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select leave type" />
                </SelectTrigger>
                <SelectContent>
                  {leaveTypes.map((lt) => (
                    <SelectItem key={lt.id} value={String(lt.id)}>{lt.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Year <span className="text-red-500">*</span></Label>
              <Input
                type="number"
                value={adjustBalanceForm.year}
                onChange={(e) => setAdjustBalanceForm({ ...adjustBalanceForm, year: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label>New Balance (days) <span className="text-red-500">*</span></Label>
              <Input
                type="number"
                step="0.5"
                value={adjustBalanceForm.balance}
                onChange={(e) => setAdjustBalanceForm({ ...adjustBalanceForm, balance: Number(e.target.value) })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAdjustBalanceModal(false)}>Cancel</Button>
            <Button onClick={handleAdjustBalance} disabled={adjustBalanceSaving}>
              {adjustBalanceSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              Save Balance
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Details Modal */}
      <Dialog open={showDetailsModal} onOpenChange={(v) => { if (!v) { setShowDetailsModal(false); setDetailsRequest(null); } }}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="w-5 h-5 text-primary" />
              Leave Request Details
            </DialogTitle>
            <DialogDescription>Full details for this leave request</DialogDescription>
          </DialogHeader>
          {detailsRequest && (
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Employee</p>
                  <p className="font-medium mt-0.5">{detailsRequest.name}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Employee ID</p>
                  <p className="font-medium mt-0.5">{detailsRequest.employeeId || '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Department</p>
                  <p className="font-medium mt-0.5">{detailsRequest.department || '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Manager</p>
                  <p className="font-medium mt-0.5">{detailsRequest.manager || '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Leave Type</p>
                  <p className="font-medium mt-0.5">{detailsRequest.leaveType}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Status</p>
                  <div className="mt-0.5">{getStatusBadge(detailsRequest.status)}</div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Start Date</p>
                  <p className="font-medium mt-0.5">{detailsRequest.startDate}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">End Date</p>
                  <p className="font-medium mt-0.5">{detailsRequest.endDate}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Duration</p>
                  <p className="font-medium mt-0.5">{detailsRequest.totalDays} day{detailsRequest.totalDays !== 1 ? 's' : ''}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Contact</p>
                  <p className="font-medium mt-0.5">{detailsRequest.contact || '—'}</p>
                </div>
              </div>
              {detailsRequest.reason && (
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Reason</p>
                  <p className="mt-0.5 p-3 bg-muted/20 rounded-md border">{detailsRequest.reason}</p>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowDetailsModal(false); setDetailsRequest(null); }}>Close</Button>
            {detailsRequest?.statusRaw === 'pending' && (
              <>
                <Button variant="destructive" onClick={() => { setShowDetailsModal(false); if (detailsRequest) handleReject(detailsRequest); }}>
                  <XCircle className="w-4 h-4 mr-2" />Reject
                </Button>
                <Button className="bg-primary hover:bg-primary/90 text-primary-foreground" onClick={() => { setShowDetailsModal(false); if (detailsRequest) handleApprove(detailsRequest); }}>
                  <CheckCircle className="w-4 h-4 mr-2" />Approve
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Approval Modal */}
      {showApprovalModal && selectedRequest && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md mx-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-primary">
                <CheckCircle className="w-5 h-5" />
                Approve Leave Request
              </CardTitle>
              <CardDescription>
                Approve leave request for {selectedRequest.name}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-primary/5 rounded-lg">
                <div className="font-medium">{selectedRequest.leaveType}</div>
                <div className="text-sm text-primary">
                  {selectedRequest.startDate} to {selectedRequest.endDate} ({selectedRequest.totalDays} days)
                </div>
                <div className="text-sm text-primary/80 mt-1">{selectedRequest.reason}</div>
              </div>
              <div className="flex justify-end gap-3">
                <Button
                  variant="outline"
                  disabled={actionLoading}
                  onClick={() => {
                    setShowApprovalModal(false);
                    setSelectedRequest(null);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  className="bg-primary hover:bg-primary/90"
                  disabled={actionLoading}
                  onClick={() => void submitApprove()}
                >
                  {actionLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Approve Request"
                  )}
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
                <Button
                  variant="outline"
                  disabled={actionLoading}
                  onClick={() => {
                    setShowRejectionModal(false);
                    setRejectionReason("");
                    setSelectedRequest(null);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  disabled={actionLoading}
                  onClick={() => void submitReject()}
                >
                  {actionLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Reject Request"
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
