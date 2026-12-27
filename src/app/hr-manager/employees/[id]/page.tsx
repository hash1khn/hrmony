'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchEmployeeById, deleteEmployee } from '@/store/slices/employeesSlice';
import { fetchDepartments } from '@/store/slices/organizationSlice';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types/auth.types';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import BankDetailsCard from "@/components/employee/BankDetailsCard";
import EmployeeDocuments from "@/components/employee/EmployeeDocuments";
import { Badge } from "@/components/ui/badge";
import { employmentTypeLabel, workModelLabel } from "@/constants/employee.constant";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import ProbationCard from "@/components/employees/ProbationCard";
import EditEmployeeDialog from "@/components/employees/EditEmployeeDialog";
import { 
  ArrowLeft, 
  Edit, 
  Mail, 
  Phone, 
  MapPin, 
   
  Calendar, 
   
   
  User, 
   
   
  Linkedin, 
  Twitter, 
  Instagram, 
  FileText
} from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { formatPKR } from "@/lib/format-pkr";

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

interface SocialLink {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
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
  social: SocialLink[];
  leaves: Leaves;
  payroll: PayrollItem[];
  payrollTotal?: number;
}

// Mock data removed — all employee data is sourced from Redux (selectedEmployee)

// --- Column 1: Employee Profile Card ---
const EmployeeProfileCard = ({ employee }: { employee: Employee }) => (
  <Card className="rounded-xl overflow-hidden">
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
        <StatusBadge status={employee.status} />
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
    {employee.social.length > 0 && (
      <div className="flex gap-3 border-t px-6 py-5">
        {employee.social.map(({ label, href, icon: Icon }) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${employee.name} on ${label}`}
            className="flex h-11 w-11 items-center justify-center rounded-lg border text-muted-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
          </a>
        ))}
      </div>
    )}
  </Card>
);

// --- Column 1: Personal Info Card ---
const PersonalInfoCard = ({ employee }: { employee: Employee }) => (
  <Card>
    <CardHeader className="flex flex-row items-center justify-between">
      <CardTitle className="text-lg">Personal Info</CardTitle>
    </CardHeader>
    <CardContent className="space-y-5">
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center bg-primary/10 rounded-lg">
          <User className="w-5 h-5 text-primary" />
        </div>
        <div>
          <p className="text-xs text-gray-500">Gender</p>
          <p className="font-medium text-sm text-gray-800">{employee.gender}</p>
        </div>
      </div>
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center bg-primary/10 rounded-lg">
          <Calendar className="w-5 h-5 text-primary" />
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
        <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center bg-primary/10 rounded-lg">
          <Mail className="w-5 h-5 text-primary" />
        </div>
        <div>
          <p className="text-xs text-gray-500">Email Address</p>
          <p className="font-medium text-sm text-gray-800 break-all">{employee.email}</p>
        </div>
      </div>
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center bg-primary/10 rounded-lg">
          <Phone className="w-5 h-5 text-primary" />
        </div>
        <div>
          <p className="text-xs text-gray-500">Phone</p>
          <p className="font-medium text-sm text-gray-800">{employee.phone}</p>
        </div>
      </div>
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center bg-primary/10 rounded-lg">
          <MapPin className="w-5 h-5 text-primary" />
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
  <Card>
    <CardContent className="p-5">
      <p className="text-sm text-gray-500 mb-2">{title}</p>
      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-bold text-gray-900">{taken}</span>
        <span className="text-lg text-muted-foreground">/ {total}</span>
      </div>
      <p className="text-xs text-muted-foreground">{unit}</p>
      {/* You could add a progress bar here */}
    </CardContent>
  </Card>
);

// --- Column 3: Payroll Summary Card ---
const PayrollSummaryCard = ({ payroll, total }: { payroll: PayrollItem[]; total: number }) => (
  <Card>
    <CardHeader className="flex flex-row items-center justify-between">
      <CardTitle className="text-lg">Payroll Summary</CardTitle>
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
                {formatPKR(item.amount)}
              </span>
            </div>
          )
        })}
      </div>
      <div className="border-t border-gray-200 mt-5 pt-4 flex justify-between">
        <span className="font-semibold text-gray-800">Total Monthly Value</span>
        <span className="font-bold text-lg text-primary">{formatPKR(total)}</span>
      </div>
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
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  
  // Fetch departments from Redux
  const fetchedDepartments = useAppSelector((state) => state.organization.departments) ?? [];
  const isLoadingDepartments = useAppSelector((state) => state.organization.isLoading);

  useEffect(() => {
    dispatch(fetchDepartments({ page: 1, limit: 100 }));
  }, [dispatch]);
  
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
        <Card>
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
        <Card>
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
        ? '/admin/hr-management' 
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
    salary: selectedEmployee.salary ? formatPKR(selectedEmployee.salary) : "—",
    status: selectedEmployee.status,
    hireDate: selectedEmployee.hireDate,
    avatar: selectedEmployee.avatar || "",
    address: selectedEmployee.address || "—",
    employmentType: employmentTypeLabel(selectedEmployee.employment_type),
    workModel: workModelLabel(selectedEmployee.work_model),
    gender: selectedEmployee.gender || "—",
    dob: selectedEmployee.dob || "—",
    social: [
      { label: "LinkedIn", href: selectedEmployee.linkedin_url, icon: Linkedin },
      { label: "Twitter", href: selectedEmployee.twitter_url, icon: Twitter },
      { label: "Instagram", href: selectedEmployee.instagram_url, icon: Instagram },
    ].flatMap(({ label, href, icon }): SocialLink[] =>
      // People often save "linkedin.com/in/name"; without a scheme the link would open inside this app.
      href ? [{ label, icon, href: /^https?:\/\//i.test(href) ? href : `https://${href}` }] : [],
    ),
    leaves: leaveSummary,
    payroll: payrollItems,
    payrollTotal: payrollTotal
  };

  // --- Redesigned Page Layout ---
  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            onClick={() => router.back()}
            aria-label="Back"
            className="hover:bg-primary/10 text-primary"
          >
            <ArrowLeft className="w-6 h-6" aria-hidden="true" />
          </Button>
          <h1 className="text-2xl font-semibold text-foreground">Employee Details</h1>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setShowEditDialog(true)}
            className="hover:bg-primary/10 text-primary border-primary/30"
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
        </div>
      </div>

      {/* --- Main 3-Column Grid Layout --- */}
      {/* We use 7 columns for better balance: 2 (Sidebar) + 3 (Main) + 2 (Info) */}
      <div className="grid grid-cols-1 lg:grid-cols-7 gap-6 items-start">
        
        {/* --- Column 1: Sidebar --- */}
        <div
          className="lg:col-span-2 space-y-6"
        >
          <EmployeeProfileCard employee={employee} />
          <ProbationCard employee={selectedEmployee} onChanged={() => dispatch(fetchEmployeeById(employeeId))} />
          <PersonalInfoCard employee={employee} />
        </div>

        {/* --- Column 2: Main Content (Charts & KPIs) --- */}
        <div
          className="lg:col-span-3 space-y-6"
        >
          {/* Leave KPIs */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
            />
            <LeaveKPICard 
              title="Sick Leaves" 
              taken={employee.leaves.sick.taken} 
              total={employee.leaves.sick.total} 
            />
          </div>
          
        </div>

        {/* --- Column 3: Info & Logs --- */}
        <div
          className="lg:col-span-2 space-y-6"
        >
          <PayrollSummaryCard payroll={employee.payroll} total={employee.payrollTotal ?? 0} />
          <BankDetailsCard employeeId={employeeId} />
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary" />
                Documents
              </CardTitle>
            </CardHeader>
            <CardContent>
              <EmployeeDocuments employeeId={employeeId} hrView />
            </CardContent>
          </Card>
        </div>

      </div>

      <EditEmployeeDialog
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
        employee={selectedEmployee}
        departments={fetchedDepartments}
        departmentsLoading={isLoadingDepartments}
        onSaved={() => dispatch(fetchEmployeeById(employeeId))}
      />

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