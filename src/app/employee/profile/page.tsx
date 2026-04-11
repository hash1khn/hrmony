'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Edit, 
  Mail, 
  Phone, 
  MapPin, 
  Briefcase, 
  Calendar, 
  DollarSign, 
  TrendingUp, 
  User, 
  Building2, 
  Download, 
  MoreHorizontal, 
  Linkedin, 
  Twitter, 
  Instagram, 
  FileText, 
  MessageSquare,
  ChevronRight,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchMyPayrolls } from '@/store/slices/payrollSlice';

// Type definitions
interface PayrollItem {
  item: string;
  amount?: number;
  type: 'description' | 'header' | 'item';
}

interface LeaveData {
  taken: number;
  total: number;
}

interface Leaves {
  all: LeaveData;
  annual: LeaveData;
  casual: LeaveData;
  sick: LeaveData;
}

interface Social {
  linkedin: string;
  twitter: string;
  instagram: string;
}

interface Employee {
  id: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  role: string;
  manager: string;
  salary: string;
  status: string;
  hireDate: string;
  avatar: string;
  address: string;
  employmentType: string;
  workModel: string;
  gender: string;
  dob: string;
  cnic?: string | null;
  social: Social;
  leaves: Leaves;
  payroll: PayrollItem[];
  payrollTotal?: number;
}

// Mock function to get employee data - in production, this would fetch from API
const getEmployeeData = (userId: string | undefined): Employee | undefined => {
  if (!userId) return undefined;
  
  // Mock employee data - in production, fetch from API using userId
  const employees: Employee[] = [
    {
      id: "1",
      name: "Mia Torres",
      email: "mia.torres@company.com",
      phone: "+62 812-3456-7890",
      department: "Human Resources",
      role: "HR Officer",
      manager: "Jane Smith",
      salary: "$3,200",
      status: "Active",
      hireDate: "2023-02-14",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Mia",
      address: "Jl. Melati No. 45, Sleman, Yogyakarta, Indonesia",
      employmentType: "Full-Time",
      workModel: "Hybrid",
      gender: "Female",
      dob: "1993-03-28",
      social: {
        linkedin: "#",
        twitter: "#",
        instagram: "#",
      },
      leaves: {
        all: { taken: 14, total: 20 },
        annual: { taken: 10, total: 16 },
        casual: { taken: 8, total: 24 },
        sick: { taken: 3, total: 8 },
      },
      payroll: [
        { item: "Base Salary", amount: 3200, type: "description" as const },
        { item: "Allowances", type: "header" as const },
        { item: "Transportation", amount: 120, type: "item" as const },
        { item: "Meal", amount: 110, type: "item" as const },
        { item: "Internet (Hybrid)", amount: 70, type: "item" as const },
        { item: "Benefits", type: "header" as const },
        { item: "Health Insurance", amount: 120, type: "item" as const },
        { item: "Life Insurance", amount: 40, type: "item" as const },
        { item: "Company Device", amount: 65, type: "item" as const },
        { item: "Training Program", amount: 80, type: "item" as const },
        { item: "Fitness Membership", amount: 50, type: "item" as const },
      ]
    },
  ];
  
  // For demo purposes, return first employee if userId matches, or create from user data
  const emp = employees.find(emp => emp.id === userId) || (userId ? {
    ...employees[0],
    id: userId,
    email: "employee@company.com", // Will be overridden by user data
  } : undefined);
  
  if (emp) {
    const totalValue = emp.payroll
      .filter(item => typeof item.amount === 'number')
      .reduce((sum, item) => sum + (item.amount || 0), 0);
    return { ...emp, payrollTotal: totalValue };
  }
  return undefined;
};

