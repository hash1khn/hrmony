'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  ArrowLeft, 
  Edit, 
  UserX, 
  Key, 
  Mail, 
  Phone, 
  MapPin, 
  Briefcase, 
  Calendar, 
  DollarSign, 
  Clock, 
  TrendingUp,
  User,
  Building2,
  CalendarDays,
  CheckCircle,
  AlertCircle,
  Download
} from "lucide-react";

// Mock employee data - in real app, this would come from API
const getEmployeeData = (id: string) => {
  const employees = [
    {
      id: "1",
      name: "John Doe",
      email: "john.doe@company.com",
      phone: "+1 (555) 123-4567",
      department: "Engineering",
      role: "Senior Software Engineer",
      manager: "Jane Smith",
      salary: "$95,000",
      status: "Active",
      hireDate: "2022-03-15",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=John",
      address: "123 Main St, San Francisco, CA 94105",
      lastLogin: "2024-01-15 09:30 AM",
      attendance: {
        last30DaysPresent: 28,
        last30DaysTotal: 30,
        presentPercentage: 93.3,
        lastLeave: "2024-01-10",
        leaveReason: "Personal",
        totalLeavesThisYear: 5
      },
      payroll: {
        lastPaidCycle: "2024-01-15",
        salary: 95000,
        bonus: 5000,
        deductions: 1200,
        netPay: 98800,
        nextPayDate: "2024-02-15"
      }
    },
    {
      id: "2", 
      name: "Sarah Wilson",
      email: "sarah.wilson@company.com",
      phone: "+1 (555) 987-6543",
      department: "Marketing",
      role: "Marketing Manager",
      manager: "Mike Johnson",
      salary: "$85,000",
      status: "Active",
      hireDate: "2021-08-20",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah",
      address: "456 Oak Ave, Los Angeles, CA 90210",
      lastLogin: "2024-01-15 08:45 AM",
      attendance: {
        last30DaysPresent: 29,
        last30DaysTotal: 30,
        presentPercentage: 96.7,
        lastLeave: "2024-01-05",
        leaveReason: "Sick",
        totalLeavesThisYear: 3
      },
      payroll: {
        lastPaidCycle: "2024-01-15",
        salary: 85000,
        bonus: 3000,
        deductions: 1100,
        netPay: 86900,
        nextPayDate: "2024-02-15"
      }
    }
  ];
  
  return employees.find(emp => emp.id === id) || employees[0];
};

