"use client";

import React, { useState } from 'react';
import { BarChart3, TrendingUp, Download, FileText, Users, DollarSign, Calendar, AlertCircle, Building2, Clock, PieChart } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function Reports() {
  const [selectedPeriod, setSelectedPeriod] = useState('monthly');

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

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Reports & Analytics</h1>
          <p className="text-foreground/70 mt-2">Comprehensive insights and reports for your organization</p>
        </div>
        <div className="flex gap-3">
          <select
            className="px-3 py-2 border border-input rounded-md"
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
          >
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
            <option value="quarterly">Quarterly</option>
            <option value="yearly">Yearly</option>
          </select>
          <Button>
            <Download className="w-4 h-4 mr-2" />
            Export All Reports
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="frosted-glass">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">128</p>
                <p className="text-sm text-foreground/70">Total Employees</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="frosted-glass">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">$3.1M</p>
                <p className="text-sm text-foreground/70">Monthly Payroll</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="frosted-glass">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center">
                <Calendar className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">94%</p>
                <p className="text-sm text-foreground/70">Attendance Rate</p>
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
                <p className="text-2xl font-bold text-foreground">28</p>
                <p className="text-sm text-foreground/70">Open Tickets</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="headcount" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="headcount">Headcount Reports</TabsTrigger>
          <TabsTrigger value="payroll">Payroll Reports</TabsTrigger>
          <TabsTrigger value="attendance">Attendance & Leave</TabsTrigger>
          <TabsTrigger value="tickets">Ticket Statistics</TabsTrigger>
        </TabsList>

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
                <Button variant="outline" className="w-full mt-4">
                  <Download className="w-4 h-4 mr-2" />
                  Export Report
                </Button>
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
                <Button variant="outline" className="w-full mt-4">
                  <Download className="w-4 h-4 mr-2" />
                  Export Report
                </Button>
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
                <Button variant="outline" className="w-full mt-4">
                  <Download className="w-4 h-4 mr-2" />
                  Export Report
                </Button>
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
                <Button variant="outline" className="w-full mt-4">
                  <Download className="w-4 h-4 mr-2" />
                  Export Report
                </Button>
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
                </div>
                <Button variant="outline" className="w-full mt-4">
                  <Download className="w-4 h-4 mr-2" />
                  Export Report
                </Button>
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
                <Button variant="outline" className="w-full mt-4">
                  <Download className="w-4 h-4 mr-2" />
                  Export Report
                </Button>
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
                <Button variant="outline" className="w-full mt-4">
                  <Download className="w-4 h-4 mr-2" />
                  Export Report
                </Button>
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
                <Button variant="outline" className="w-full mt-4">
                  <Download className="w-4 h-4 mr-2" />
                  Export Report
                </Button>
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
                <Button variant="outline" className="w-full mt-4">
                  <Download className="w-4 h-4 mr-2" />
                  Export Report
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
