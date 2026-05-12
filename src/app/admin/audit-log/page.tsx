"use client";

import React, { useState } from 'react';
import { Download, Calendar, Search, Eye, AlertTriangle, CheckCircle, XCircle, Clock, User, Activity } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
// Tabs components removed as they're not used

export default function AuditLog() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedModule, setSelectedModule] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const auditLogs = [
    {
      id: 1,
      action: "HR Manager approved leave request",
      module: "Leave Management",
      user: "Sarah Johnson",
      userRole: "HR Manager",
      timestamp: "2024-01-15 14:30:25",
      status: "Success",
      ipAddress: "192.168.1.100",
      userAgent: "Chrome/120.0.0.0",
      details: "Approved 5-day annual leave for John Doe"
    },
    {
      id: 2,
      action: "Admin updated company policies",
      module: "Organization Setup",
      user: "Admin",
      userRole: "Admin",
      timestamp: "2024-01-15 13:15:10",
      status: "Success",
      ipAddress: "192.168.1.101",
      userAgent: "Chrome/120.0.0.0",
      details: "Updated working hours from 9-5 to 8-4"
    },
    {
      id: 3,
      action: "HR Manager created new employee record",
      module: "Employee Management",
      user: "Michael Chen",
      userRole: "HR Manager",
      timestamp: "2024-01-15 11:45:33",
      status: "Success",
      ipAddress: "192.168.1.102",
      userAgent: "Firefox/121.0.0.0",
      details: "Added new employee: Jane Smith, Engineering Department"
    },
    {
      id: 4,
      action: "Failed login attempt",
      module: "Authentication",
      user: "Unknown",
      userRole: "Unknown",
      timestamp: "2024-01-15 10:20:18",
      status: "Failed",
      ipAddress: "192.168.1.200",
      userAgent: "Chrome/120.0.0.0",
      details: "Invalid credentials provided"
    },
    {
      id: 5,
      action: "Payroll processed for January 2024",
      module: "Payroll",
      user: "Admin",
      userRole: "Admin",
      timestamp: "2024-01-15 09:00:00",
      status: "Success",
      ipAddress: "192.168.1.101",
      userAgent: "Chrome/120.0.0.0",
      details: "Processed payroll for 128 employees, total amount: $3.1M"
    },
    {
      id: 6,
      action: "Employee updated personal information",
      module: "Profile Management",
      user: "John Doe",
      userRole: "Employee",
      timestamp: "2024-01-15 08:30:15",
      status: "Success",
      ipAddress: "192.168.1.103",
      userAgent: "Safari/17.0.0.0",
      details: "Updated phone number and emergency contact"
    },
    {
      id: 7,
      action: "HR Manager rejected leave request",
      module: "Leave Management",
      user: "Lisa Rodriguez",
      userRole: "HR Manager",
      timestamp: "2024-01-14 16:45:22",
      status: "Success",
      ipAddress: "192.168.1.104",
      userAgent: "Chrome/120.0.0.0",
      details: "Rejected leave request due to insufficient notice"
    },
    {
      id: 8,
      action: "System backup completed",
      module: "System",
      user: "System",
      userRole: "System",
      timestamp: "2024-01-14 02:00:00",
      status: "Success",
      ipAddress: "192.168.1.1",
      userAgent: "System/1.0.0",
      details: "Automated daily backup completed successfully"
    }
  ];

  const modules = ['All', 'Leave Management', 'Employee Management', 'Payroll', 'Organization Setup', 'Authentication', 'Profile Management', 'System'];
  const statuses = ['All', 'Success', 'Failed', 'Warning'];
  // const userRoles = ['All', 'Admin', 'HR Manager', 'Employee', 'System']; // Removed as unused

  const filteredLogs = auditLogs.filter(log => {
    const matchesSearch = log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         log.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         log.details.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesModule = selectedModule === '' || selectedModule === 'All' || log.module === selectedModule;
    const matchesStatus = selectedStatus === '' || selectedStatus === 'All' || log.status === selectedStatus;
    
    return matchesSearch && matchesModule && matchesStatus;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Success':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'Failed':
        return <XCircle className="w-4 h-4 text-red-600" />;
      case 'Warning':
        return <AlertTriangle className="w-4 h-4 text-yellow-600" />;
      default:
        return <Clock className="w-4 h-4 text-gray-600" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, string> = {
      'Success': 'text-green-700',
      'Failed': 'text-red-700',
      'Warning': 'text-yellow-700'
    };
    
    return <Badge variant="outline" className={`border-transparent bg-transparent font-bold shadow-none hover:bg-transparent ${variants[status] || 'text-gray-700'}`}>{status}</Badge>;
  };

  const activityStats = {
    totalActions: auditLogs.length,
    successfulActions: auditLogs.filter(log => log.status === 'Success').length,
    failedActions: auditLogs.filter(log => log.status === 'Failed').length,
    uniqueUsers: new Set(auditLogs.map(log => log.user)).size
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Audit Log</h1>
          <p className="text-foreground/70 mt-2">Track all system activities and changes for security and compliance</p>
        </div>
        <Button>
          <Download className="w-4 h-4 mr-2" />
          Export Logs
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="frosted-glass">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
                <Activity className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{activityStats.totalActions}</p>
                <p className="text-sm text-foreground/70">Total Actions</p>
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
                <p className="text-2xl font-bold text-foreground">{activityStats.successfulActions}</p>
                <p className="text-sm text-foreground/70">Successful</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="frosted-glass">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-red-500/20 rounded-full flex items-center justify-center">
                <XCircle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{activityStats.failedActions}</p>
                <p className="text-sm text-foreground/70">Failed</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="frosted-glass">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center">
                <User className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{activityStats.uniqueUsers}</p>
                <p className="text-sm text-foreground/70">Active Users</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="frosted-glass">
        <CardHeader>
          <CardTitle>Filters</CardTitle>
          <CardDescription>Filter audit logs by various criteria</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="space-y-2">
              <Label htmlFor="search">Search</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-foreground/50" />
                <Input
                  id="search"
                  placeholder="Search actions, users..."
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="module">Module</Label>
              <select
                id="module"
                className="w-full px-3 py-2 border border-input rounded-md"
                value={selectedModule}
                onChange={(e) => setSelectedModule(e.target.value)}
              >
                {modules.map(module => (
                  <option key={module} value={module}>{module}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <select
                id="status"
                className="w-full px-3 py-2 border border-input rounded-md"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
              >
                {statuses.map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="dateFrom">Date From</Label>
              <Input
                id="dateFrom"
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dateTo">Date To</Label>
              <Input
                id="dateTo"
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Audit Log Table */}
      <Card className="frosted-glass">
        <CardHeader>
          <CardTitle>Audit Log Entries</CardTitle>
          <CardDescription>Detailed log of all system activities</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Action</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Module</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Timestamp</TableHead>
                <TableHead>IP Address</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLogs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{log.action}</div>
                      <div className="text-sm text-foreground/70">{log.details}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{log.user}</div>
                      <div className="text-sm text-foreground/70">{log.userRole}</div>
                    </div>
                  </TableCell>
                  <TableCell>{log.module}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(log.status)}
                      {getStatusBadge(log.status)}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4 text-foreground/50" />
                      {log.timestamp}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm font-mono">{log.ipAddress}</div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="outline" size="sm">
                      <Eye className="w-4 h-4 mr-2" />
                      View Details
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Activity Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="frosted-glass">
          <CardHeader>
            <CardTitle>Activity by Module</CardTitle>
            <CardDescription>Actions performed in each module</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {modules.slice(1).map((module, index) => {
                const count = auditLogs.filter(log => log.module === module).length;
                return (
                  <div key={index} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                    <span className="font-medium">{module}</span>
                    <div className="flex items-center gap-4">
                      <span className="text-sm text-foreground/70">{count} actions</span>
                      <div className="w-20 bg-muted/30 rounded-full h-2">
                        <div 
                          className="bg-primary h-2 rounded-full" 
                          style={{ width: `${(count / activityStats.totalActions) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card className="frosted-glass">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest system activities</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {auditLogs.slice(0, 5).map((log) => (
                <div key={log.id} className="flex items-center gap-3 p-3 bg-muted/20 rounded-lg">
                  <div className="flex-shrink-0">
                    {getStatusIcon(log.status)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm">{log.action}</div>
                    <div className="text-xs text-foreground/70">
                      {log.user} • {log.timestamp}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
