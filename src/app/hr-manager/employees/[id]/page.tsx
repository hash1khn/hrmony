'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchEmployeeById, setSelectedEmployee, updateEmployee, deleteEmployee } from '@/store/slices/employeesSlice';
import { fetchDepartments } from '@/store/slices/organizationSlice';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types/auth.types';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Trash2 } from 'lucide-react';
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import BankDetailsCard from "@/components/employee/BankDetailsCard";
import { Badge } from "@/components/ui/badge";
import { WORK_MODEL_OPTIONS, workModelLabel } from "@/constants/employee.constant";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import ProbationCard from "@/components/employees/ProbationCard";
import { 
  ArrowLeft, 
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
  MessageSquare
} from "lucide-react";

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
  social: Social;
  leaves: Leaves;
  payroll: PayrollItem[];
  payrollTotal?: number;
}

// Mock data removed — all employee data is sourced from Redux (selectedEmployee)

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
            ? 'border-transparent bg-transparent text-[hsl(var(--accent))] font-bold shadow-none hover:bg-transparent' 
            : 'border-transparent bg-transparent text-gray-800 font-bold shadow-none hover:bg-transparent'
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
        <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center bg-[hsl(var(--primary))]/10 rounded-lg">
          <User className="w-5 h-5 text-[hsl(var(--primary))]" />
        </div>
        <div>
          <p className="text-xs text-gray-500">Gender</p>
          <p className="font-medium text-sm text-gray-800">{employee.gender}</p>
        </div>
      </div>
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center bg-[hsl(var(--primary))]/10 rounded-lg">
          <Calendar className="w-5 h-5 text-[hsl(var(--primary))]" />
        </div>
        <div>
          <p className="text-xs text-gray-500">Date of Birth</p>
          <p className="font-medium text-sm text-gray-800">
            {employee.dob === '—' || !employee.dob
              ? '—'
              : new Date(employee.dob).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
      </div>
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center bg-[hsl(var(--primary))]/10 rounded-lg">
          <Mail className="w-5 h-5 text-[hsl(var(--primary))]" />
        </div>
        <div>
          <p className="text-xs text-gray-500">Email Address</p>
          <p className="font-medium text-sm text-gray-800 break-all">{employee.email}</p>
        </div>
      </div>
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center bg-[hsl(var(--primary))]/10 rounded-lg">
          <Phone className="w-5 h-5 text-[hsl(var(--primary))]" />
        </div>
        <div>
          <p className="text-xs text-gray-500">Phone</p>
          <p className="font-medium text-sm text-gray-800">{employee.phone}</p>
        </div>
      </div>
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center bg-[hsl(var(--primary))]/10 rounded-lg">
          <MapPin className="w-5 h-5 text-[hsl(var(--primary))]" />
        </div>
        <div>
          <p className="text-xs text-gray-500">Address</p>
          <p className="font-medium text-sm text-gray-800">{employee.address}</p>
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
      {/* You could add a progress bar here */}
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
          Last Year <ArrowLeft className="w-4 h-4 ml-2 transform rotate-180" />
        </Button>
      )}
    </CardHeader>
    <CardContent className="h-full flex items-center justify-center">
      <p className="text-gray-400">[ Chart Data Would Be Displayed Here ]</p>
    </CardContent>
  </Card>
);