// --- Column 1: Employee Profile Card ---
const EmployeeProfileCard = ({ employee }: { employee: Employee }) => (
  <Card className="shadow-lg rounded-2xl overflow-hidden">
    <CardContent className="p-6 text-center">
      <Avatar className="w-24 h-24 mb-4 mx-auto rounded-xl">
        <AvatarImage src={employee.avatar} alt={employee.name} />
        <AvatarFallback className="text-3xl rounded-xl">
          {employee.name.split(' ').map((n: string) => n[0]).join('')}
        </AvatarFallback>
      </Avatar>
      <h2 className="text-xl font-bold text-gray-900">{employee.name}</h2>
      <p className="text-sm text-gray-500 mb-4">
        {employee.role} • {employee.department}
      </p>
      <div className="flex justify-center gap-2 mb-6">
        <Badge className="bg-gray-100 text-gray-700 font-medium hover:bg-gray-100">
          EMP-{employee.id}
        </Badge>
        <Badge 
          className={employee.status === 'Active' 
            ? 'bg-[hsl(var(--employee-accent))] text-white font-medium hover:bg-[hsl(var(--employee-accent))]' 
            : 'bg-gray-100 text-gray-800 font-medium hover:bg-gray-100'
          }
        >
          {employee.status}
        </Badge>
      </div>
    </CardContent>
    <div className="border-t border-gray-100 px-6 py-4 space-y-3">
      <div className="flex justify-between text-sm">
        <span className="text-gray-500">Employment Type</span>
        <span className="font-medium text-gray-800">{employee.employmentType}</span>
      </div>
      <div className="flex justify-between text-sm">
        <span className="text-gray-500">Work Model</span>
        <span className="font-medium text-gray-800">{employee.workModel}</span>
      </div>
      <div className="flex justify-between text-sm">
        <span className="text-gray-500">Join Date</span>
        <span className="font-medium text-gray-800">
          {new Date(employee.hireDate).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
        </span>
      </div>
    </div>
    <div className="border-t border-gray-100 px-6 py-5">
      <p className="text-sm text-gray-500 mb-3">Social Media</p>
      <div className="flex gap-3">
        <a href={employee.social.linkedin} className="w-9 h-9 flex items-center justify-center bg-gray-100 rounded-lg text-gray-600 hover:bg-gray-200">
          <Linkedin className="w-4 h-4" />
        </a>
        <a href={employee.social.twitter} className="w-9 h-9 flex items-center justify-center bg-gray-100 rounded-lg text-gray-600 hover:bg-gray-200">
          <Twitter className="w-4 h-4" />
        </a>
        <a href={employee.social.instagram} className="w-9 h-9 flex items-center justify-center bg-gray-100 rounded-lg text-gray-600 hover:bg-gray-200">
          <Instagram className="w-4 h-4" />
        </a>
      </div>
    </div>
  </Card>
);

// --- Column 1: Personal Info Card ---
const PersonalInfoCard = ({ employee }: { employee: Employee }) => (
  <Card className="shadow-lg rounded-2xl">
    <CardHeader className="flex flex-row items-center justify-between">
      <CardTitle className="text-lg">Personal Info</CardTitle>
      <Button variant="ghost" size="icon" className="text-gray-500">
        <MoreHorizontal className="w-5 h-5" />
      </Button>
    </CardHeader>
    <CardContent className="space-y-5">
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center bg-[hsl(var(--employee-primary))]/10 rounded-lg">
          <User className="w-5 h-5 text-[hsl(var(--employee-primary))]" />
        </div>
        <div>
          <p className="text-xs text-gray-500">Gender</p>
          <p className="font-medium text-sm text-gray-800">{employee.gender}</p>
        </div>
      </div>
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center bg-[hsl(var(--employee-primary))]/10 rounded-lg">
          <Calendar className="w-5 h-5 text-[hsl(var(--employee-primary))]" />
        </div>
        <div>
          <p className="text-xs text-gray-500">Date of Birth</p>
          <p className="font-medium text-sm text-gray-800">
            {new Date(employee.dob).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
      </div>
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center bg-[hsl(var(--employee-primary))]/10 rounded-lg">
          <Mail className="w-5 h-5 text-[hsl(var(--employee-primary))]" />
        </div>
        <div>
          <p className="text-xs text-gray-500">Email Address</p>
          <p className="font-medium text-sm text-gray-800 break-all">{employee.email}</p>
        </div>
      </div>
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center bg-[hsl(var(--employee-primary))]/10 rounded-lg">
          <Phone className="w-5 h-5 text-[hsl(var(--employee-primary))]" />
        </div>
        <div>
          <p className="text-xs text-gray-500">Phone</p>
          <p className="font-medium text-sm text-gray-800">{employee.phone}</p>
        </div>
      </div>
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center bg-[hsl(var(--employee-primary))]/10 rounded-lg">
          <MapPin className="w-5 h-5 text-[hsl(var(--employee-primary))]" />
        </div>
        <div>
          <p className="text-xs text-gray-500">Address</p>
          <p className="font-medium text-sm text-gray-800">{employee.address}</p>
        </div>
      </div>
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center bg-[hsl(var(--employee-primary))]/10 rounded-lg">
          <FileText className="w-5 h-5 text-[hsl(var(--employee-primary))]" />
        </div>
        <div>
          <p className="text-xs text-gray-500">CNIC</p>
          <p className="font-medium text-sm text-gray-800">
            {employee.cnic ?? <span className="text-gray-400 italic">Not provided</span>}
          </p>
        </div>
      </div>
    </CardContent>
  </Card>
);

// --- Column 2: Leave KPI Card ---
const LeaveKPICard = ({ title, taken, total, unit = "Days" }: { title: string; taken: number; total: number; unit?: string }) => (
  <Card className="shadow-lg rounded-2xl">
    <CardContent className="p-5">
      <p className="text-sm text-gray-500 mb-2">{title}</p>
      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-bold text-gray-900">{taken}</span>
        <span className="text-lg text-gray-400">/ {total}</span>
      </div>
      <p className="text-xs text-gray-400">{unit}</p>
    </CardContent>
  </Card>
);

// --- Column 2: Chart Placeholders ---
const ChartPlaceholderCard = ({ title, dropdown = false }: { title: string; dropdown?: boolean }) => (
  <Card className="shadow-lg rounded-2xl h-80">
    <CardHeader className="flex flex-row items-center justify-between">
      <CardTitle className="text-lg">{title}</CardTitle>
      {dropdown && (
        <Button variant="outline" size="sm">
          Last Year <TrendingUp className="w-4 h-4 ml-2" />
        </Button>
      )}
    </CardHeader>
    <CardContent className="h-full flex items-center justify-center">
      <p className="text-gray-400">[ Chart Data Would Be Displayed Here ]</p>
    </CardContent>
  </Card>
);

// --- Column 3: Payroll Summary Card (live data) ---
const PayrollSummaryCard = () => {
  const dispatch = useAppDispatch();
  const myPayrolls = useAppSelector((state) => state.payroll.myPayrolls) ?? [];
  const isLoading = useAppSelector((state) => state.payroll.isLoading);

  useEffect(() => {
    dispatch(fetchMyPayrolls(undefined));
  }, [dispatch]);

  const latest = myPayrolls[0] ?? null;

  const fmtPKR = (v: number | null | undefined) =>
    v == null ? '—' : `PKR ${Number(v).toLocaleString('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const period = latest
    ? new Date(latest.period_start).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : null;

  return (
    <Card className="shadow-lg rounded-2xl">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg">Payroll Summary</CardTitle>
        <Link href="/employee/payroll">
          <Button variant="ghost" size="sm" className="text-xs gap-1 text-[hsl(var(--employee-primary))]">
            View All <ChevronRight className="w-3 h-3" />
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            <div className="h-5 rounded bg-gray-100 animate-pulse" />
            <div className="h-5 rounded bg-gray-100 animate-pulse w-4/5" />
            <div className="h-5 rounded bg-gray-100 animate-pulse w-3/5" />
          </div>
        ) : !latest ? (
          <p className="text-gray-400 text-sm py-4 text-center">No payslip available yet</p>
        ) : (
          <>
            <p className="text-xs text-gray-400 mb-4">Latest: {period}</p>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Gross Salary</span>
                <span className="font-medium text-gray-800">{fmtPKR(latest.gross_salary)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Total Deductions</span>
                <span className="font-medium text-red-600">− {fmtPKR(latest.total_deductions ?? latest.deductions)}</span>
              </div>
            </div>
            <div className="border-t border-gray-200 mt-5 pt-4 flex justify-between">
              <span className="font-semibold text-gray-800">Net Salary</span>
              <span className="font-bold text-lg text-[hsl(var(--employee-accent))]">{fmtPKR(latest.net_salary)}</span>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};

// --- Column 3: Other Placeholder Cards ---
const PlaceholderCard = ({ title, icon: Icon }: { title: string; icon: React.ComponentType<{ className?: string }> }) => (
    <Card className="shadow-lg rounded-2xl">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg flex items-center gap-2">
          <Icon className="w-5 h-5 text-[hsl(var(--employee-primary))]" />
          {title}
        </CardTitle>
        <Button variant="ghost" size="icon" className="text-gray-500">
          <MoreHorizontal className="w-5 h-5" />
        </Button>
      </CardHeader>
      <CardContent>
        <p className="text-gray-400 text-sm">[ {title} content goes here... ]</p>
      </CardContent>
    </Card>
);

// --- MAIN PAGE COMPONENT ---
export default function EmployeeProfilePage() {
  const router = useRouter();
  const { user } = useAuth();
  const employee = getEmployeeData(user?.id);
  
  const [isEditing, setIsEditing] = useState(false);

  // Merge user data with employee data
  const mergedEmployee = employee ? {
    ...employee,
    email: user?.email || employee.email,
    name: user?.first_name && user?.last_name 
      ? `${user.first_name} ${user.last_name}` 
      : employee.name,
    phone: user?.phone || employee.phone,
  } : undefined;

  // Loading / Error state
  if (!user) {
    return (
      <div className="container mx-auto p-6">
        <Card className="shadow-lg rounded-2xl">
          <CardContent className="p-6 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Please Log In</h2>
            <p className="text-gray-600 mb-4">You need to be logged in to view your profile.</p>
            <Button 
              onClick={() => router.push('/login')}
              className="bg-[hsl(var(--employee-primary))] hover:bg-[hsl(var(--employee-secondary))] text-white"
            >
              Go to Login
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!mergedEmployee) {
    return (
      <div className="container mx-auto p-6">
        <Card className="shadow-lg rounded-2xl">
          <CardContent className="p-6 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Profile Not Found</h2>
            <p className="text-gray-600 mb-4">Your employee profile could not be found.</p>
            <Button 
              onClick={() => router.back()}
              className="bg-[hsl(var(--employee-primary))] hover:bg-[hsl(var(--employee-secondary))] text-white"
            >
              Go Back
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // --- Redesigned Page Layout ---
  return (
    <div className="container mx-auto p-6 space-y-6 bg-gray-50/50">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex items-center justify-between"
      >
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setIsEditing(!isEditing)}
            className="hover:bg-[hsl(var(--employee-primary))]/10 text-[hsl(var(--employee-primary))] border-[hsl(var(--employee-primary))]/30"
          >
            <Edit className="w-4 h-4 mr-2" />
            {isEditing ? 'Cancel Edit' : 'Edit Profile'}
          </Button>
          <Button className="bg-[hsl(var(--employee-primary))] text-white hover:bg-[hsl(var(--employee-secondary))]">
            <Download className="w-4 h-4 mr-2" />
            Export Profile
          </Button>
        </div>
      </motion.div>

      {/* --- Main 3-Column Grid Layout --- */}
      <div className="grid grid-cols-1 lg:grid-cols-7 gap-6 items-start">
        
        {/* --- Column 1: Sidebar --- */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="lg:col-span-2 space-y-6"
        >
          <EmployeeProfileCard employee={mergedEmployee} />
          <PersonalInfoCard employee={mergedEmployee} />
        </motion.div>

        {/* --- Column 2: Main Content (Charts & KPIs) --- */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="lg:col-span-3 space-y-6"
        >
          {/* Leave KPIs */}
          <div className="grid grid-cols-2 gap-4">
            <LeaveKPICard 
              title="All Leaves" 
              taken={mergedEmployee.leaves.all.taken} 
              total={mergedEmployee.leaves.all.total}
            />
            <LeaveKPICard 
              title="Annual Leaves" 
              taken={mergedEmployee.leaves.annual.taken} 
              total={mergedEmployee.leaves.annual.total} 
            />
            <LeaveKPICard 
              title="Casual Leaves" 
              taken={mergedEmployee.leaves.casual.taken} 
              total={mergedEmployee.leaves.casual.total} 
              unit="Hours"
            />
            <LeaveKPICard 
              title="Sick Leaves" 
              taken={mergedEmployee.leaves.sick.taken} 
              total={mergedEmployee.leaves.sick.total} 
            />
          </div>
          
          <ChartPlaceholderCard title="Performance Overview" dropdown={true} />
          <ChartPlaceholderCard title="Hours Logged" dropdown={true} />
        </motion.div>

        {/* --- Column 3: Info & Logs --- */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="lg:col-span-2 space-y-6"
        >
          <PayrollSummaryCard />
          <PlaceholderCard title="Documents" icon={FileText} />
          <PlaceholderCard title="Internal Notes" icon={MessageSquare} />
        </motion.div>

      </div>
    </div>
  );
}
