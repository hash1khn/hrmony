"use client";

import React, { useState } from 'react';
import { motion } from "framer-motion";
import CountUp from "react-countup";
import { BarChart3, TrendingUp, Download, Users, DollarSign, Calendar, AlertCircle, Building2, Clock, PieChart, TrendingDown, CalendarPlus, MoreHorizontal, FileText, Share2, Filter, RefreshCw } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/components/ui/use-toast';

export default function Reports() {
  const { toast } = useToast();
  const [selectedPeriod, setSelectedPeriod] = useState('monthly');
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [exportType, setExportType] = useState<string>('');
  const [isExporting, setIsExporting] = useState(false);

  // Sample data for reports
  const headcountData = {
    byDepartment: [
      { department: 'Engineering', count: 45, percentage: 35 },
      { department: 'Sales', count: 32, percentage: 25 },
      { department: 'Marketing', count: 28, percentage: 22 },
      { department: 'HR', count: 12, percentage: 9 },
      { department: 'Finance', count: 18, percentage: 14 }
    ],
    byGender: [
      { gender: 'Male', count: 78, percentage: 61 },
      { gender: 'Female', count: 50, percentage: 39 }
    ],
    byRole: [
      { role: 'Senior Level', count: 25, percentage: 20 },
      { role: 'Mid Level', count: 65, percentage: 51 },
      { role: 'Junior Level', count: 38, percentage: 30 }
    ]
  };

  // Department analytics data
  const departmentStats = {
    'Engineering': 45,
    'Sales': 32,
    'Marketing': 28,
    'HR': 12,
    'Finance': 18
  };

  const totalEmployees = Object.values(departmentStats).reduce((sum, count) => sum + count, 0);
  const activeEmployees = 120;
  const onLeave = 8;
  const newThisMonth = 12;
  const averageTenure = 3.2;
  const pendingApprovals = 5;

  // Hiring trends data
  const hiringTrends = Object.keys(departmentStats).map(dept => {
    const hired = Math.floor(Math.random() * 8) + 2;
    const left = Math.floor(Math.random() * 4) + 1;
    const growth = hired - left;
    return { dept, hired, left, growth };
  });

  const payrollData = {
    monthlyExpense: [
      { month: 'Jan', amount: 2850000 },
      { month: 'Feb', amount: 2900000 },
      { month: 'Mar', amount: 2950000 },
      { month: 'Apr', amount: 3000000 },
      { month: 'May', amount: 3050000 },
      { month: 'Jun', amount: 3100000 }
    ],
    annualSummary: {
      totalExpense: 36000000,
      averageSalary: 70000,
      highestPaid: 150000,
      lowestPaid: 35000
    }
  };

  const attendanceData = {
    absenteeismTrends: [
      { month: 'Jan', absentDays: 45 },
      { month: 'Feb', absentDays: 38 },
      { month: 'Mar', absentDays: 52 },
      { month: 'Apr', absentDays: 41 },
      { month: 'May', absentDays: 35 },
      { month: 'Jun', absentDays: 48 }
    ],
    leaveUsage: [
      { type: 'Annual Leave', used: 120, total: 200 },
      { type: 'Sick Leave', used: 45, total: 80 },
      { type: 'Personal Leave', used: 25, total: 50 },
      { type: 'Maternity Leave', used: 15, total: 90 }
    ],
    lateCheckIns: [
      { department: 'Engineering', count: 12 },
      { department: 'Sales', count: 8 },
      { department: 'Marketing', count: 5 },
      { department: 'HR', count: 2 },
      { department: 'Finance', count: 3 }
    ]
  };

  const ticketData = {
    totalTickets: 156,
    resolved: 128,
    pending: 28,
    averageResolutionTime: 2.5,
    byCategory: [
      { category: 'Technical Issues', count: 45, percentage: 29 },
      { category: 'HR Queries', count: 38, percentage: 24 },
      { category: 'Leave Requests', count: 32, percentage: 21 },
      { category: 'Payroll Issues', count: 25, percentage: 16 },
      { category: 'Other', count: 16, percentage: 10 }
    ]
  };

  const handleExport = (type: string) => {
    setExportType(type);
    setShowExportDialog(true);
  };

  const confirmExport = () => {
    setIsExporting(true);
    toast({
      title: "Export Started",
      description: `${exportType} report is being generated and will be downloaded shortly.`,
    });
    
    // Simulate export process
    setTimeout(() => {
      setIsExporting(false);
      setShowExportDialog(false);
      setExportType('');
      toast({
        title: "Export Complete",
        description: `${exportType} report has been successfully downloaded.`,
      });
    }, 2000);
  };

  const handleRefresh = () => {
    toast({
      title: "Data Refreshed",
      description: "All reports have been updated with the latest data.",
    });
  };

  return (
    <div className="space-y-8 p-6 bg-gradient-to-br from-background via-background to-muted/20 min-h-screen">
      {/* Modern Analytics Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-accent/5 to-primary/5 rounded-3xl blur-3xl"></div>
        <div className="relative bg-background/60 backdrop-blur-xl border border-white/20 rounded-3xl p-8 shadow-2xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gradient-to-br from-primary to-accent rounded-2xl flex items-center justify-center shadow-lg">
                <BarChart3 className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  Analytics Dashboard
                </h1>
                <p className="text-muted-foreground mt-2 text-lg">Comprehensive workforce insights and reports</p>
              </div>
            </div>
            <div className="flex gap-3">
              <select
                className="px-4 py-2 border border-input rounded-lg bg-background/50 backdrop-blur-sm"
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
              >
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="yearly">Yearly</option>
              </select>
              <Button 
                variant="outline" 
                onClick={handleRefresh}
                className="hover:bg-muted/50"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button className="bg-gradient-to-r from-primary to-accent hover:shadow-lg hover:shadow-primary/50 transition-all duration-300">
                    <Download className="w-4 h-4 mr-2" />
                    Export Reports
                    <MoreHorizontal className="w-4 h-4 ml-2" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Export Options</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => handleExport('All Reports')}>
                    <FileText className="mr-2 h-4 w-4" />
                    Export All Reports
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleExport('Workforce Analytics')}>
                    <Users className="mr-2 h-4 w-4" />
                    Workforce Analytics
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleExport('Payroll Summary')}>
                    <DollarSign className="mr-2 h-4 w-4" />
                    Payroll Summary
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleExport('Attendance Report')}>
                    <Calendar className="mr-2 h-4 w-4" />
                    Attendance Report
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => handleExport('Custom Report')}>
                    <Filter className="mr-2 h-4 w-4" />
                    Custom Report
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Enhanced Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
        >
          <Card className="h-full p-5 hover:shadow-xl hover:scale-[1.01] transition-all duration-300 rounded-2xl frosted-glass">
            <div className="flex items-start mb-4">
              <div className="mr-4 flex-shrink-0">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <Users className="w-8 h-8 text-white" />
                </div>
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-700 mb-2">Total Employees</h3>
                <div className="text-4xl font-bold text-gray-900 mb-2">
                  <CountUp end={totalEmployees} duration={1.5} separator="," />
                </div>
                <p className="text-base text-gray-600">All registered employees</p>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <Card className="h-full p-5 hover:shadow-xl hover:scale-[1.01] transition-all duration-300 rounded-2xl frosted-glass">
            <div className="flex items-start mb-4">
              <div className="mr-4 flex-shrink-0">
                <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <CalendarPlus className="w-8 h-8 text-white" />
                </div>
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-700 mb-2">New This Month</h3>
                <div className="text-4xl font-bold text-gray-900 mb-2">
                  <CountUp end={newThisMonth} duration={1.5} />
                </div>
                <p className="text-base text-gray-600">Recently hired</p>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <Card className="h-full p-5 hover:shadow-xl hover:scale-[1.01] transition-all duration-300 rounded-2xl frosted-glass">
            <div className="flex items-start mb-4">
              <div className="mr-4 flex-shrink-0">
                <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <Clock className="w-8 h-8 text-white" />
                </div>
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-700 mb-2">On Leave Today</h3>
                <div className="text-4xl font-bold text-gray-900 mb-2">
                  <CountUp end={onLeave} duration={1.5} />
                </div>
                <p className="text-base text-gray-600">Currently absent</p>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          <Card className="h-full p-5 hover:shadow-xl hover:scale-[1.01] transition-all duration-300 rounded-2xl frosted-glass">
            <div className="flex items-start mb-4">
              <div className="mr-4 flex-shrink-0">
                <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <TrendingUp className="w-8 h-8 text-white" />
                </div>
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-700 mb-2">Avg Tenure</h3>
                <div className="text-4xl font-bold text-gray-900 mb-2">
                  <CountUp end={averageTenure} duration={1.5} decimals={1} />
                </div>
                <p className="text-base text-gray-600">Years of experience</p>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>

      <Tabs defaultValue="workforce" className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
        >
          <TabsList className="grid w-full grid-cols-5 p-2 bg-muted/50 backdrop-blur-sm rounded-2xl border border-white/10 shadow-lg">
            <TabsTrigger 
              value="workforce"
              className="rounded-xl data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-accent data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-300"
            >
              <Users className="w-4 h-4 mr-2" />
              Workforce
            </TabsTrigger>
            <TabsTrigger 
              value="departments"
              className="rounded-xl data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-accent data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-300"
            >
              <Building2 className="w-4 h-4 mr-2" />
              Departments
            </TabsTrigger>
            <TabsTrigger 
              value="payroll"
              className="rounded-xl data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-accent data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-300"
            >
              <DollarSign className="w-4 h-4 mr-2" />
              Payroll
            </TabsTrigger>
            <TabsTrigger 
              value="attendance"
              className="rounded-xl data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-accent data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-300"
            >
              <Calendar className="w-4 h-4 mr-2" />
              Attendance
            </TabsTrigger>
            <TabsTrigger 
              value="tickets"
              className="rounded-xl data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-accent data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-300"
            >
              <AlertCircle className="w-4 h-4 mr-2" />
              Tickets
            </TabsTrigger>
          </TabsList>
        </motion.div>

        {/* Workforce Analytics */}
        <TabsContent value="workforce" className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.5 }}
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="h-full p-5 hover:shadow-xl hover:scale-[1.01] transition-all duration-300 rounded-2xl frosted-glass">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-xl">Gender Distribution</CardTitle>
                      <CardDescription>Workforce diversity metrics</CardDescription>
                    </div>
                    <div className="w-12 h-12 bg-gradient-to-br from-pink-500 to-pink-600 rounded-2xl flex items-center justify-center shadow-lg">
                      <Users className="w-6 h-6 text-white" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {headcountData.byGender.map((gender, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                        <span className="font-medium">{gender.gender}</span>
                        <div className="flex items-center gap-4">
                          <span className="text-sm text-foreground/70">{gender.count} employees</span>
                          <div className="w-20 bg-muted/30 rounded-full h-2">
                            <div 
                              className="bg-secondary h-2 rounded-full" 
                              style={{ width: `${gender.percentage}%` }}
                            ></div>
                          </div>
                          <span className="text-sm font-medium">{gender.percentage}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="h-full p-5 hover:shadow-xl hover:scale-[1.01] transition-all duration-300 rounded-2xl frosted-glass">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-xl">Role Distribution</CardTitle>
                      <CardDescription>Employee distribution by seniority level</CardDescription>
                    </div>
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg">
                      <BarChart3 className="w-6 h-6 text-white" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {headcountData.byRole.map((role, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                        <span className="font-medium">{role.role}</span>
                        <div className="flex items-center gap-4">
                          <span className="text-sm text-foreground/70">{role.count} employees</span>
                          <div className="w-20 bg-muted/30 rounded-full h-2">
                            <div 
                              className="bg-chart-1 h-2 rounded-full" 
                              style={{ width: `${role.percentage}%` }}
                            ></div>
                          </div>
                          <span className="text-sm font-medium">{role.percentage}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </motion.div>
        </TabsContent>

        {/* Department Analytics */}
        <TabsContent value="departments" className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.5 }}
          >
            <div className="flex flex-col lg:flex-row gap-6">
              {/* Department Distribution */}
              <Card className="flex-1 h-full p-5 hover:shadow-xl hover:scale-[1.01] transition-all duration-300 rounded-2xl frosted-glass">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-xl">Department Distribution</CardTitle>
                      <CardDescription>Employee count by department</CardDescription>
                    </div>
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                      <Building2 className="w-6 h-6 text-white" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-6">
                    {/* Donut Chart */}
                    <div className="relative w-32 h-32">
                      <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 100 100">
                        {Object.entries(departmentStats).map(([dept, count], index) => {
                          const percentage = (count / totalEmployees) * 100;
                          const colors = [
                            '#0f766e', '#14b8a6', '#84cc16', '#e5e7eb', '#6b7280', '#374151'
                          ];
                          const radius = 40;
                          const circumference = 2 * Math.PI * radius;
                          const strokeDasharray = circumference;
                          const strokeDashoffset = circumference - (percentage / 100) * circumference;
                          const rotation = index * 60;
                          
                          return (
                            <circle
                              key={dept}
                              cx="50"
                              cy="50"
                              r={radius}
                              fill="none"
                              stroke={colors[index % colors.length]}
                              strokeWidth="8"
                              strokeDasharray={strokeDasharray}
                              strokeDashoffset={strokeDashoffset}
                              transform={`rotate(${rotation} 50 50)`}
                              className="transition-all duration-300"
                            />
                          );
                        })}
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center">
                          <div className="text-2xl font-bold">{totalEmployees}</div>
                          <div className="text-xs text-muted-foreground">Total</div>
                        </div>
                      </div>
                    </div>

                    {/* Interactive Legend */}
                    <div className="flex-1 space-y-3">
                      {Object.entries(departmentStats).map(([dept, count], index) => {
                        const percentage = (count / totalEmployees) * 100;
                        const colors = ['#0f766e', '#14b8a6', '#84cc16', '#e5e7eb', '#6b7280', '#374151'];
                        
                        return (
                          <div key={dept} className="flex items-center justify-between p-2 bg-muted/20 rounded-lg hover:bg-muted/30 transition-colors">
                            <div className="flex items-center gap-2">
                              <div 
                                className="w-3 h-3 rounded-full" 
                                style={{ backgroundColor: colors[index % colors.length] }}
                              />
                              <span className="text-sm font-medium">{dept}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-muted-foreground">{count}</span>
                              <span className="text-sm font-bold text-primary">{percentage.toFixed(0)}%</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Department Performance */}
              <Card className="flex-1 h-full p-5 hover:shadow-xl hover:scale-[1.01] transition-all duration-300 rounded-2xl frosted-glass">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-xl">Department Performance</CardTitle>
                      <CardDescription>Key metrics and insights by department</CardDescription>
                    </div>
                    <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center shadow-lg">
                      <TrendingUp className="w-6 h-6 text-white" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl border border-blue-200">
                      <div className="flex items-center gap-2 mb-2">
                        <Users className="w-5 h-5 text-blue-600" />
                        <span className="font-semibold text-blue-900">Largest Department</span>
                      </div>
                      <div className="text-2xl font-bold text-blue-900">
                        {Object.entries(departmentStats).reduce((a, b) => (departmentStats as any)[a[0]] > (departmentStats as any)[b[0]] ? a : b)[0]}
                      </div>
                      <div className="text-sm text-blue-700">
                        {Math.max(...Object.values(departmentStats))} employees
                      </div>
                    </div>
                    
                    <Alert>
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        <strong>Insight:</strong> Engineering is your largest department with {Math.max(...Object.values(departmentStats))} employees. 
                        Consider resource allocation and growth planning for this department.
                      </AlertDescription>
                    </Alert>

                    <div className="p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-xl border border-green-200">
                      <div className="flex items-center gap-2 mb-2">
                        <Building2 className="w-5 h-5 text-green-600" />
                        <span className="font-semibold text-green-900">Department Count</span>
                      </div>
                      <div className="text-2xl font-bold text-green-900">
                        {Object.keys(departmentStats).length}
                      </div>
                      <div className="text-sm text-green-700">
                        Active departments
                      </div>
                    </div>

                    <div className="p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl border border-purple-200">
                      <div className="flex items-center gap-2 mb-2">
                        <TrendingUp className="w-5 h-5 text-purple-600" />
                        <span className="font-semibold text-purple-900">Avg per Dept</span>
                      </div>
                      <div className="text-2xl font-bold text-purple-900">
                        {Math.round(totalEmployees / Object.keys(departmentStats).length)}
                      </div>
                      <div className="text-sm text-purple-700">
                        Employees per department
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </motion.div>

          {/* Department Hiring Trends */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            <Card className="p-5 hover:shadow-xl hover:scale-[1.01] transition-all duration-300 rounded-2xl frosted-glass">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl">Department Hiring Trends</CardTitle>
                    <CardDescription>Hiring patterns and growth analysis by department</CardDescription>
                  </div>
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg">
                    <TrendingUp className="w-6 h-6 text-white" />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {hiringTrends.map(({ dept, hired, left, growth }, index) => (
                    <motion.div
                      key={dept}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1, duration: 0.3 }}
                      className="p-4 rounded-xl bg-gradient-to-r from-muted/20 to-muted/10 border hover:border-primary/20 transition-all"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h4 className="font-semibold text-lg">{dept}</h4>
                          <p className="text-sm text-muted-foreground">
                            Total: {(departmentStats as any)[dept]} employees
                          </p>
                        </div>
                        {growth > 0 ? (
                          <Badge className="flex items-center gap-1 bg-green-100 text-green-800 border-green-200">
                            <TrendingUp className="w-4 h-4" /> +{growth}
                          </Badge>
                        ) : growth < 0 ? (
                          <Badge variant="destructive" className="flex items-center gap-1">
                            <TrendingDown className="w-4 h-4" /> {growth}
                          </Badge>
                        ) : (
                          <Badge variant="outline">Stable</Badge>
                        )}
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 mb-3">
                        <div className="text-center p-3 bg-gradient-to-br from-green-50 to-green-100 rounded-lg border border-green-200">
                          <div className="text-2xl font-bold text-green-700">{hired}</div>
                          <div className="text-sm text-green-600 font-medium">Hired</div>
                        </div>
                        <div className="text-center p-3 bg-gradient-to-br from-red-50 to-red-100 rounded-lg border border-red-200">
                          <div className="text-2xl font-bold text-red-700">{left}</div>
                          <div className="text-sm text-red-600 font-medium">Left</div>
                        </div>
                      </div>
                      
                      <div className="text-xs text-muted-foreground bg-muted/30 p-2 rounded-lg">
                        {growth > 0 && "🚀 Growing - excellent retention"}
                        {growth < 0 && "⚠️ Shrinking - investigate retention"}
                        {growth === 0 && "📊 Stable - balanced workforce"}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        {/* Headcount Reports */}
        <TabsContent value="headcount" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="frosted-glass">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="w-5 h-5" />
                  Headcount by Department
                </CardTitle>
                <CardDescription>Employee distribution across departments</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {headcountData.byDepartment.map((dept, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 bg-primary rounded-full"></div>
                        <span className="font-medium">{dept.department}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-sm text-foreground/70">{dept.count} employees</span>
                        <div className="w-20 bg-muted/30 rounded-full h-2">
                          <div 
                            className="bg-primary h-2 rounded-full" 
                            style={{ width: `${dept.percentage}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium">{dept.percentage}%</span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2 mt-4">
                  <Button 
                    variant="outline" 
                    className="flex-1"
                    onClick={() => handleExport('Report')}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export Report
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => handleExport('PDF')}>
                        <FileText className="mr-2 h-4 w-4" />
                        Export as PDF
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleExport('Excel')}>
                        <Download className="mr-2 h-4 w-4" />
                        Export as Excel
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Share2 className="mr-2 h-4 w-4" />
                        Share Report
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardContent>
            </Card>

            <Card className="frosted-glass">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Gender Distribution
                </CardTitle>
                <CardDescription>Workforce diversity metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {headcountData.byGender.map((gender, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                      <span className="font-medium">{gender.gender}</span>
                      <div className="flex items-center gap-4">
                        <span className="text-sm text-foreground/70">{gender.count} employees</span>
                        <div className="w-20 bg-muted/30 rounded-full h-2">
                          <div 
                            className="bg-secondary h-2 rounded-full" 
                            style={{ width: `${gender.percentage}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium">{gender.percentage}%</span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2 mt-4">
                  <Button 
                    variant="outline" 
                    className="flex-1"
                    onClick={() => handleExport('Report')}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export Report
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => handleExport('PDF')}>
                        <FileText className="mr-2 h-4 w-4" />
                        Export as PDF
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleExport('Excel')}>
                        <Download className="mr-2 h-4 w-4" />
                        Export as Excel
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Share2 className="mr-2 h-4 w-4" />
                        Share Report
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardContent>
            </Card>

            <Card className="frosted-glass">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Role Distribution
                </CardTitle>
                <CardDescription>Employee distribution by seniority level</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {headcountData.byRole.map((role, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                      <span className="font-medium">{role.role}</span>
                      <div className="flex items-center gap-4">
                        <span className="text-sm text-foreground/70">{role.count} employees</span>
                        <div className="w-20 bg-muted/30 rounded-full h-2">
                          <div 
                            className="bg-chart-1 h-2 rounded-full" 
                            style={{ width: `${role.percentage}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium">{role.percentage}%</span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2 mt-4">
                  <Button 
                    variant="outline" 
                    className="flex-1"
                    onClick={() => handleExport('Report')}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export Report
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => handleExport('PDF')}>
                        <FileText className="mr-2 h-4 w-4" />
                        Export as PDF
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleExport('Excel')}>
                        <Download className="mr-2 h-4 w-4" />
                        Export as Excel
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Share2 className="mr-2 h-4 w-4" />
                        Share Report
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Payroll Reports */}
        <TabsContent value="payroll" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="frosted-glass">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Monthly Salary Expense
                </CardTitle>
                <CardDescription>Payroll trends over time</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {payrollData.monthlyExpense.map((month, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                      <span className="font-medium">{month.month}</span>
                      <div className="flex items-center gap-4">
                        <span className="text-sm text-foreground/70">${(month.amount / 1000000).toFixed(1)}M</span>
                        <div className="w-20 bg-muted/30 rounded-full h-2">
                          <div 
                            className="bg-green-500 h-2 rounded-full" 
                            style={{ width: `${(month.amount / 3100000) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2 mt-4">
                  <Button 
                    variant="outline" 
                    className="flex-1"
                    onClick={() => handleExport('Report')}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export Report
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => handleExport('PDF')}>
                        <FileText className="mr-2 h-4 w-4" />
                        Export as PDF
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleExport('Excel')}>
                        <Download className="mr-2 h-4 w-4" />
                        Export as Excel
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Share2 className="mr-2 h-4 w-4" />
                        Share Report
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardContent>
            </Card>

            <Card className="frosted-glass">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="w-5 h-5" />
                  Annual Payroll Summary
                </CardTitle>
                <CardDescription>Yearly payroll overview</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-muted/20 rounded-lg text-center">
                      <p className="text-2xl font-bold text-foreground">${(payrollData.annualSummary.totalExpense / 1000000).toFixed(1)}M</p>
                      <p className="text-sm text-foreground/70">Total Expense</p>
                    </div>
                    <div className="p-4 bg-muted/20 rounded-lg text-center">
                      <p className="text-2xl font-bold text-foreground">${payrollData.annualSummary.averageSalary.toLocaleString()}</p>
                      <p className="text-sm text-foreground/70">Average Salary</p>
                    </div>
                    <div className="p-4 bg-muted/20 rounded-lg text-center">
                      <p className="text-2xl font-bold text-foreground">${payrollData.annualSummary.highestPaid.toLocaleString()}</p>
                      <p className="text-sm text-foreground/70">Highest Paid</p>
                    </div>
                    <div className="p-4 bg-muted/20 rounded-lg text-center">
                      <p className="text-2xl font-bold text-foreground">${payrollData.annualSummary.lowestPaid.toLocaleString()}</p>
                      <p className="text-sm text-foreground/70">Lowest Paid</p>
                    </div>
                  </div>
                  
                  <Alert>
                    <DollarSign className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Financial Insight:</strong> Your annual payroll expense is ${(payrollData.annualSummary.totalExpense / 1000000).toFixed(1)}M with an average salary of ${payrollData.annualSummary.averageSalary.toLocaleString()}. 
                      Consider salary benchmarking and budget planning for the next fiscal year.
                    </AlertDescription>
                  </Alert>
                </div>
                <div className="flex gap-2 mt-4">
                  <Button 
                    variant="outline" 
                    className="flex-1"
                    onClick={() => handleExport('Report')}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export Report
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => handleExport('PDF')}>
                        <FileText className="mr-2 h-4 w-4" />
                        Export as PDF
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleExport('Excel')}>
                        <Download className="mr-2 h-4 w-4" />
                        Export as Excel
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Share2 className="mr-2 h-4 w-4" />
                        Share Report
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Attendance & Leave Reports */}
        <TabsContent value="attendance" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="frosted-glass">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Absenteeism Trends
                </CardTitle>
                <CardDescription>Monthly absence patterns</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {attendanceData.absenteeismTrends.map((month, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                      <span className="font-medium">{month.month}</span>
                      <div className="flex items-center gap-4">
                        <span className="text-sm text-foreground/70">{month.absentDays} days</span>
                        <div className="w-20 bg-muted/30 rounded-full h-2">
                          <div 
                            className="bg-orange-500 h-2 rounded-full" 
                            style={{ width: `${(month.absentDays / 52) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2 mt-4">
                  <Button 
                    variant="outline" 
                    className="flex-1"
                    onClick={() => handleExport('Report')}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export Report
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => handleExport('PDF')}>
                        <FileText className="mr-2 h-4 w-4" />
                        Export as PDF
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleExport('Excel')}>
                        <Download className="mr-2 h-4 w-4" />
                        Export as Excel
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Share2 className="mr-2 h-4 w-4" />
                        Share Report
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardContent>
            </Card>

            <Card className="frosted-glass">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  Leave Usage Statistics
                </CardTitle>
                <CardDescription>Leave utilization by type</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {attendanceData.leaveUsage.map((leave, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                      <span className="font-medium">{leave.type}</span>
                      <div className="flex items-center gap-4">
                        <span className="text-sm text-foreground/70">{leave.used}/{leave.total}</span>
                        <div className="w-20 bg-muted/30 rounded-full h-2">
                          <div 
                            className="bg-blue-500 h-2 rounded-full" 
                            style={{ width: `${(leave.used / leave.total) * 100}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium">{Math.round((leave.used / leave.total) * 100)}%</span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2 mt-4">
                  <Button 
                    variant="outline" 
                    className="flex-1"
                    onClick={() => handleExport('Report')}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export Report
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => handleExport('PDF')}>
                        <FileText className="mr-2 h-4 w-4" />
                        Export as PDF
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleExport('Excel')}>
                        <Download className="mr-2 h-4 w-4" />
                        Export as Excel
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Share2 className="mr-2 h-4 w-4" />
                        Share Report
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardContent>
            </Card>

            <Card className="frosted-glass">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5" />
                  Late Check-ins by Department
                </CardTitle>
                <CardDescription>Punctuality tracking by department</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {attendanceData.lateCheckIns.map((dept, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                      <span className="font-medium">{dept.department}</span>
                      <div className="flex items-center gap-4">
                        <span className="text-sm text-foreground/70">{dept.count} incidents</span>
                        <div className="w-20 bg-muted/30 rounded-full h-2">
                          <div 
                            className="bg-red-500 h-2 rounded-full" 
                            style={{ width: `${(dept.count / 12) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2 mt-4">
                  <Button 
                    variant="outline" 
                    className="flex-1"
                    onClick={() => handleExport('Report')}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export Report
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => handleExport('PDF')}>
                        <FileText className="mr-2 h-4 w-4" />
                        Export as PDF
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleExport('Excel')}>
                        <Download className="mr-2 h-4 w-4" />
                        Export as Excel
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Share2 className="mr-2 h-4 w-4" />
                        Share Report
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Ticket Statistics */}
        <TabsContent value="tickets" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="frosted-glass">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Ticket Resolution Statistics
                </CardTitle>
                <CardDescription>Overview of ticket handling performance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="p-4 bg-muted/20 rounded-lg text-center">
                    <p className="text-2xl font-bold text-foreground">{ticketData.totalTickets}</p>
                    <p className="text-sm text-foreground/70">Total Tickets</p>
                  </div>
                  <div className="p-4 bg-muted/20 rounded-lg text-center">
                    <p className="text-2xl font-bold text-green-600">{ticketData.resolved}</p>
                    <p className="text-sm text-foreground/70">Resolved</p>
                  </div>
                  <div className="p-4 bg-muted/20 rounded-lg text-center">
                    <p className="text-2xl font-bold text-blue-600">{ticketData.averageResolutionTime}h</p>
                    <p className="text-sm text-foreground/70">Avg Resolution</p>
                  </div>
                </div>
                <Button variant="outline" className="w-full">
                  <Download className="w-4 h-4 mr-2" />
                  Export Ticket Report
                </Button>
              </CardContent>
            </Card>

            <Card className="frosted-glass">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="w-5 h-5" />
                  Tickets by Category
                </CardTitle>
                <CardDescription>Distribution of tickets by type</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {ticketData.byCategory.map((category, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                      <span className="font-medium">{category.category}</span>
                      <div className="flex items-center gap-4">
                        <span className="text-sm text-foreground/70">{category.count} tickets</span>
                        <div className="w-20 bg-muted/30 rounded-full h-2">
                          <div 
                            className="bg-chart-2 h-2 rounded-full" 
                            style={{ width: `${category.percentage}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium">{category.percentage}%</span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2 mt-4">
                  <Button 
                    variant="outline" 
                    className="flex-1"
                    onClick={() => handleExport('Report')}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export Report
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => handleExport('PDF')}>
                        <FileText className="mr-2 h-4 w-4" />
                        Export as PDF
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleExport('Excel')}>
                        <Download className="mr-2 h-4 w-4" />
                        Export as Excel
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Share2 className="mr-2 h-4 w-4" />
                        Share Report
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Export Confirmation Dialog */}
      <Dialog open={showExportDialog} onOpenChange={setShowExportDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Download className="w-5 h-5 text-primary" />
              Export Report
            </DialogTitle>
            <DialogDescription>
              Choose the format for your {exportType} report
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-4 bg-muted/50 rounded-lg">
              <h4 className="font-medium mb-2">Export Details</h4>
              <div className="space-y-1 text-sm">
                <p><strong>Report Type:</strong> {exportType}</p>
                <p><strong>Period:</strong> {selectedPeriod}</p>
                <p><strong>Generated:</strong> {new Date().toLocaleDateString()}</p>
              </div>
            </div>
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                The report will be generated and downloaded automatically. This may take a few moments for large datasets.
              </AlertDescription>
            </Alert>
            {isExporting && (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  <span className="text-sm">Generating report...</span>
                </div>
                <Progress value={66} className="w-full" />
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowExportDialog(false)}>
              Cancel
            </Button>
            <Button onClick={confirmExport} disabled={isExporting}>
              <Download className="w-4 h-4 mr-2" />
              {isExporting ? 'Generating...' : 'Export Report'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