// --- Column 3: Payroll Summary Card ---
const PayrollSummaryCard = ({ payroll, total }: { payroll: PayrollItem[]; total: number }) => (
  <Card className="shadow-lg rounded-2xl">
    <CardHeader className="flex flex-row items-center justify-between">
      <CardTitle className="text-lg">Payroll Summary</CardTitle>
      <Button variant="ghost" size="icon" className="text-gray-500">
        <MoreHorizontal className="w-5 h-5" />
      </Button>
    </CardHeader>
    <CardContent>
      <div className="mb-4">
        <span className="text-xs text-gray-500">Description</span>
        <span className="float-right text-xs text-gray-500">Amount (PKR/month)</span>
      </div>
      <div className="space-y-3">
        {payroll.map((item: PayrollItem, index: number) => {
          if (item.type === 'header') {
            return <p key={index} className="text-sm font-semibold text-gray-800 pt-3">{item.item}</p>
          }
          return (
            <div key={index} className="flex justify-between text-sm">
              <span className="text-gray-600">{item.item}</span>
              <span className="font-medium text-gray-800">
                {item.amount ? `₨${item.amount.toLocaleString()}` : '...'}
              </span>
            </div>
          )
        })}
      </div>
      <div className="border-t border-gray-200 mt-5 pt-4 flex justify-between">
        <span className="font-semibold text-gray-800">Total Monthly Value</span>
        <span className="font-bold text-lg text-[hsl(var(--accent))]">₨{total.toLocaleString()}</span>
      </div>
    </CardContent>
  </Card>
);

