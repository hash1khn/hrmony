"use client";

import React, { useState } from 'react';
import { CheckCircle, XCircle, Clock, Users, DollarSign, Calendar, Eye, Check, X, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export default function OversightApprovals() {
  const [selectedTab, setSelectedTab] = useState('payroll');

  const payrollApprovals = [
    {
      id: 1,
      period: 'January 2024',
      totalEmployees: 534,
      totalAmount: 2850000,
      status: 'Pending',
      submittedBy: 'Sarah Johnson',
      submittedDate: '2024-01-25',
      dueDate: '2024-01-30'
    },
    {
      id: 2,
      period: 'December 2023',
      totalEmployees: 530,
      totalAmount: 2820000,
      status: 'Approved',
      submittedBy: 'Michael Chen',
      submittedDate: '2023-12-25',
      dueDate: '2023-12-30'
    },
    {
      id: 3,
      period: 'November 2023',
      totalEmployees: 528,
      totalAmount: 2790000,
      status: 'Approved',
      submittedBy: 'Lisa Rodriguez',
      submittedDate: '2023-11-25',
      dueDate: '2023-11-30'
    }
  ];

  const leaveEscalations = [
    {
      id: 1,
      employee: 'John Doe',
      department: 'Engineering',
      leaveType: 'Annual Leave',
      startDate: '2024-02-01',
      endDate: '2024-02-15',
      days: 15,
      reason: 'Family vacation',
      status: 'Escalated',
      escalatedBy: 'Sarah Johnson',
      escalatedDate: '2024-01-20'
    },
    {
      id: 2,
      employee: 'Jane Smith',
      department: 'Design',
      leaveType: 'Sick Leave',
      startDate: '2024-01-28',
      endDate: '2024-02-05',
      days: 9,
      reason: 'Medical treatment',
      status: 'Pending',
      escalatedBy: 'Mike Davis',
      escalatedDate: '2024-01-25'
    }
  ];

  const recruitmentPipeline = [
    {
      id: 1,
      position: 'Senior Developer',
      department: 'Engineering',
      applicants: 24,
      interviews: 8,
      offers: 2,
      hired: 1,
      status: 'Active'
    },
    {
      id: 2,
      position: 'Marketing Manager',
      department: 'Marketing',
      applicants: 18,
      interviews: 5,
      offers: 1,
      hired: 0,
      status: 'Active'
    },
    {
      id: 3,
      position: 'HR Specialist',
      department: 'Human Resources',
      applicants: 12,
      interviews: 3,
      offers: 1,
      hired: 1,
      status: 'Completed'
    }
  ];

  const attendanceRecords = [
    {
      id: 1,
      employee: 'John Doe',
      department: 'Engineering',
      date: '2024-01-15',
      checkIn: '09:15',
      checkOut: '17:45',
      hours: 8.5,
      status: 'Present',
      issues: 'Late arrival'
    },
    {
      id: 2,
      employee: 'Jane Smith',
      department: 'Design',
      date: '2024-01-15',
      checkIn: '08:45',
      checkOut: '17:30',
      hours: 8.75,
      status: 'Present',
      issues: null
    },
    {
      id: 3,
      employee: 'Bob Wilson',
      department: 'Sales',
      date: '2024-01-15',
      checkIn: null,
      checkOut: null,
      hours: 0,
      status: 'Absent',
      issues: 'No check-in recorded'
    }
  ];

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: any; className: string }> = {
      'Pending': { variant: 'secondary', className: 'bg-yellow-500/20 text-yellow-700' },
      'Approved': { variant: 'default', className: 'bg-green-500/20 text-green-700' },
      'Rejected': { variant: 'destructive', className: 'bg-red-500/20 text-red-700' },
      'Escalated': { variant: 'destructive', className: 'bg-orange-500/20 text-orange-700' },
      'Active': { variant: 'default', className: 'bg-blue-500/20 text-blue-700' },
      'Completed': { variant: 'secondary', className: 'bg-gray-500/20 text-gray-700' },
      'Present': { variant: 'default', className: 'bg-green-500/20 text-green-700' },
      'Absent': { variant: 'destructive', className: 'bg-red-500/20 text-red-700' }
    };
    
    const config = variants[status] || { variant: 'secondary', className: 'bg-gray-500/20 text-gray-700' };
    return <Badge className={config.className}>{status}</Badge>;
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Oversight & Approvals</h1>
          <p className="text-foreground/70 mt-2">Monitor attendance, approve payroll, and oversee recruitment pipeline</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="frosted-glass">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {payrollApprovals.filter(p => p.status === 'Pending').length}
                </p>
                <p className="text-sm text-foreground/70">Pending Payroll</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="frosted-glass">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-orange-500/20 rounded-full flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {leaveEscalations.filter(l => l.status === 'Escalated').length}
                </p>
                <p className="text-sm text-foreground/70">Leave Escalations</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="frosted-glass">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {recruitmentPipeline.filter(r => r.status === 'Active').length}
                </p>
                <p className="text-sm text-foreground/70">Active Recruitments</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="frosted-glass">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {attendanceRecords.filter(a => a.status === 'Present').length}
                </p>
                <p className="text-sm text-foreground/70">Present Today</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="payroll">Payroll Approval</TabsTrigger>
          <TabsTrigger value="attendance">Attendance Records</TabsTrigger>
          <TabsTrigger value="leaves">Leave Escalations</TabsTrigger>
          <TabsTrigger value="recruitment">Recruitment Pipeline</TabsTrigger>
        </TabsList>

        {/* Payroll Approval Tab */}
        <TabsContent value="payroll" className="space-y-6">
          <Card className="frosted-glass">
            <CardHeader>
              <CardTitle>Payroll Approval</CardTitle>
              <CardDescription>Review and approve payroll cycles</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Period</TableHead>
                    <TableHead>Employees</TableHead>
                    <TableHead>Total Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Submitted By</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payrollApprovals.map((payroll) => (
                    <TableRow key={payroll.id}>
                      <TableCell className="font-medium">{payroll.period}</TableCell>
                      <TableCell>{payroll.totalEmployees}</TableCell>
                      <TableCell>${payroll.totalAmount.toLocaleString()}</TableCell>
                      <TableCell>{getStatusBadge(payroll.status)}</TableCell>
                      <TableCell>{payroll.submittedBy}</TableCell>
                      <TableCell>{payroll.dueDate}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="outline" size="sm">
                            <Eye className="w-4 h-4 mr-2" />
                            Review
                          </Button>
                          {payroll.status === 'Pending' && (
                            <>
                              <Button size="sm" className="bg-green-600 hover:bg-green-700">
                                <Check className="w-4 h-4 mr-2" />
                                Approve
                              </Button>
                              <Button variant="destructive" size="sm">
                                <X className="w-4 h-4 mr-2" />
                                Reject
                              </Button>
                            </>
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

        {/* Attendance Records Tab */}
        <TabsContent value="attendance" className="space-y-6">
          <Card className="frosted-glass">
            <CardHeader>
              <CardTitle>Attendance Records</CardTitle>
              <CardDescription>Monitor employee attendance and identify issues</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Check In</TableHead>
                    <TableHead>Check Out</TableHead>
                    <TableHead>Hours</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Issues</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {attendanceRecords.map((record) => (
                    <TableRow key={record.id}>
                      <TableCell className="font-medium">{record.employee}</TableCell>
                      <TableCell>{record.department}</TableCell>
                      <TableCell>{record.date}</TableCell>
                      <TableCell>{record.checkIn || 'N/A'}</TableCell>
                      <TableCell>{record.checkOut || 'N/A'}</TableCell>
                      <TableCell>{record.hours}h</TableCell>
                      <TableCell>{getStatusBadge(record.status)}</TableCell>
                      <TableCell>
                        {record.issues ? (
                          <Badge variant="destructive" className="bg-red-500/20 text-red-700">
                            {record.issues}
                          </Badge>
                        ) : (
                          <span className="text-green-600">None</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Leave Escalations Tab */}
        <TabsContent value="leaves" className="space-y-6">
          <Card className="frosted-glass">
            <CardHeader>
              <CardTitle>Leave Escalations</CardTitle>
              <CardDescription>Review escalated leave requests requiring admin approval</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Leave Type</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Escalated By</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {leaveEscalations.map((leave) => (
                    <TableRow key={leave.id}>
                      <TableCell className="font-medium">{leave.employee}</TableCell>
                      <TableCell>{leave.department}</TableCell>
                      <TableCell>{leave.leaveType}</TableCell>
                      <TableCell>
                        {leave.startDate} - {leave.endDate} ({leave.days} days)
                      </TableCell>
                      <TableCell>{leave.reason}</TableCell>
                      <TableCell>{getStatusBadge(leave.status)}</TableCell>
                      <TableCell>{leave.escalatedBy}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="outline" size="sm">
                            <Eye className="w-4 h-4 mr-2" />
                            Review
                          </Button>
                          {leave.status === 'Escalated' && (
                            <>
                              <Button size="sm" className="bg-green-600 hover:bg-green-700">
                                <Check className="w-4 h-4 mr-2" />
                                Approve
                              </Button>
                              <Button variant="destructive" size="sm">
                                <X className="w-4 h-4 mr-2" />
                                Reject
                              </Button>
                            </>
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

        {/* Recruitment Pipeline Tab */}
        <TabsContent value="recruitment" className="space-y-6">
          <Card className="frosted-glass">
            <CardHeader>
              <CardTitle>Recruitment Pipeline Overview</CardTitle>
              <CardDescription>Monitor active recruitment processes and hiring progress</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Position</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Applicants</TableHead>
                    <TableHead>Interviews</TableHead>
                    <TableHead>Offers</TableHead>
                    <TableHead>Hired</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recruitmentPipeline.map((position) => (
                    <TableRow key={position.id}>
                      <TableCell className="font-medium">{position.position}</TableCell>
                      <TableCell>{position.department}</TableCell>
                      <TableCell>{position.applicants}</TableCell>
                      <TableCell>{position.interviews}</TableCell>
                      <TableCell>{position.offers}</TableCell>
                      <TableCell>{position.hired}</TableCell>
                      <TableCell>{getStatusBadge(position.status)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="outline" size="sm">
                            <Eye className="w-4 h-4 mr-2" />
                            View Details
                          </Button>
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