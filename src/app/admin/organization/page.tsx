"use client";

import React, { useState } from 'react';
import { Building2, Users, Clock, DollarSign, Plus, Edit, Trash2, Save, Upload, AlertTriangle, Calculator, Calendar, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function OrganizationSetup() {
  const [companyProfile, setCompanyProfile] = useState({
    name: 'Acme Corporation',
    logo: '',
    address: '123 Business St, City, State 12345',
    phone: '+1 (555) 123-4567',
    email: 'contact@acme.com',
    website: 'www.acme.com'
  });

  const [departments, setDepartments] = useState([
    { id: 1, name: 'Engineering', employees: 45, manager: 'John Smith' },
    { id: 2, name: 'Marketing', employees: 28, manager: 'Sarah Johnson' },
    { id: 3, name: 'Sales', employees: 32, manager: 'Mike Davis' },
    { id: 4, name: 'Human Resources', employees: 12, manager: 'Lisa Wilson' },
    { id: 5, name: 'Finance', employees: 18, manager: 'Robert Brown' }
  ]);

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

  const [payrollCycles, setPayrollCycles] = useState([
    { id: 1, name: 'Monthly', frequency: 'Monthly', dayOfMonth: 25, status: 'Active' },
    { id: 2, name: 'Bi-weekly', frequency: 'Bi-weekly', dayOfMonth: 15, status: 'Inactive' }
  ]);

  const [newDepartment, setNewDepartment] = useState({ name: '', manager: '' });
  const [newLeavePolicy, setNewLeavePolicy] = useState({ name: '', days: '', carryOver: '', description: '' });
  const [newPayrollCycle, setNewPayrollCycle] = useState({ name: '', frequency: 'Monthly', dayOfMonth: '', status: 'Active' });
  const [newPenalty, setNewPenalty] = useState({ type: '', occurrences: '', deduction: '', description: '' });
  const [newTaxSlab, setNewTaxSlab] = useState({ name: '', minAmount: '', maxAmount: '', percentage: '', description: '' });
  const [workingHours, setWorkingHours] = useState({
    startTime: '09:00',
    endTime: '17:00',
    workDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    timezone: 'UTC+3'
  });

  const [newShift, setNewShift] = useState({ department: '', shiftName: '', startTime: '', endTime: '', workDays: [] as string[] });

  const addDepartment = () => {
    if (newDepartment.name) {
      const department = {
        id: departments.length + 1,
        name: newDepartment.name,
        employees: 0,
        manager: newDepartment.manager
      };
      setDepartments([...departments, department]);
      setNewDepartment({ name: '', manager: '' });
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
    }
  };

  const addPayrollCycle = () => {
    if (newPayrollCycle.name && newPayrollCycle.dayOfMonth) {
      const cycle = {
        id: payrollCycles.length + 1,
        name: newPayrollCycle.name,
        frequency: newPayrollCycle.frequency,
        dayOfMonth: parseInt(newPayrollCycle.dayOfMonth),
        status: newPayrollCycle.status
      };
      setPayrollCycles([...payrollCycles, cycle]);
      setNewPayrollCycle({ name: '', frequency: 'Monthly', dayOfMonth: '', status: 'Active' });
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
        <TabsList className="grid w-full grid-cols-8">
          <TabsTrigger value="profile">Company Profile</TabsTrigger>
          <TabsTrigger value="departments">Departments</TabsTrigger>
          <TabsTrigger value="leave-policies">Leave Policies</TabsTrigger>
          <TabsTrigger value="penalties">Penalties</TabsTrigger>
          <TabsTrigger value="tax-slabs">Tax Slabs</TabsTrigger>
          <TabsTrigger value="working-hours">Working Hours</TabsTrigger>
          <TabsTrigger value="shifts">Shifts</TabsTrigger>
          <TabsTrigger value="payroll">Payroll Cycles</TabsTrigger>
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
              <div className="space-y-4">
                <div className="flex gap-4">
                  <Input
                    placeholder="Department name"
                    value={newDepartment.name}
                    onChange={(e) => setNewDepartment({...newDepartment, name: e.target.value})}
                  />
                  <Input
                    placeholder="Manager name"
                    value={newDepartment.manager}
                    onChange={(e) => setNewDepartment({...newDepartment, manager: e.target.value})}
                  />
                  <Button onClick={addDepartment}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Department
                  </Button>
                </div>
                
                <div className="space-y-2">
                  {departments.map((dept) => (
                    <div key={dept.id} className="flex items-center justify-between p-4 bg-muted/20 rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center">
                          <Users className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <h4 className="font-medium">{dept.name}</h4>
                          <p className="text-sm text-foreground/70">
                            {dept.employees} employees • Manager: {dept.manager}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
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
              <div className="space-y-4">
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
                
                <div className="space-y-2">
                  {leavePolicies.map((policy) => (
                    <div key={policy.id} className="flex items-center justify-between p-4 bg-muted/20 rounded-lg">
                      <div>
                        <h4 className="font-medium">{policy.name}</h4>
                        <p className="text-sm text-foreground/70">{policy.description}</p>
                        <p className="text-sm text-foreground/70">
                          {policy.days} days • Carry over: {policy.carryOver} days
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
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
              <div className="space-y-4">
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
                
                <div className="space-y-2">
                  {penalties.map((penalty) => (
                    <div key={penalty.id} className="flex items-center justify-between p-4 bg-muted/20 rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                          <AlertTriangle className="w-5 h-5 text-red-600" />
                        </div>
                        <div>
                          <h4 className="font-medium">{penalty.type}</h4>
                          <p className="text-sm text-foreground/70">{penalty.description}</p>
                          <p className="text-sm text-foreground/70">
                            {penalty.occurrences} occurrences = {penalty.deduction} day deduction
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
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
              <div className="space-y-4">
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
                
                <div className="space-y-2">
                  {taxSlabs.map((slab) => (
                    <div key={slab.id} className="flex items-center justify-between p-4 bg-muted/20 rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <Calculator className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <h4 className="font-medium">{slab.name}</h4>
                          <p className="text-sm text-foreground/70">{slab.description}</p>
                          <p className="text-sm text-foreground/70">
                            {slab.minAmount} - {slab.maxAmount || '∞'} = {slab.percentage}%
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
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
              <div className="space-y-4">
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
                
                <div className="space-y-4">
                  {departments.map((dept) => {
                    const deptShifts = departmentShifts.filter(shift => shift.department === dept.name);
                    return (
                      <div key={dept.id} className="space-y-2">
                        <h4 className="font-medium text-lg flex items-center gap-2">
                          <Users className="w-5 h-5" />
                          {dept.name} Department
                        </h4>
                        <div className="space-y-2">
                          {deptShifts.map((shift) => (
                            <div key={shift.id} className="flex items-center justify-between p-4 bg-muted/20 rounded-lg">
                              <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                                  <Clock className="w-5 h-5 text-green-600" />
                                </div>
                                <div>
                                  <h5 className="font-medium">{shift.shiftName}</h5>
                                  <p className="text-sm text-foreground/70">
                                    {shift.startTime} - {shift.endTime}
                                  </p>
                                  <p className="text-sm text-foreground/70">
                                    {shift.workDays.join(', ')}
                                  </p>
                                </div>
                              </div>
                              <div className="flex gap-2">
                                <Button variant="outline" size="sm">
                                  <Edit className="w-4 h-4" />
                                </Button>
                                <Button variant="outline" size="sm">
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Payroll Cycles Tab */}
        <TabsContent value="payroll" className="space-y-6">
          <Card className="frosted-glass">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="w-5 h-5" />
                Payroll Cycles
              </CardTitle>
              <CardDescription>Configure payroll processing schedules</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Input
                    placeholder="Cycle name"
                    value={newPayrollCycle.name}
                    onChange={(e) => setNewPayrollCycle({...newPayrollCycle, name: e.target.value})}
                  />
                  <select
                    className="px-3 py-2 border border-input rounded-md"
                    value={newPayrollCycle.frequency}
                    onChange={(e) => setNewPayrollCycle({...newPayrollCycle, frequency: e.target.value})}
                  >
                    <option value="Monthly">Monthly</option>
                    <option value="Bi-weekly">Bi-weekly</option>
                    <option value="Weekly">Weekly</option>
                  </select>
                  <Input
                    placeholder="Day of month"
                    type="number"
                    value={newPayrollCycle.dayOfMonth}
                    onChange={(e) => setNewPayrollCycle({...newPayrollCycle, dayOfMonth: e.target.value})}
                  />
                  <Button onClick={addPayrollCycle}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Cycle
                  </Button>
                </div>
                
                <div className="space-y-2">
                  {payrollCycles.map((cycle) => (
                    <div key={cycle.id} className="flex items-center justify-between p-4 bg-muted/20 rounded-lg">
                      <div>
                        <h4 className="font-medium">{cycle.name}</h4>
                        <p className="text-sm text-foreground/70">
                          {cycle.frequency} • Day {cycle.dayOfMonth} • Status: {cycle.status}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}