// --- Column 3: Other Placeholder Cards ---
const PlaceholderCard = ({ title, icon: Icon }: { title: string; icon: React.ComponentType<{ className?: string }> }) => (
    <Card className="shadow-lg rounded-2xl">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg flex items-center gap-2">
          <Icon className="w-5 h-5 text-[hsl(var(--primary))]" />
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
export default function EmployeeDetailPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();
  const { toast } = useToast();
  const { user } = useAuth();
  const employeeId = parseInt(params.id as string);
  
  // Get employee from Redux store
  const { selectedEmployee, isLoading, error } = useAppSelector((state) => state.employees);
  const [isEditing, setIsEditing] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  
  // Fetch departments from Redux
  const fetchedDepartments = useAppSelector((state) => state.organization.departments) ?? [];
  const isLoadingDepartments = useAppSelector((state) => state.organization.isLoading);

  useEffect(() => {
    dispatch(fetchDepartments({ page: 1, limit: 100 }));
  }, [dispatch]);
  
  // Edit form state
  const [editForm, setEditForm] = useState({
    department_id: '',
    position: '',
    salary: '',
    status: 'Active' as 'Active' | 'Inactive' | 'On Leave' | 'Terminated',
    gender: '',
    address: '',
    linkedin_url: '',
    twitter_url: '',
    instagram_url: '',
    employment_type: '',
    work_model: '',
  });
  
  // Initialize edit form when employee data is loaded
  useEffect(() => {
    if (selectedEmployee) {
      setEditForm({
        department_id: selectedEmployee.department_id?.toString() || '',
        position: selectedEmployee.position || '',
        salary: selectedEmployee.salary?.toString() || '',
        status: selectedEmployee.status,
        gender: selectedEmployee.gender || '',
        address: selectedEmployee.address || '',
        linkedin_url: selectedEmployee.linkedin_url || '',
        twitter_url: selectedEmployee.twitter_url || '',
        instagram_url: selectedEmployee.instagram_url || '',
        employment_type: selectedEmployee.employment_type || '',
        work_model: selectedEmployee.work_model || '',
      });
    }
  }, [selectedEmployee]);

  // Fetch employee data when component mounts. fetchedId records which id
  // the last finished fetch was for.
  const [fetchedId, setFetchedId] = useState<number | null>(null);
  useEffect(() => {
    if (!Number.isNaN(employeeId)) {
      dispatch(fetchEmployeeById(employeeId)).finally(() => setFetchedId(employeeId));
    }
  }, [employeeId, dispatch]);

  useEffect(() => {
    if (searchParams.get('edit') === '1' && selectedEmployee?.id === employeeId) {
      setShowEditDialog(true);
      router.replace(`/hr-manager/employees/${employeeId}`);
    }
  }, [searchParams, selectedEmployee?.id, employeeId, router]);

  // Handle loading state. Until this page's own fetch has finished, the store
  // may still hold nothing or a previously opened employee: show the loader
  // rather than "Employee Not Found" or someone else's details.
  const awaitingFetch = !Number.isNaN(employeeId) && fetchedId !== employeeId;
  if (isLoading || awaitingFetch) {
    return (
      <div className="container mx-auto p-6">
        <Card className="shadow-lg rounded-2xl">
          <CardContent className="p-6 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-gray-600">Loading employee details...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Handle error state
  if (error || !selectedEmployee || selectedEmployee.id !== employeeId) {
    return (
      <div className="container mx-auto p-6">
        <Card className="shadow-lg rounded-2xl">
          <CardContent className="p-6 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Employee Not Found</h2>
            <p className="text-gray-600 mb-4">{error || "The requested employee could not be found."}</p>
            <Button 
              onClick={() => router.back()}
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Go Back
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Handle edit employee
  const handleEditEmployee = async () => {
    if (!selectedEmployee) return;
    
    try {
      const updateData: any = {};
      
      if (editForm.department_id) {
        updateData.department_id = parseInt(editForm.department_id);
      }
      if (editForm.position) {
        updateData.position = editForm.position;
      }
      if (editForm.salary) {
        updateData.salary = parseFloat(editForm.salary);
      }
      if (editForm.status && editForm.status !== selectedEmployee.status) {
        updateData.status = editForm.status;
      }
      // Always send these so a cleared field is saved as empty (EMP-09)
      updateData.gender = editForm.gender;
      updateData.address = editForm.address;
      updateData.linkedin_url = editForm.linkedin_url;
      updateData.twitter_url = editForm.twitter_url;
      updateData.instagram_url = editForm.instagram_url;
      if (editForm.employment_type) updateData.employment_type = editForm.employment_type;
      if (editForm.work_model) updateData.work_model = editForm.work_model;
      
      await dispatch(updateEmployee({ id: selectedEmployee.id, data: updateData })).unwrap();
      
      // Refresh employee data
      await dispatch(fetchEmployeeById(employeeId));
      
      setShowEditDialog(false);
      setIsEditing(false);
      
      toast({
        title: "Employee Updated",
        description: "Employee details have been updated successfully.",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update employee",
        variant: "destructive",
      });
    }
  };

  // Handle delete employee
  const handleDeleteEmployee = async () => {
    if (!selectedEmployee) return;
    
    setIsDeleting(true);
    try {
      await dispatch(deleteEmployee(selectedEmployee.id)).unwrap();
      
      toast({
        title: "Employee Deleted",
        description: "Employee has been deleted successfully.",
      });
      
      // Navigate back to employee list
      const backRoute = user?.role === UserRole.ADMIN 
        ? '/admin/employees' 
        : '/hr-manager/employee-management';
      router.push(backRoute);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to delete employee",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
      setShowDeleteDialog(false);
    }
  };

  // Calculate leave summary
  const leaveSummary = {
    all: { taken: 0, total: 0 },
    annual: { taken: 0, total: 0 },
    casual: { taken: 0, total: 0 },
    sick: { taken: 0, total: 0 }
  };

  if (selectedEmployee.leave_balances && Array.isArray(selectedEmployee.leave_balances)) {
    selectedEmployee.leave_balances.forEach((bal: any) => {
      const type = bal.leave_types?.name?.toLowerCase() || '';
      const taken = bal.used || 0;
      const total = bal.total_allocated || 0;
      
      leaveSummary.all.taken += taken;
      leaveSummary.all.total += total;
      
      if (type.includes('annual')) {
        leaveSummary.annual.taken = taken;
        leaveSummary.annual.total = total;
      } else if (type.includes('casual')) {
        leaveSummary.casual.taken = taken;
        leaveSummary.casual.total = total;
      } else if (type.includes('sick')) {
        leaveSummary.sick.taken = taken;
        leaveSummary.sick.total = total;
      }
    });
  }

  // Calculate payroll summary
  const payrollItems: PayrollItem[] = [
    { item: "Base Salary", amount: selectedEmployee.salary || 0, type: "description" },
  ];

  if (selectedEmployee.employee_allowances && Array.isArray(selectedEmployee.employee_allowances)) {
    payrollItems.push({ item: "Allowances", type: "header" });
    selectedEmployee.employee_allowances.forEach((ea: any) => {
      payrollItems.push({
        item: ea.allowances?.name || "Allowance",
        amount: Number(ea.amount) || 0,
        type: "item"
      });
    });
  }

  const payrollTotal = payrollItems
    .filter(p => typeof p.amount === 'number')
    .reduce((sum, p) => sum + (p.amount || 0), 0);

  // Transform API response to match the expected format
  const employee: Employee = {
    id: selectedEmployee.id.toString(),
    name: selectedEmployee.name,
    email: selectedEmployee.email,
    phone: selectedEmployee.phone || "—",
    department: selectedEmployee.department,
    role: (selectedEmployee.position || selectedEmployee.role || "Employee") as string,
    manager: selectedEmployee.manager || "—",
    salary: selectedEmployee.salary ? `₨${selectedEmployee.salary.toLocaleString()}` : "—",
    status: selectedEmployee.status,
    hireDate: selectedEmployee.hireDate,
    avatar: selectedEmployee.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${selectedEmployee.name}`,
    address: selectedEmployee.address || "—",
    employmentType: selectedEmployee.employment_type || "—",
    workModel: workModelLabel(selectedEmployee.work_model),
    gender: selectedEmployee.gender || "—",
    dob: selectedEmployee.dob || "—",
    social: {
      linkedin: selectedEmployee.linkedin_url || "#",
      twitter: selectedEmployee.twitter_url || "#",
      instagram: selectedEmployee.instagram_url || "#"
    },
    leaves: leaveSummary,
    payroll: payrollItems,
    payrollTotal: payrollTotal
  };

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
          <Button
            variant="ghost"
            onClick={() => router.back()}
            className="hover:bg-[hsl(var(--primary))]/10 text-[hsl(var(--primary))]"
          >
            <ArrowLeft className="w-6 h-6" />
          </Button>
          <h1 className="text-2xl font-bold text-gray-900">Employee Details</h1>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setShowEditDialog(true)}
            className="hover:bg-[hsl(var(--primary))]/10 text-[hsl(var(--primary))] border-[hsl(var(--primary))]/30"
          >
            <Edit className="w-4 h-4 mr-2" />
            Edit Employee
          </Button>
          <Button
            variant="destructive"
            onClick={() => setShowDeleteDialog(true)}
            className="hover:bg-red-700"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Delete Employee
          </Button>
          <Button className="bg-[hsl(var(--primary))] text-white hover:bg-[hsl(var(--secondary))]">
            <Download className="w-4 h-4 mr-2" />
            Export Profile
          </Button>
        </div>
      </motion.div>

      {/* --- Main 3-Column Grid Layout --- */}
      {/* We use 7 columns for better balance: 2 (Sidebar) + 3 (Main) + 2 (Info) */}
      <div className="grid grid-cols-1 lg:grid-cols-7 gap-6 items-start">
        
        {/* --- Column 1: Sidebar --- */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="lg:col-span-2 space-y-6"
        >
          <EmployeeProfileCard employee={employee} />
          <ProbationCard employee={selectedEmployee} onChanged={() => dispatch(fetchEmployeeById(employeeId))} />
          <PersonalInfoCard employee={employee} />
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
              taken={employee.leaves.all.taken} 
              total={employee.leaves.all.total}
            />
            <LeaveKPICard 
              title="Annual Leaves" 
              taken={employee.leaves.annual.taken} 
              total={employee.leaves.annual.total} 
            />
            <LeaveKPICard 
              title="Casual Leaves" 
              taken={employee.leaves.casual.taken} 
              total={employee.leaves.casual.total} 
              unit="Hours"
            />
            <LeaveKPICard 
              title="Sick Leaves" 
              taken={employee.leaves.sick.taken} 
              total={employee.leaves.sick.total} 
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
          <PayrollSummaryCard payroll={employee.payroll} total={employee.payrollTotal ?? 0} />
          <BankDetailsCard employeeId={employeeId} />
          <PlaceholderCard title="Documents" icon={FileText} />
          <PlaceholderCard title="Internal Notes" icon={MessageSquare} />
        </motion.div>

      </div>

      {/* Edit Employee Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Employee</DialogTitle>
            <DialogDescription>
              Update employee information
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-4 max-h-[70vh] overflow-y-auto px-1">
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-gray-900 border-b pb-2">Employment Information</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit_department">Department</Label>
                  <select
                    id="edit_department"
                    className="w-full px-3 py-2 border border-input rounded-md bg-background"
                    value={editForm.department_id}
                    onChange={(e) => setEditForm({...editForm, department_id: e.target.value})}
                    disabled={isLoadingDepartments}
                  >
                    <option value="">Select a department</option>
                    {fetchedDepartments.map((dept) => (
                      <option key={dept.id} value={dept.id.toString()}>
                        {dept.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit_position">Position</Label>
                  <Input
                    id="edit_position"
                    value={editForm.position}
                    onChange={(e) => setEditForm({...editForm, position: e.target.value})}
                    placeholder="Position"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit_employment_type">Employment Type</Label>
                  <select
                    id="edit_employment_type"
                    className="w-full px-3 py-2 border border-input rounded-md bg-background"
                    value={editForm.employment_type}
                    onChange={(e) => setEditForm({...editForm, employment_type: e.target.value})}
                  >
                    <option value="Full-Time">Full-Time</option>
                    <option value="Part-Time">Part-Time</option>
                    <option value="Contract">Contract</option>
                    <option value="Internship">Internship</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit_work_model">Work Model</Label>
                  <select
                    id="edit_work_model"
                    className="w-full px-3 py-2 border border-input rounded-md bg-background"
                    value={editForm.work_model}
                    onChange={(e) => setEditForm({...editForm, work_model: e.target.value})}
                  >
                    <option value="" disabled>Select work model</option>
                    {WORK_MODEL_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit_salary">Salary</Label>
                  <Input
                    id="edit_salary"
                    type="number"
                    value={editForm.salary}
                    onChange={(e) => setEditForm({...editForm, salary: e.target.value})}
                    placeholder="Salary"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit_status">Status</Label>
                  <select
                    id="edit_status"
                    className="w-full px-3 py-2 border border-input rounded-md bg-background"
                    value={editForm.status}
                    onChange={(e) => setEditForm({...editForm, status: e.target.value as 'Active' | 'Inactive' | 'On Leave' | 'Terminated'})}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="On Leave">On Leave</option>
                    <option value="Terminated">Terminated</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-gray-900 border-b pb-2">Personal Information</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit_gender">Gender</Label>
                  <select
                    id="edit_gender"
                    className="w-full px-3 py-2 border border-input rounded-md bg-background"
                    value={editForm.gender}
                    onChange={(e) => setEditForm({...editForm, gender: e.target.value})}
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit_address">Address</Label>
                  <Input
                    id="edit_address"
                    value={editForm.address}
                    onChange={(e) => setEditForm({...editForm, address: e.target.value})}
                    placeholder="Address"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-gray-900 border-b pb-2">Social Media</h3>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit_linkedin">LinkedIn</Label>
                  <Input
                    id="edit_linkedin"
                    value={editForm.linkedin_url}
                    onChange={(e) => setEditForm({...editForm, linkedin_url: e.target.value})}
                    placeholder="LinkedIn URL"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit_twitter">Twitter</Label>
                  <Input
                    id="edit_twitter"
                    value={editForm.twitter_url}
                    onChange={(e) => setEditForm({...editForm, twitter_url: e.target.value})}
                    placeholder="Twitter URL"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit_instagram">Instagram</Label>
                  <Input
                    id="edit_instagram"
                    value={editForm.instagram_url}
                    onChange={(e) => setEditForm({...editForm, instagram_url: e.target.value})}
                    placeholder="Instagram URL"
                  />
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleEditEmployee} disabled={isLoading}>
              {isLoading ? 'Updating...' : 'Update Employee'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Employee Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Employee</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete {selectedEmployee?.name}? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)} disabled={isDeleting}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteEmployee} disabled={isDeleting}>
              {isDeleting ? 'Deleting...' : 'Delete Employee'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}