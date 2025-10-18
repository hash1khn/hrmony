"use client";

import React, { useState, useEffect } from 'react';
import { Building2, Users, Clock, Plus, Edit, Trash2, Save, Upload, AlertTriangle, Calculator, Calendar, Settings, Search, Filter, MoreHorizontal, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/components/ui/use-toast';
import { useDepartments } from '@/hooks/useDepartments';
import { Department, CreateDepartmentDto, UpdateDepartmentDto } from '@/types/department.types';

export default function OrganizationSetup() {
  const { toast } = useToast();
  const [companyProfile, setCompanyProfile] = useState({
    name: 'Acme Corporation',
    logo: '',
    address: '123 Business St, City, State 12345',
    phone: '+1 (555) 123-4567',
    email: 'contact@acme.com',
    website: 'www.acme.com'
  });

  // Department API integration
  const {
    departments = [],
    isLoading: departmentsLoading,
    error: departmentsError,
    createDepartment,
    updateDepartment,
    deleteDepartment,
  } = useDepartments({ page: 1, limit: 50 });

  const [leavePolicies, setLeavePolicies] = useState([
    { id: 1, name: 'Annual Leave', days: 21, carryOver: 5, description: 'Annual vacation leave' },
    { id: 2, name: 'Sick Leave', days: 10, carryOver: 0, description: 'Medical and health leave' },
    { id: 3, name: 'Personal Leave', days: 5, carryOver: 0, description: 'Personal and emergency leave' },
    { id: 4, name: 'Maternity Leave', days: 90, carryOver: 0, description: 'Maternity and paternity leave' }
  ]);

  const [penalties, setPenalties] = useState([
    { id: 1, type: 'Late Arrival', occurrences: 3, deduction: 1, description: '3 late arrivals = 1 day salary deduction' },
    { id: 2, type: 'Half Day', occurrences: 2, deduction: 1, description: '2 half-days = 1 day salary deduction' },
    { id: 3, type: 'Absence', occurrences: 1, deduction: 1, description: '1 absence = 1 day salary deduction' }
  ]);

  const [taxSlabs, setTaxSlabs] = useState([
    { id: 1, name: 'Income Tax - 0-50000', minAmount: 0, maxAmount: 50000, percentage: 0, description: 'No tax for income up to 50,000' },
    { id: 2, name: 'Income Tax - 50001-100000', minAmount: 50001, maxAmount: 100000, percentage: 10, description: '10% tax for income 50,001-100,000' },
    { id: 3, name: 'Income Tax - 100001+', minAmount: 100001, maxAmount: null, percentage: 20, description: '20% tax for income above 100,000' }
  ]);

  const [departmentShifts, setDepartmentShifts] = useState([
    { id: 1, department: 'Sales', shiftName: 'Morning Shift', startTime: '09:00', endTime: '18:00', workDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] },
    { id: 2, department: 'Sales', shiftName: 'Afternoon Shift', startTime: '12:00', endTime: '21:00', workDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] },
    { id: 3, department: 'Sales', shiftName: 'Evening Shift', startTime: '18:00', endTime: '03:00', workDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] },
    { id: 4, department: 'Sales', shiftName: 'Night Shift', startTime: '21:00', endTime: '06:00', workDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] },
    { id: 5, department: 'Engineering', shiftName: 'Standard Shift', startTime: '09:00', endTime: '17:00', workDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] },
    { id: 6, department: 'Customer Support', shiftName: '24/7 Shift', startTime: '00:00', endTime: '23:59', workDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] }
  ]);


  const [newLeavePolicy, setNewLeavePolicy] = useState({ name: '', days: '', carryOver: '', description: '' });
  const [newPenalty, setNewPenalty] = useState({ type: '', occurrences: '', deduction: '', description: '' });
  const [newTaxSlab, setNewTaxSlab] = useState({ name: '', minAmount: '', maxAmount: '', percentage: '', description: '' });
  const [workingHours, setWorkingHours] = useState({
    startTime: '09:00',
    endTime: '17:00',
    workDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    timezone: 'UTC+3'
  });

  const [newShift, setNewShift] = useState({ department: '', shiftName: '', startTime: '', endTime: '', workDays: [] as string[] });

  // Department modal states
  const [showAddDepartment, setShowAddDepartment] = useState(false);
  const [showEditDepartment, setShowEditDepartment] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState<Department | null>(null);
  const [departmentForm, setDepartmentForm] = useState({ name: '', description: '' });


  const handleAddDepartment = async () => {
    if (departmentForm.name.trim()) {
      try {
        const departmentData: CreateDepartmentDto = {
          name: departmentForm.name,
          description: departmentForm.description || undefined,
        };
        
        await createDepartment(departmentData);
        setDepartmentForm({ name: '', description: '' });
        setShowAddDepartment(false);
        toast({
          title: "Department Added",
          description: `${departmentForm.name} department has been created successfully.`,
        });
      } catch (error) {
        toast({
          title: "Error",
          description: error instanceof Error ? error.message : "Failed to create department",
        });
      }
    } else {
      toast({
        title: "Error",
        description: "Please enter a department name.",
      });
    }
  };

  const handleEditDepartment = (department: Department) => {
    setEditingDepartment(department);
    setDepartmentForm({
      name: department.name,
      description: department.description || ''
    });
    setShowEditDepartment(true);
  };

  const handleUpdateDepartment = async () => {
    if (departmentForm.name.trim() && editingDepartment) {
      try {
        const updateData: UpdateDepartmentDto = {
          name: departmentForm.name,
          description: departmentForm.description || undefined,
        };
        
        await updateDepartment(editingDepartment.id, updateData);
        setShowEditDepartment(false);
        setEditingDepartment(null);
        setDepartmentForm({ name: '', description: '' });
        toast({
          title: "Department Updated",
          description: `${departmentForm.name} department has been updated successfully.`,
        });
      } catch (error) {
        toast({
          title: "Error",
          description: error instanceof Error ? error.message : "Failed to update department",
        });
      }
    } else {
      toast({
        title: "Error",
        description: "Please enter a department name.",
      });
    }
  };

  const handleDeleteDepartment = async (departmentId: number) => {
    const department = departments.find(dept => dept.id === departmentId);
    if (department) {
      try {
        await deleteDepartment(departmentId);
        toast({
          title: "Department Deleted",
          description: `${department.name} department has been removed.`,
        });
      } catch (error) {
        toast({
          title: "Error",
          description: error instanceof Error ? error.message : "Failed to delete department",
        });
      }
    }
  };

  const addLeavePolicy = () => {
    if (newLeavePolicy.name && newLeavePolicy.days) {
      const policy = {
        id: leavePolicies.length + 1,
        name: newLeavePolicy.name,
        days: parseInt(newLeavePolicy.days),
        carryOver: parseInt(newLeavePolicy.carryOver) || 0,
        description: newLeavePolicy.description
      };
      setLeavePolicies([...leavePolicies, policy]);
      setNewLeavePolicy({ name: '', days: '', carryOver: '', description: '' });
      toast({
        title: "Leave Policy Added",
        description: `${newLeavePolicy.name} policy has been created successfully.`,
      });
    } else {
      toast({
        title: "Error",
        description: "Please enter policy name and days.",
      });
    }
  };


  const addPenalty = () => {
    if (newPenalty.type && newPenalty.occurrences && newPenalty.deduction) {
      const penalty = {
        id: penalties.length + 1,
        type: newPenalty.type,
        occurrences: parseInt(newPenalty.occurrences),
        deduction: parseInt(newPenalty.deduction),
        description: newPenalty.description || `${newPenalty.occurrences} ${newPenalty.type.toLowerCase()} = ${newPenalty.deduction} day salary deduction`
      };
      setPenalties([...penalties, penalty]);
      setNewPenalty({ type: '', occurrences: '', deduction: '', description: '' });
      toast({
        title: "Penalty Rule Added",
        description: `${newPenalty.type} penalty rule has been created successfully.`,
      });
    } else {
      toast({
        title: "Error",
        description: "Please fill in all required fields.",
      });
    }
  };

  const addTaxSlab = () => {
    if (newTaxSlab.name && newTaxSlab.minAmount && newTaxSlab.percentage) {
      const taxSlab = {
        id: taxSlabs.length + 1,
        name: newTaxSlab.name,
        minAmount: parseInt(newTaxSlab.minAmount),
        maxAmount: newTaxSlab.maxAmount ? parseInt(newTaxSlab.maxAmount) : null,
        percentage: parseFloat(newTaxSlab.percentage),
        description: newTaxSlab.description
      };
      setTaxSlabs([...taxSlabs, taxSlab]);
      setNewTaxSlab({ name: '', minAmount: '', maxAmount: '', percentage: '', description: '' });
      toast({
        title: "Tax Slab Added",
        description: `${newTaxSlab.name} tax slab has been created successfully.`,
      });
    } else {
      toast({
        title: "Error",
        description: "Please fill in all required fields.",
      });
    }
  };

  const addShift = () => {
    if (newShift.department && newShift.shiftName && newShift.startTime && newShift.endTime) {
      const shift = {
        id: departmentShifts.length + 1,
        department: newShift.department,
        shiftName: newShift.shiftName,
        startTime: newShift.startTime,
        endTime: newShift.endTime,
        workDays: newShift.workDays
      };
      setDepartmentShifts([...departmentShifts, shift]);
      setNewShift({ department: '', shiftName: '', startTime: '', endTime: '', workDays: [] });
      toast({
        title: "Shift Added",
        description: `${newShift.shiftName} shift has been created for ${newShift.department} department.`,
      });
    } else {
      toast({
        title: "Error",
        description: "Please fill in all required fields.",
      });
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Organization Setup</h1>
          <p className="text-foreground/70 mt-2">Configure your company profile, departments, and policies</p>
        </div>
        <Button className="bg-primary hover:bg-primary/90">
          <Save className="w-4 h-4 mr-2" />
          Save All Changes
        </Button>
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="profile">Company Profile</TabsTrigger>
          <TabsTrigger value="departments">Departments</TabsTrigger>
          <TabsTrigger value="leave-policies">Leave Policies</TabsTrigger>
          <TabsTrigger value="penalties">Penalties</TabsTrigger>
          <TabsTrigger value="tax-slabs">Tax Slabs</TabsTrigger>
          <TabsTrigger value="working-hours">Working Hours</TabsTrigger>
          <TabsTrigger value="shifts">Shifts</TabsTrigger>
        </TabsList>

        {/* Company Profile Tab */}
        <TabsContent value="profile" className="space-y-6">
          <Card className="frosted-glass">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="w-5 h-5" />
                Company Profile
              </CardTitle>
              <CardDescription>Basic company information and branding</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="company-name">Company Name</Label>
                  <Input
                    id="company-name"
                    value={companyProfile.name}
                    onChange={(e) => setCompanyProfile({...companyProfile, name: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="company-email">Email</Label>
                  <Input
                    id="company-email"
                    type="email"
                    value={companyProfile.email}
                    onChange={(e) => setCompanyProfile({...companyProfile, email: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="company-phone">Phone</Label>
                  <Input
                    id="company-phone"
                    value={companyProfile.phone}
                    onChange={(e) => setCompanyProfile({...companyProfile, phone: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="company-website">Website</Label>
                  <Input
                    id="company-website"
                    value={companyProfile.website}
                    onChange={(e) => setCompanyProfile({...companyProfile, website: e.target.value})}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="company-address">Address</Label>
                <Input
                  id="company-address"
                  value={companyProfile.address}
                  onChange={(e) => setCompanyProfile({...companyProfile, address: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="company-logo">Company Logo</Label>
                <div className="flex items-center gap-4">
                  <Input
                    id="company-logo"
                    type="file"
                    accept="image/*"
                    className="flex-1"
                  />
                  <Button variant="outline">
                    <Upload className="w-4 h-4 mr-2" />
                    Upload
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Departments Tab */}
        <TabsContent value="departments" className="space-y-6">
          <Card className="frosted-glass">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Departments
              </CardTitle>
              <CardDescription>Manage company departments and their managers</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="flex justify-end">
                  <Button onClick={() => setShowAddDepartment(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Department
                  </Button>
                </div>
                
                {departmentsError && (
                  <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      {departmentsError}
                    </AlertDescription>
                  </Alert>
                )}
                
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Department</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Employees</TableHead>
                        <TableHead>Jobs</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {departmentsLoading ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-8">
                            <div className="flex items-center justify-center gap-2">
                              <Loader2 className="w-4 h-4 animate-spin" />
                              Loading departments...
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : (departments || []).length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-8">
                            <div className="flex flex-col items-center gap-2">
                              <Users className="w-8 h-8 text-muted-foreground" />
                              <p className="text-muted-foreground">No departments found</p>
                              <p className="text-sm text-muted-foreground">Create your first department to get started</p>
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : (
                        (departments || []).map((dept) => (
                          <TableRow key={dept.id}>
                            <TableCell className="font-medium">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
                                  <Users className="w-4 h-4 text-primary" />
                                </div>
                                <div>
                                  <div className="font-medium">{dept.name}</div>
                                  <div className="text-sm text-muted-foreground">
                                    Created {new Date(dept.created_at).toLocaleDateString()}
                                  </div>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="max-w-xs truncate">
                                {dept.description || 'No description'}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="secondary">
                                {dept._count?.employees || 0} employees
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">
                                {dept._count?.jobs || 0} jobs
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" className="h-8 w-8 p-0">
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem onClick={() => handleEditDepartment(dept)}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Edit Department
                                  </DropdownMenuItem>
                                  <DropdownMenuItem 
                                    onClick={() => handleDeleteDepartment(dept.id)}
                                    className="text-red-600"
                                  >
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Delete Department
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Leave Policies Tab */}
        <TabsContent value="leave-policies" className="space-y-6">
          <Card className="frosted-glass">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Leave Policies
              </CardTitle>
              <CardDescription>Configure leave types and allowances</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Input
                    placeholder="Policy name"
                    value={newLeavePolicy.name}
                    onChange={(e) => setNewLeavePolicy({...newLeavePolicy, name: e.target.value})}
                  />
                  <Input
                    placeholder="Days"
                    type="number"
                    value={newLeavePolicy.days}
                    onChange={(e) => setNewLeavePolicy({...newLeavePolicy, days: e.target.value})}
                  />
                  <Input
                    placeholder="Carry over days"
                    type="number"
                    value={newLeavePolicy.carryOver}
                    onChange={(e) => setNewLeavePolicy({...newLeavePolicy, carryOver: e.target.value})}
                  />
                  <Button onClick={addLeavePolicy}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Policy
                  </Button>
                </div>
                <Input
                  placeholder="Description"
                  value={newLeavePolicy.description}
                  onChange={(e) => setNewLeavePolicy({...newLeavePolicy, description: e.target.value})}
                />
                
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Policy Name</TableHead>
                        <TableHead>Days</TableHead>
                        <TableHead>Carry Over</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {leavePolicies.map((policy) => (
                        <TableRow key={policy.id}>
                          <TableCell className="font-medium">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                <Clock className="w-4 h-4 text-blue-600" />
                              </div>
                              {policy.name}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{policy.days} days</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary">{policy.carryOver} days</Badge>
                          </TableCell>
                          <TableCell className="max-w-xs truncate">{policy.description}</TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem>
                                  <Edit className="mr-2 h-4 w-4" />
                                  Edit Policy
                                </DropdownMenuItem>
                                <DropdownMenuItem className="text-red-600">
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  Delete Policy
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Penalties Tab */}
        <TabsContent value="penalties" className="space-y-6">
          <Card className="frosted-glass">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                Penalties & Deductions
              </CardTitle>
              <CardDescription>Configure penalty rules that automatically apply during payroll processing</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                  <Select value={newPenalty.type} onValueChange={(value) => setNewPenalty({...newPenalty, type: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Penalty Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Late Arrival">Late Arrival</SelectItem>
                      <SelectItem value="Half Day">Half Day</SelectItem>
                      <SelectItem value="Absence">Absence</SelectItem>
                      <SelectItem value="Early Departure">Early Departure</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input
                    placeholder="Occurrences"
                    type="number"
                    value={newPenalty.occurrences}
                    onChange={(e) => setNewPenalty({...newPenalty, occurrences: e.target.value})}
                  />
                  <Input
                    placeholder="Deduction (days)"
                    type="number"
                    value={newPenalty.deduction}
                    onChange={(e) => setNewPenalty({...newPenalty, deduction: e.target.value})}
                  />
                  <Input
                    placeholder="Description"
                    value={newPenalty.description}
                    onChange={(e) => setNewPenalty({...newPenalty, description: e.target.value})}
                  />
                  <Button onClick={addPenalty}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Penalty
                  </Button>
                </div>
                
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Penalty Type</TableHead>
                        <TableHead>Occurrences</TableHead>
                        <TableHead>Deduction</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {penalties.map((penalty) => (
                        <TableRow key={penalty.id}>
                          <TableCell className="font-medium">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                                <AlertTriangle className="w-4 h-4 text-red-600" />
                              </div>
                              {penalty.type}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="destructive">{penalty.occurrences}</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{penalty.deduction} days</Badge>
                          </TableCell>
                          <TableCell className="max-w-xs truncate">{penalty.description}</TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem>
                                  <Edit className="mr-2 h-4 w-4" />
                                  Edit Penalty
                                </DropdownMenuItem>
                                <DropdownMenuItem className="text-red-600">
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  Delete Penalty
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tax Slabs Tab */}
        <TabsContent value="tax-slabs" className="space-y-6">
          <Card className="frosted-glass">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="w-5 h-5" />
                Tax Slab Management
              </CardTitle>
              <CardDescription>Configure income tax and other deduction slabs</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                  <Input
                    placeholder="Slab Name"
                    value={newTaxSlab.name}
                    onChange={(e) => setNewTaxSlab({...newTaxSlab, name: e.target.value})}
                  />
                  <Input
                    placeholder="Min Amount"
                    type="number"
                    value={newTaxSlab.minAmount}
                    onChange={(e) => setNewTaxSlab({...newTaxSlab, minAmount: e.target.value})}
                  />
                  <Input
                    placeholder="Max Amount"
                    type="number"
                    value={newTaxSlab.maxAmount}
                    onChange={(e) => setNewTaxSlab({...newTaxSlab, maxAmount: e.target.value})}
                  />
                  <Input
                    placeholder="Percentage"
                    type="number"
                    step="0.01"
                    value={newTaxSlab.percentage}
                    onChange={(e) => setNewTaxSlab({...newTaxSlab, percentage: e.target.value})}
                  />
                  <Input
                    placeholder="Description"
                    value={newTaxSlab.description}
                    onChange={(e) => setNewTaxSlab({...newTaxSlab, description: e.target.value})}
                  />
                  <Button onClick={addTaxSlab}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Slab
                  </Button>
                </div>
                
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Slab Name</TableHead>
                        <TableHead>Min Amount</TableHead>
                        <TableHead>Max Amount</TableHead>
                        <TableHead>Percentage</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {taxSlabs.map((slab) => (
                        <TableRow key={slab.id}>
                          <TableCell className="font-medium">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                <Calculator className="w-4 h-4 text-blue-600" />
                              </div>
                              {slab.name}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">${slab.minAmount.toLocaleString()}</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary">
                              {slab.maxAmount ? `$${slab.maxAmount.toLocaleString()}` : '∞'}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="destructive">{slab.percentage}%</Badge>
                          </TableCell>
                          <TableCell className="max-w-xs truncate">{slab.description}</TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem>
                                  <Edit className="mr-2 h-4 w-4" />
                                  Edit Slab
                                </DropdownMenuItem>
                                <DropdownMenuItem className="text-red-600">
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  Delete Slab
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Working Hours Tab - Legacy */}
        <TabsContent value="working-hours" className="space-y-6">
          <Card className="frosted-glass">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Default Working Hours
              </CardTitle>
              <CardDescription>Set default working hours for new departments (use Shifts tab for specific configurations)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="start-time">Start Time</Label>
                  <Input
                    id="start-time"
                    type="time"
                    value={workingHours.startTime}
                    onChange={(e) => setWorkingHours({...workingHours, startTime: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="end-time">End Time</Label>
                  <Input
                    id="end-time"
                    type="time"
                    value={workingHours.endTime}
                    onChange={(e) => setWorkingHours({...workingHours, endTime: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="timezone">Timezone</Label>
                  <Input
                    id="timezone"
                    value={workingHours.timezone}
                    onChange={(e) => setWorkingHours({...workingHours, timezone: e.target.value})}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Work Days</Label>
                <div className="flex flex-wrap gap-2">
                  {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => (
                    <Button
                      key={day}
                      variant={workingHours.workDays.includes(day) ? "default" : "outline"}
                      size="sm"
                      onClick={() => {
                        if (workingHours.workDays.includes(day)) {
                          setWorkingHours({
                            ...workingHours,
                            workDays: workingHours.workDays.filter((d: string) => d !== day)
                          });
                        } else {
                          setWorkingHours({
                            ...workingHours,
                            workDays: [...workingHours.workDays, day]
                          });
                        }
                      }}
                    >
                      {day}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Department Shifts Tab */}
        <TabsContent value="shifts" className="space-y-6">
          <Card className="frosted-glass">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Department Shifts & Working Hours
              </CardTitle>
              <CardDescription>Configure different working hours for departments and shifts</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                  <Select value={newShift.department} onValueChange={(value) => setNewShift({...newShift, department: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Department" />
                    </SelectTrigger>
                    <SelectContent>
                      {departments.map((dept) => (
                        <SelectItem key={dept.id} value={dept.name}>{dept.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input
                    placeholder="Shift Name"
                    value={newShift.shiftName}
                    onChange={(e) => setNewShift({...newShift, shiftName: e.target.value})}
                  />
                  <Input
                    placeholder="Start Time"
                    type="time"
                    value={newShift.startTime}
                    onChange={(e) => setNewShift({...newShift, startTime: e.target.value})}
                  />
                  <Input
                    placeholder="End Time"
                    type="time"
                    value={newShift.endTime}
                    onChange={(e) => setNewShift({...newShift, endTime: e.target.value})}
                  />
                  <div className="flex flex-wrap gap-1">
                    {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => (
                      <Button
                        key={day}
                        variant={newShift.workDays.includes(day) ? "default" : "outline"}
                        size="sm"
                        className="text-xs px-2 py-1"
                        onClick={() => {
                          if (newShift.workDays.includes(day)) {
                            setNewShift({
                              ...newShift,
                              workDays: newShift.workDays.filter((d: string) => d !== day)
                            });
                          } else {
                            setNewShift({
                              ...newShift,
                              workDays: [...newShift.workDays, day]
                            });
                          }
                        }}
                      >
                        {day.slice(0, 3)}
                      </Button>
                    ))}
                  </div>
                  <Button onClick={addShift}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Shift
                  </Button>
                </div>
                
                <div className="space-y-6">
                  {departments.map((dept) => {
                    const deptShifts = departmentShifts.filter(shift => shift.department === dept.name);
                    return (
                      <Card key={dept.id} className="border-l-4 border-l-primary">
                        <CardHeader className="pb-3">
                          <CardTitle className="text-lg flex items-center gap-2">
                            <Users className="w-5 h-5" />
                            {dept.name} Department
                            <Badge variant="outline" className="ml-auto">
                              {deptShifts.length} shifts
                            </Badge>
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          {deptShifts.length > 0 ? (
                            <div className="rounded-md border">
                              <Table>
                                <TableHeader>
                                  <TableRow>
                                    <TableHead>Shift Name</TableHead>
                                    <TableHead>Time</TableHead>
                                    <TableHead>Work Days</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                  </TableRow>
                                </TableHeader>
                                <TableBody>
                                  {deptShifts.map((shift) => (
                                    <TableRow key={shift.id}>
                                      <TableCell className="font-medium">
                                        <div className="flex items-center gap-3">
                                          <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                                            <Clock className="w-4 h-4 text-green-600" />
                                          </div>
                                          {shift.shiftName}
                                        </div>
                                      </TableCell>
                                      <TableCell>
                                        <Badge variant="outline">
                                          {shift.startTime} - {shift.endTime}
                                        </Badge>
                                      </TableCell>
                                      <TableCell>
                                        <div className="flex flex-wrap gap-1">
                                          {shift.workDays.map((day) => (
                                            <Badge key={day} variant="secondary" className="text-xs">
                                              {day.slice(0, 3)}
                                            </Badge>
                                          ))}
                                        </div>
                                      </TableCell>
                                      <TableCell className="text-right">
                                        <DropdownMenu>
                                          <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" className="h-8 w-8 p-0">
                                              <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                          </DropdownMenuTrigger>
                                          <DropdownMenuContent align="end">
                                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem>
                                              <Edit className="mr-2 h-4 w-4" />
                                              Edit Shift
                                            </DropdownMenuItem>
                                            <DropdownMenuItem className="text-red-600">
                                              <Trash2 className="mr-2 h-4 w-4" />
                                              Delete Shift
                                            </DropdownMenuItem>
                                          </DropdownMenuContent>
                                        </DropdownMenu>
                                      </TableCell>
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                            </div>
                          ) : (
                            <Alert>
                              <AlertTriangle className="h-4 w-4" />
                              <AlertDescription>
                                No shifts configured for {dept.name} department. Add a shift to get started.
                              </AlertDescription>
                            </Alert>
                          )}
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

      </Tabs>

      {/* Add Department Modal */}
      <Dialog open={showAddDepartment} onOpenChange={setShowAddDepartment}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5 text-primary" />
              Add New Department
            </DialogTitle>
            <DialogDescription>
              Create a new department with name and description
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="dept-name">Department Name</Label>
              <Input
                id="dept-name"
                placeholder="Enter department name"
                value={departmentForm.name}
                onChange={(e) => setDepartmentForm({...departmentForm, name: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dept-description">Description (Optional)</Label>
              <Input
                id="dept-description"
                placeholder="Enter department description"
                value={departmentForm.description}
                onChange={(e) => setDepartmentForm({...departmentForm, description: e.target.value})}
              />
            </div>
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                Once created, the department will be available for employee assignments and organizational structure.
              </AlertDescription>
            </Alert>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDepartment(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddDepartment} disabled={departmentsLoading}>
              {departmentsLoading ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Plus className="w-4 h-4 mr-2" />
              )}
              Add Department
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Department Modal */}
      <Dialog open={showEditDepartment} onOpenChange={setShowEditDepartment}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit className="w-5 h-5 text-primary" />
              Edit Department
            </DialogTitle>
            <DialogDescription>
              Update department information and details
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-dept-name">Department Name</Label>
              <Input
                id="edit-dept-name"
                placeholder="Enter department name"
                value={departmentForm.name}
                onChange={(e) => setDepartmentForm({...departmentForm, name: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-dept-description">Description (Optional)</Label>
              <Input
                id="edit-dept-description"
                placeholder="Enter department description"
                value={departmentForm.description}
                onChange={(e) => setDepartmentForm({...departmentForm, description: e.target.value})}
              />
            </div>
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                Changes will be applied immediately and affect all employees in this department.
              </AlertDescription>
            </Alert>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDepartment(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdateDepartment} disabled={departmentsLoading}>
              {departmentsLoading ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              Update Department
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}