export default function EmployeeDetailPage() {
  const params = useParams();
  const router = useRouter();
  const employeeId = params.id as string;
  const employee = getEmployeeData(employeeId);
  
  const [isEditing, setIsEditing] = useState(false);

  if (!employee) {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardContent className="p-6 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Employee Not Found</h2>
            <p className="text-gray-600 mb-4">The requested employee could not be found.</p>
            <Button onClick={() => router.back()}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Go Back
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex items-center justify-between"
      >
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            onClick={() => router.back()}
            className="hover:bg-[hsl(var(--theme-primary))]/10"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Employees
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Employee Profile</h1>
            <p className="text-gray-600">Detailed information and management</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setIsEditing(!isEditing)}
            className="hover:bg-[hsl(var(--theme-primary))]/10"
          >
            <Edit className="w-4 h-4 mr-2" />
            {isEditing ? 'Cancel Edit' : 'Edit Profile'}
          </Button>
          <Button className="bg-[hsl(var(--theme-primary))] hover:bg-[hsl(var(--theme-primary))]/90">
            <Download className="w-4 h-4 mr-2" />
            Export Profile
          </Button>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Basic Info Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="lg:col-span-2"
        >
          <Card className="h-full">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-4">
                <Avatar className="w-20 h-20">
                  <AvatarImage src={employee.avatar} alt={employee.name} />
                  <AvatarFallback className="text-lg">
                    {employee.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <CardTitle className="text-2xl">{employee.name}</CardTitle>
                  <CardDescription className="text-lg">{employee.role}</CardDescription>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge 
                      variant={employee.status === 'Active' ? 'default' : 'secondary'}
                      className={employee.status === 'Active' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-gray-100 text-gray-800'
                      }
                    >
                      {employee.status}
                    </Badge>
                    <span className="text-sm text-gray-500">ID: {employee.id}</span>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Contact Information */}
              <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <User className="w-5 h-5 text-[hsl(var(--theme-primary))]" />
                  Basic Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <Mail className="w-4 h-4 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-500">Email</p>
                      <p className="font-medium">{employee.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <Phone className="w-4 h-4 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-500">Phone</p>
                      <p className="font-medium">{employee.phone}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <Building2 className="w-4 h-4 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-500">Department</p>
                      <p className="font-medium">{employee.department}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <Calendar className="w-4 h-4 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-500">Hire Date</p>
                      <p className="font-medium">{employee.hireDate}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <Briefcase className="w-4 h-4 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-500">Manager</p>
                      <p className="font-medium">{employee.manager}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <MapPin className="w-4 h-4 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-500">Address</p>
                      <p className="font-medium">{employee.address}</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Quick Actions Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-[hsl(var(--theme-primary))]" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                className="w-full justify-start" 
                variant="outline"
                onClick={() => setIsEditing(true)}
              >
                <Edit className="w-4 h-4 mr-2" />
                Edit Profile
              </Button>
              <Button 
                className="w-full justify-start text-red-600 hover:text-red-700" 
                variant="outline"
              >
                <UserX className="w-4 h-4 mr-2" />
                Deactivate Employee
              </Button>
              <Button 
                className="w-full justify-start" 
                variant="outline"
              >
                <Key className="w-4 h-4 mr-2" />
                Reset Password
              </Button>
              <Button 
                className="w-full justify-start" 
                variant="outline"
              >
                <Download className="w-4 h-4 mr-2" />
                Export Data
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Attendance Summary */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[hsl(var(--theme-primary))]" />
              Attendance Summary
            </CardTitle>
            <CardDescription>Last 30 days performance and leave history</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-3xl font-bold text-green-600 mb-2">
                  {employee.attendance.presentPercentage}%
                </div>
                <p className="text-sm text-gray-600">Present Rate (30 days)</p>
                <p className="text-xs text-gray-500 mt-1">
                  {employee.attendance.last30DaysPresent} of {employee.attendance.last30DaysTotal} days
                </p>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-3xl font-bold text-blue-600 mb-2">
                  {employee.attendance.totalLeavesThisYear}
                </div>
                <p className="text-sm text-gray-600">Leaves This Year</p>
                <p className="text-xs text-gray-500 mt-1">Total taken</p>
              </div>
              <div className="text-center p-4 bg-orange-50 rounded-lg">
                <div className="text-lg font-bold text-orange-600 mb-2">
                  {employee.attendance.lastLeave}
                </div>
                <p className="text-sm text-gray-600">Last Leave</p>
                <p className="text-xs text-gray-500 mt-1">
                  {employee.attendance.leaveReason}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Payroll Information */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.5 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-[hsl(var(--theme-primary))]" />
              Payroll Information
            </CardTitle>
            <CardDescription>Salary details and payment history</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign className="w-4 h-4 text-green-600" />
                  <span className="text-sm font-medium text-gray-600">Base Salary</span>
                </div>
                <div className="text-2xl font-bold text-gray-900">
                  ${employee.payroll.salary.toLocaleString()}
                </div>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-medium text-gray-600">Bonus</span>
                </div>
                <div className="text-2xl font-bold text-gray-900">
                  ${employee.payroll.bonus.toLocaleString()}
                </div>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <CalendarDays className="w-4 h-4 text-orange-600" />
                  <span className="text-sm font-medium text-gray-600">Last Paid</span>
                </div>
                <div className="text-lg font-bold text-gray-900">
                  {employee.payroll.lastPaidCycle}
                </div>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className="text-sm font-medium text-gray-600">Net Pay</span>
                </div>
                <div className="text-2xl font-bold text-gray-900">
                  ${employee.payroll.netPay.toLocaleString()}
                </div>
              </div>
            </div>
            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-blue-800">Next Pay Date</p>
                  <p className="text-lg font-bold text-blue-900">{employee.payroll.nextPayDate}</p>
                </div>
                <AlertCircle className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
