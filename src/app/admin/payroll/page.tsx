"use client";

import React, { useState } from 'react';
import { motion } from "framer-motion";
import { 
  DollarSign,
  TrendingUp,
  TrendingDown,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Calendar,
  Download,
  Search,
  Filter,
  Eye,
  Edit,
  MoreHorizontal,
  User,
  Building2,
  CreditCard,
  FileText,
  ArrowRight,
  Sparkles,
  Plus,
  RefreshCw,
  Printer,
  BarChart3,
  Users
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types/auth.types';
import { useTheme } from '@/hooks/useTheme';
import { format } from 'date-fns';

type PayrollStatus = 'pending' | 'processed' | 'paid';

interface Payroll {
  id: number;
  employee_id: number; // References employees.user_id (integer) per schema
  // The following fields come from joins (employees -> users -> departments)
  employeeName: string; // From users.first_name + users.last_name
  department: string; // From departments.name via employees.department_id
  position: string; // From employees.position
  periodStart: string; // Maps to period_start (date)
  periodEnd: string; // Maps to period_end (date)
  grossSalary: number; // Maps to gross_salary (numeric)
  deductions: number; // Maps to deductions (numeric)
  netSalary: number; // Maps to net_salary (numeric)
  paidDate: string | null; // Maps to paid_date (date, nullable)
  status: PayrollStatus; // Maps to status (payroll_status enum: 'pending', 'processed', 'paid')
  avatar: string; // From users.image_url
}

export default function AdminPayroll() {
  const { user } = useAuth();
  const { theme, themeClasses, cssVariables } = useTheme();
  
  // Security: Only allow Admin access
  if (user?.role !== UserRole.ADMIN) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="p-8 text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h1>
          <p className="text-gray-600">You don't have permission to access this page.</p>
        </Card>
      </div>
    );
  }

  // State management
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [selectedPeriod, setSelectedPeriod] = useState<string>("all");
  const [selectedDepartment, setSelectedDepartment] = useState<string>("all");
  const [showPayrollModal, setShowPayrollModal] = useState(false);
  const [selectedPayroll, setSelectedPayroll] = useState<Payroll | null>(null);
  const [showProcessPayrollModal, setShowProcessPayrollModal] = useState(false);
  const { toast } = useToast();

  // Process Payroll Form State (aligned with schema)
  const [processPayrollForm, setProcessPayrollForm] = useState({
    employee_id: "",
    period_start: "",
    period_end: "",
    gross_salary: "",
    deductions: "",
    net_salary: "",
    paid_date: "",
    status: "pending" as PayrollStatus,
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Sample payroll data (aligned with schema: payrolls table)
  const payrollData: Payroll[] = [
    {
      id: 1,
      employee_id: 1, // References employees.user_id (integer)
      employeeName: "John Doe",
      department: "Engineering",
      position: "Senior Developer",
      periodStart: "2024-01-01",
      periodEnd: "2024-01-31",
      grossSalary: 8500,
      deductions: 1200,
      netSalary: 7300,
      paidDate: "2024-02-05",
      status: "paid",
      avatar: "https://api.dicebear.com/7.x/initials/svg?seed=John%20Doe"
    },
    {
      id: 2,
      employee_id: 2,
      employeeName: "Jane Smith",
      department: "Design",
      position: "UI/UX Designer",
      periodStart: "2024-01-01",
      periodEnd: "2024-01-31",
      grossSalary: 7200,
      deductions: 1050,
      netSalary: 6150,
      paidDate: "2024-02-05",
      status: "paid",
      avatar: "https://api.dicebear.com/7.x/initials/svg?seed=Jane%20Smith"
    },
    {
      id: 3,
      employee_id: 3,
      employeeName: "Bob Wilson",
      department: "Sales",
      position: "Sales Manager",
      periodStart: "2024-01-01",
      periodEnd: "2024-01-31",
      grossSalary: 6800,
      deductions: 980,
      netSalary: 5820,
      paidDate: null,
      status: "processed",
      avatar: "https://api.dicebear.com/7.x/initials/svg?seed=Bob%20Wilson"
    },
    {
      id: 4,
      employee_id: 4,
      employeeName: "Alice Brown",
      department: "Marketing",
      position: "Marketing Lead",
      periodStart: "2024-01-01",
      periodEnd: "2024-01-31",
      grossSalary: 7500,
      deductions: 1100,
      netSalary: 6400,
      paidDate: null,
      status: "pending",
      avatar: "https://api.dicebear.com/7.x/initials/svg?seed=Alice%20Brown"
    },
    {
      id: 5,
      employee_id: 5,
      employeeName: "David Lee",
      department: "Engineering",
      position: "Junior Developer",
      periodStart: "2024-01-01",
      periodEnd: "2024-01-31",
      grossSalary: 5500,
      deductions: 800,
      netSalary: 4700,
      paidDate: null,
      status: "pending",
      avatar: "https://api.dicebear.com/7.x/initials/svg?seed=David%20Lee"
    },
    {
      id: 6,
      employee_id: 6,
      employeeName: "Sarah Johnson",
      department: "HR",
      position: "HR Manager",
      periodStart: "2024-01-01",
      periodEnd: "2024-01-31",
      grossSalary: 9200,
      deductions: 1350,
      netSalary: 7850,
      paidDate: "2024-02-05",
      status: "paid",
      avatar: "https://api.dicebear.com/7.x/initials/svg?seed=Sarah%20Johnson"
    },
  ];

  // Calculate statistics
  const totalPayroll = payrollData.reduce((sum, p) => sum + p.netSalary, 0);
  const pendingPayroll = payrollData.filter(p => p.status === 'pending').reduce((sum, p) => sum + p.netSalary, 0);
  const processedPayroll = payrollData.filter(p => p.status === 'processed').reduce((sum, p) => sum + p.netSalary, 0);
  const paidPayroll = payrollData.filter(p => p.status === 'paid').reduce((sum, p) => sum + p.netSalary, 0);
  
  const stats = {
    totalPayroll,
    pendingPayroll,
    processedPayroll,
    paidPayroll,
    totalEmployees: payrollData.length,
    pendingCount: payrollData.filter(p => p.status === 'pending').length,
    processedCount: payrollData.filter(p => p.status === 'processed').length,
    paidCount: payrollData.filter(p => p.status === 'paid').length,
    avgSalary: Math.round(totalPayroll / payrollData.length),
    pendingPercentage: totalPayroll > 0 ? (pendingPayroll / totalPayroll) * 100 : 0,
    processedPercentage: totalPayroll > 0 ? (processedPayroll / totalPayroll) * 100 : 0,
    paidPercentage: totalPayroll > 0 ? (paidPayroll / totalPayroll) * 100 : 0,
  };

  // Get unique departments
  const departments = Array.from(new Set(payrollData.map(p => p.department)));

  // Sample employees list (in real app, fetch from API)
  const employees = [
    { id: 1, name: "John Doe", department: "Engineering", position: "Senior Developer" },
    { id: 2, name: "Jane Smith", department: "Design", position: "UI/UX Designer" },
    { id: 3, name: "Bob Wilson", department: "Sales", position: "Sales Manager" },
    { id: 4, name: "Alice Brown", department: "Marketing", position: "Marketing Lead" },
    { id: 5, name: "David Lee", department: "Engineering", position: "Junior Developer" },
    { id: 6, name: "Sarah Johnson", department: "HR", position: "HR Manager" },
  ];

  // Calculate net salary automatically
  const calculateNetSalary = () => {
    const gross = parseFloat(processPayrollForm.gross_salary) || 0;
    const deductions = parseFloat(processPayrollForm.deductions) || 0;
    const net = Math.max(0, gross - deductions);
    setProcessPayrollForm(prev => ({ ...prev, net_salary: net.toString() }));
  };

  // Handle form input changes
  const handleProcessPayrollChange = (field: string, value: string) => {
    setProcessPayrollForm(prev => ({ ...prev, [field]: value }));
    setFormErrors(prev => ({ ...prev, [field]: "" }));
    
    // Auto-calculate net salary when gross or deductions change
    if (field === "gross_salary" || field === "deductions") {
      setTimeout(() => {
        const gross = parseFloat(field === "gross_salary" ? value : processPayrollForm.gross_salary) || 0;
        const deductions = parseFloat(field === "deductions" ? value : processPayrollForm.deductions) || 0;
        const net = Math.max(0, gross - deductions);
        setProcessPayrollForm(prev => ({ ...prev, net_salary: net.toString() }));
      }, 0);
    }
  };

  // Validate form according to schema
  const validateProcessPayrollForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!processPayrollForm.employee_id) {
      errors.employee_id = "Employee is required";
    }

    if (!processPayrollForm.period_start) {
      errors.period_start = "Period start date is required";
    } else {
      const startDate = new Date(processPayrollForm.period_start);
      if (startDate > new Date()) {
        errors.period_start = "Period start date cannot be in the future";
      }
    }

    if (!processPayrollForm.period_end) {
      errors.period_end = "Period end date is required";
    } else {
      const endDate = new Date(processPayrollForm.period_end);
      const startDate = processPayrollForm.period_start ? new Date(processPayrollForm.period_start) : null;
      if (startDate && endDate < startDate) {
        errors.period_end = "Period end date must be after start date";
      }
    }

    const grossSalary = parseFloat(processPayrollForm.gross_salary);
    if (!processPayrollForm.gross_salary || isNaN(grossSalary)) {
      errors.gross_salary = "Gross salary is required";
    } else if (grossSalary < 0) {
      errors.gross_salary = "Gross salary must be greater than or equal to 0";
    }

    const deductions = parseFloat(processPayrollForm.deductions);
    if (!processPayrollForm.deductions || isNaN(deductions)) {
      errors.deductions = "Deductions are required";
    } else if (deductions < 0) {
      errors.deductions = "Deductions must be greater than or equal to 0";
    }

    const netSalary = parseFloat(processPayrollForm.net_salary);
    if (isNaN(netSalary) || netSalary < 0) {
      errors.net_salary = "Net salary must be calculated and greater than or equal to 0";
    }

    if (processPayrollForm.paid_date) {
      const paidDate = new Date(processPayrollForm.paid_date);
      if (isNaN(paidDate.getTime())) {
        errors.paid_date = "Invalid paid date format";
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle process payroll submission
  const handleProcessPayrollSubmit = () => {
    if (!validateProcessPayrollForm()) {
      toast({
        title: "Validation Error",
        description: "Please fix the errors in the form",
        variant: "destructive",
      });
      return;
    }

    // Here you would make an API call to create the payroll record
    // For now, just show success message
    toast({
      title: "Payroll Processed",
      description: `Payroll processed successfully for employee ID ${processPayrollForm.employee_id}`,
    });

    // Reset form and close modal
    setProcessPayrollForm({
      employee_id: "",
      period_start: "",
      period_end: "",
      gross_salary: "",
      deductions: "",
      net_salary: "",
      paid_date: "",
      status: "pending",
    });
    setFormErrors({});
    setShowProcessPayrollModal(false);
  };

  // Reset form when modal closes
  const handleCloseProcessPayrollModal = () => {
    setProcessPayrollForm({
      employee_id: "",
      period_start: "",
      period_end: "",
      gross_salary: "",
      deductions: "",
      net_salary: "",
      paid_date: "",
      status: "pending",
    });
    setFormErrors({});
    setShowProcessPayrollModal(false);
  };

  // Filter payroll data
  const filteredPayroll = payrollData.filter(payroll => {
    const matchesSearch = 
      payroll.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payroll.employee_id.toString().includes(searchTerm.toLowerCase()) ||
      payroll.department.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = selectedStatus === "all" || payroll.status === selectedStatus;
    const matchesDepartment = selectedDepartment === "all" || payroll.department === selectedDepartment;
    
    return matchesSearch && matchesStatus && matchesDepartment;
  });

  const getStatusBadge = (status: PayrollStatus) => {
    switch (status) {
      case 'paid':
        return (
          <Badge className="bg-green-100 text-green-800 hover:bg-green-100 dark:bg-green-900/30 dark:text-green-400">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            Paid
          </Badge>
        );
      case 'processed':
        return (
          <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400">
            <Clock className="w-3 h-3 mr-1" />
            Processed
          </Badge>
        );
      case 'pending':
        return (
          <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100 dark:bg-yellow-900/30 dark:text-yellow-400">
            <AlertCircle className="w-3 h-3 mr-1" />
            Pending
          </Badge>
        );
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const handleViewPayroll = (payroll: Payroll) => {
    setSelectedPayroll(payroll);
    setShowPayrollModal(true);
  };

  return (
    <div className="space-y-8" style={cssVariables}>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-center gap-3 mb-2">
            <div className={`w-12 h-12 ${theme.primary} rounded-xl flex items-center justify-center`}>
              <DollarSign className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className={`text-3xl font-bold ${themeClasses.primaryText}`}>
                Payroll Management
              </h1>
              <p className="text-foreground/70 mt-1">
                Comprehensive payroll oversight and administration
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="flex items-center gap-2"
        >
          <Button variant="outline" size="sm">
            <BarChart3 className="w-4 h-4 mr-2" />
            Analytics
          </Button>
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button variant="outline" size="sm">
            <Printer className="w-4 h-4 mr-2" />
            Print
          </Button>
          <Button 
            className={theme.primary} 
            size="sm"
            onClick={() => setShowProcessPayrollModal(true)}
          >
            <Plus className="w-4 h-4 mr-2" />
            Process Payroll
          </Button>
        </motion.div>
      </div>

      {/* Enhanced Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Payroll Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          whileHover={{ y: -4 }}
        >
          <Card className={`group relative overflow-hidden frosted-glass ${themeClasses.gradientCard} border-l-4 border-l-current hover:shadow-2xl transition-all duration-300`}>
            <div className={`absolute inset-0 ${theme.primary} opacity-0 group-hover:opacity-5 transition-opacity duration-300`} />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-semibold uppercase tracking-wide text-foreground/80">
                Total Payroll
              </CardTitle>
              <div className={`w-12 h-12 ${theme.primary} rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                <DollarSign className="w-6 h-6 text-white" />
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-baseline gap-2">
                <div className="text-3xl font-bold tracking-tight">{formatCurrency(stats.totalPayroll)}</div>
              </div>
              <div className="flex items-center justify-between pt-2 border-t">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium text-foreground/70">
                    {stats.totalEmployees} employees
                  </span>
                </div>
                <div className="flex items-center gap-1 text-xs font-semibold text-green-600 dark:text-green-400">
                  <TrendingUp className="w-3 h-3" />
                  <span>100%</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Pending Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          whileHover={{ y: -4 }}
        >
          <Card className="group relative overflow-hidden hover:shadow-2xl transition-all duration-300 border-l-4 border-l-yellow-500 bg-gradient-to-br from-yellow-50 to-yellow-100/50 dark:from-yellow-950/20 dark:to-yellow-900/10">
            <div className="absolute inset-0 bg-yellow-500 opacity-0 group-hover:opacity-5 transition-opacity duration-300" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-semibold uppercase tracking-wide text-yellow-700 dark:text-yellow-400">
                Pending
              </CardTitle>
              <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                <AlertCircle className="w-6 h-6 text-white" />
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-baseline gap-2">
                <div className="text-3xl font-bold tracking-tight text-yellow-700 dark:text-yellow-400">
                  {formatCurrency(stats.pendingPayroll)}
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-yellow-600 dark:text-yellow-500 font-medium">
                    {stats.pendingCount} payments
                  </span>
                  <span className="font-semibold text-yellow-700 dark:text-yellow-400">
                    {stats.pendingPercentage.toFixed(1)}%
                  </span>
                </div>
                <div className="w-full bg-yellow-200/50 dark:bg-yellow-900/30 rounded-full h-2 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${stats.pendingPercentage}%` }}
                    transition={{ duration: 1, delay: 0.5 }}
                    className="h-full bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-full"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Processed Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          whileHover={{ y: -4 }}
        >
          <Card className="group relative overflow-hidden hover:shadow-2xl transition-all duration-300 border-l-4 border-l-blue-500 bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-950/20 dark:to-blue-900/10">
            <div className="absolute inset-0 bg-blue-500 opacity-0 group-hover:opacity-5 transition-opacity duration-300" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-semibold uppercase tracking-wide text-blue-700 dark:text-blue-400">
                Processed
              </CardTitle>
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                <Clock className="w-6 h-6 text-white" />
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-baseline gap-2">
                <div className="text-3xl font-bold tracking-tight text-blue-700 dark:text-blue-400">
                  {formatCurrency(stats.processedPayroll)}
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-blue-600 dark:text-blue-500 font-medium">
                    {stats.processedCount} ready
                  </span>
                  <span className="font-semibold text-blue-700 dark:text-blue-400">
                    {stats.processedPercentage.toFixed(1)}%
                  </span>
                </div>
                <div className="w-full bg-blue-200/50 dark:bg-blue-900/30 rounded-full h-2 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${stats.processedPercentage}%` }}
                    transition={{ duration: 1, delay: 0.6 }}
                    className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Paid Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          whileHover={{ y: -4 }}
        >
          <Card className="group relative overflow-hidden hover:shadow-2xl transition-all duration-300 border-l-4 border-l-green-500 bg-gradient-to-br from-green-50 to-green-100/50 dark:from-green-950/20 dark:to-green-900/10">
            <div className="absolute inset-0 bg-green-500 opacity-0 group-hover:opacity-5 transition-opacity duration-300" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-semibold uppercase tracking-wide text-green-700 dark:text-green-400">
                Paid
              </CardTitle>
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                <CheckCircle2 className="w-6 h-6 text-white" />
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-baseline gap-2">
                <div className="text-3xl font-bold tracking-tight text-green-700 dark:text-green-400">
                  {formatCurrency(stats.paidPayroll)}
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-green-600 dark:text-green-500 font-medium">
                    {stats.paidCount} completed
                  </span>
                  <span className="font-semibold text-green-700 dark:text-green-400">
                    {stats.paidPercentage.toFixed(1)}%
                  </span>
                </div>
                <div className="w-full bg-green-200/50 dark:bg-green-900/30 rounded-full h-2 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${stats.paidPercentage}%` }}
                    transition={{ duration: 1, delay: 0.7 }}
                    className="h-full bg-gradient-to-r from-green-500 to-green-600 rounded-full"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Additional Admin Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="frosted-glass hover:shadow-xl transition-all duration-300">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Average Salary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{formatCurrency(stats.avgSalary)}</div>
            <p className="text-sm text-muted-foreground mt-2">
              Per employee per month
            </p>
          </CardContent>
        </Card>

        <Card className="frosted-glass hover:shadow-xl transition-all duration-300">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Department Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {departments.slice(0, 3).map(dept => {
                const deptCount = payrollData.filter(p => p.department === dept).length;
                const deptTotal = payrollData.filter(p => p.department === dept).reduce((sum, p) => sum + p.netSalary, 0);
                return (
                  <div key={dept} className="flex items-center justify-between">
                    <span className="text-sm font-medium">{dept}</span>
                    <div className="text-right">
                      <div className="text-sm font-bold">{formatCurrency(deptTotal)}</div>
                      <div className="text-xs text-muted-foreground">{deptCount} employees</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card className="frosted-glass">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search by employee name, ID, or department..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
              <SelectTrigger className="w-full md:w-[180px]">
                <Building2 className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Department" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Departments</SelectItem>
                {departments.map(dept => (
                  <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger className="w-full md:w-[180px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="processed">Processed</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
              </SelectContent>
            </Select>
            <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
              <SelectTrigger className="w-full md:w-[180px]">
                <Calendar className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Select period" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Periods</SelectItem>
                <SelectItem value="current">Current Month</SelectItem>
                <SelectItem value="last">Last Month</SelectItem>
                <SelectItem value="quarter">This Quarter</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Payroll Table */}
      <Card className="frosted-glass overflow-hidden">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Payroll Records</CardTitle>
              <CardDescription>
                {filteredPayroll.length} payroll record{filteredPayroll.length !== 1 ? 's' : ''} found
              </CardDescription>
            </div>
            <Button variant="outline" size="sm">
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Employee</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Period</TableHead>
                  <TableHead className="text-right">Gross Salary</TableHead>
                  <TableHead className="text-right">Deductions</TableHead>
                  <TableHead className="text-right">Net Salary</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Paid Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPayroll.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                      No payroll records found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredPayroll.map((payroll, index) => (
                    <motion.tr
                      key={payroll.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="hover:bg-muted/50 transition-colors"
                    >
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="w-10 h-10">
                            <AvatarImage src={payroll.avatar} alt={payroll.employeeName} />
                            <AvatarFallback>{payroll.employeeName.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium">{payroll.employeeName}</div>
                            <div className="text-sm text-muted-foreground">ID: {payroll.employee_id}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{payroll.department}</div>
                          <div className="text-sm text-muted-foreground">{payroll.position}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div>{format(new Date(payroll.periodStart), 'MMM dd')}</div>
                          <div className="text-muted-foreground">to {format(new Date(payroll.periodEnd), 'MMM dd, yyyy')}</div>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        {formatCurrency(payroll.grossSalary)}
                      </TableCell>
                      <TableCell className="text-right text-red-600 dark:text-red-400">
                        -{formatCurrency(payroll.deductions)}
                      </TableCell>
                      <TableCell className="text-right font-bold text-lg">
                        {formatCurrency(payroll.netSalary)}
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(payroll.status)}
                      </TableCell>
                      <TableCell>
                        {payroll.paidDate ? (
                          <div className="text-sm">
                            {format(new Date(payroll.paidDate), 'MMM dd, yyyy')}
                          </div>
                        ) : (
                          <span className="text-muted-foreground text-sm">-</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleViewPayroll(payroll)}>
                              <Eye className="w-4 h-4 mr-2" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Edit className="w-4 h-4 mr-2" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>
                              <FileText className="w-4 h-4 mr-2" />
                              Generate Payslip
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Download className="w-4 h-4 mr-2" />
                              Download PDF
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </motion.tr>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Payroll Detail Modal */}
      <Dialog open={showPayrollModal} onOpenChange={setShowPayrollModal}>
        <DialogContent className="max-w-2xl">
          {selectedPayroll && (
            <>
              <DialogHeader>
                <DialogTitle>Payroll Details</DialogTitle>
                <DialogDescription>
                  Complete payroll information for {selectedPayroll.employeeName}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-6 mt-4">
                <div className="flex items-center gap-4 pb-4 border-b">
                  <Avatar className="w-16 h-16">
                    <AvatarImage src={selectedPayroll.avatar} alt={selectedPayroll.employeeName} />
                    <AvatarFallback>{selectedPayroll.employeeName.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="text-xl font-bold">{selectedPayroll.employeeName}</h3>
                    <p className="text-muted-foreground">{selectedPayroll.position}</p>
                    <p className="text-sm text-muted-foreground">{selectedPayroll.department}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Period</label>
                    <p className="text-base font-medium">
                      {format(new Date(selectedPayroll.periodStart), 'MMM dd, yyyy')} - {format(new Date(selectedPayroll.periodEnd), 'MMM dd, yyyy')}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Status</label>
                    <div className="mt-1">{getStatusBadge(selectedPayroll.status)}</div>
                  </div>
                </div>

                <div className="space-y-3 pt-4 border-t">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Gross Salary</span>
                    <span className="font-semibold text-lg">{formatCurrency(selectedPayroll.grossSalary)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Deductions</span>
                    <span className="font-semibold text-red-600 dark:text-red-400">-{formatCurrency(selectedPayroll.deductions)}</span>
                  </div>
                  <div className="flex justify-between items-center pt-3 border-t">
                    <span className="font-bold text-lg">Net Salary</span>
                    <span className="font-bold text-2xl text-primary">{formatCurrency(selectedPayroll.netSalary)}</span>
                  </div>
                </div>

                {selectedPayroll.paidDate && (
                  <div className="pt-4 border-t">
                    <label className="text-sm font-medium text-muted-foreground">Paid Date</label>
                    <p className="text-base font-medium">
                      {format(new Date(selectedPayroll.paidDate), 'MMMM dd, yyyy')}
                    </p>
                  </div>
                )}

                <div className="flex gap-2 pt-4">
                  <Button variant="outline" className="flex-1">
                    <FileText className="w-4 h-4 mr-2" />
                    Generate Payslip
                  </Button>
                  <Button variant="outline" className="flex-1">
                    <Download className="w-4 h-4 mr-2" />
                    Download PDF
                  </Button>
                  {selectedPayroll.status === 'processed' && (
                    <Button className={`flex-1 ${theme.primary}`}>
                      <CreditCard className="w-4 h-4 mr-2" />
                      Mark as Paid
                    </Button>
                  )}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Process Payroll Modal */}
      <Dialog open={showProcessPayrollModal} onOpenChange={handleCloseProcessPayrollModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Process Payroll</DialogTitle>
            <DialogDescription>
              Create a new payroll record for an employee
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Employee Selection */}
            <div className="space-y-2">
              <Label htmlFor="employee_id">
                Employee <span className="text-red-500">*</span>
              </Label>
              <Select
                value={processPayrollForm.employee_id}
                onValueChange={(value) => handleProcessPayrollChange("employee_id", value)}
              >
                <SelectTrigger className={formErrors.employee_id ? "border-red-500" : ""}>
                  <SelectValue placeholder="Select an employee" />
                </SelectTrigger>
                <SelectContent>
                  {employees.map((emp) => (
                    <SelectItem key={emp.id} value={emp.id.toString()}>
                      <div className="flex flex-col">
                        <span className="font-medium">{emp.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {emp.department} • {emp.position}
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {formErrors.employee_id && (
                <p className="text-sm text-red-500">{formErrors.employee_id}</p>
              )}
            </div>

            {/* Period Dates */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="period_start">
                  Start Date <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="period_start"
                  type="date"
                  value={processPayrollForm.period_start}
                  onChange={(e) => handleProcessPayrollChange("period_start", e.target.value)}
                  max={new Date().toISOString().split("T")[0]}
                  className={formErrors.period_start ? "border-red-500" : ""}
                />
                {formErrors.period_start && (
                  <p className="text-sm text-red-500">{formErrors.period_start}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="period_end">
                  End Date <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="period_end"
                  type="date"
                  value={processPayrollForm.period_end}
                  onChange={(e) => handleProcessPayrollChange("period_end", e.target.value)}
                  min={processPayrollForm.period_start || undefined}
                  max={new Date().toISOString().split("T")[0]}
                  className={formErrors.period_end ? "border-red-500" : ""}
                />
                {formErrors.period_end && (
                  <p className="text-sm text-red-500">{formErrors.period_end}</p>
                )}
              </div>
            </div>

            {/* Salary Information */}
            <div className="space-y-4 pt-2 border-t">
              <div className="space-y-2">
                <Label htmlFor="gross_salary">
                  Gross Salary <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">$</span>
                  <Input
                    id="gross_salary"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    value={processPayrollForm.gross_salary}
                    onChange={(e) => handleProcessPayrollChange("gross_salary", e.target.value)}
                    className={`pl-8 ${formErrors.gross_salary ? "border-red-500" : ""}`}
                  />
                </div>
                {formErrors.gross_salary && (
                  <p className="text-sm text-red-500">{formErrors.gross_salary}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="deductions">
                  Deductions <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">$</span>
                  <Input
                    id="deductions"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    value={processPayrollForm.deductions}
                    onChange={(e) => handleProcessPayrollChange("deductions", e.target.value)}
                    className={`pl-8 ${formErrors.deductions ? "border-red-500" : ""}`}
                  />
                </div>
                {formErrors.deductions && (
                  <p className="text-sm text-red-500">{formErrors.deductions}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="net_salary">
                  Net Salary <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">$</span>
                  <Input
                    id="net_salary"
                    type="number"
                    step="0.01"
                    min="0"
                    value={processPayrollForm.net_salary}
                    readOnly
                    className="pl-8 bg-muted font-semibold"
                  />
                </div>
                {formErrors.net_salary && (
                  <p className="text-sm text-red-500">{formErrors.net_salary}</p>
                )}
              </div>
            </div>

            {/* Additional Information */}
            <div className="grid grid-cols-2 gap-4 pt-2 border-t">
              <div className="space-y-2">
                <Label htmlFor="paid_date">Paid Date</Label>
                <Input
                  id="paid_date"
                  type="date"
                  value={processPayrollForm.paid_date}
                  onChange={(e) => handleProcessPayrollChange("paid_date", e.target.value)}
                  max={new Date().toISOString().split("T")[0]}
                  className={formErrors.paid_date ? "border-red-500" : ""}
                />
                {formErrors.paid_date && (
                  <p className="text-sm text-red-500">{formErrors.paid_date}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={processPayrollForm.status}
                  onValueChange={(value) => handleProcessPayrollChange("status", value as PayrollStatus)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="processed">Processed</SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={handleCloseProcessPayrollModal}>
              Cancel
            </Button>
            <Button 
              className={theme.primary} 
              onClick={handleProcessPayrollSubmit}
            >
              Process Payroll
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
