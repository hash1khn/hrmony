"use client";

import React, { useState } from 'react';
import { Building2, Users, Clock, DollarSign, Plus, Edit, Trash2, Save, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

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

  const [workingHours, setWorkingHours] = useState({
    startTime: '09:00',
    endTime: '17:00',
    workDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    timezone: 'UTC+3'
  });

  const [payrollCycles, setPayrollCycles] = useState([
    { id: 1, name: 'Monthly', frequency: 'Monthly', dayOfMonth: 25, status: 'Active' },
    { id: 2, name: 'Bi-weekly', frequency: 'Bi-weekly', dayOfMonth: 15, status: 'Inactive' }
  ]);

  const [newDepartment, setNewDepartment] = useState({ name: '', manager: '' });
  const [newLeavePolicy, setNewLeavePolicy] = useState({ name: '', days: '', carryOver: '', description: '' });
  const [newPayrollCycle, setNewPayrollCycle] = useState({ name: '', frequency: 'Monthly', dayOfMonth: '', status: 'Active' });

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
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="profile">Company Profile</TabsTrigger>
          <TabsTrigger value="departments">Departments</TabsTrigger>
          <TabsTrigger value="leave-policies">Leave Policies</TabsTrigger>
          <TabsTrigger value="working-hours">Working Hours</TabsTrigger>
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

        {/* Working Hours Tab */}
        <TabsContent value="working-hours" className="space-y-6">
          <Card className="frosted-glass">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Working Hours
              </CardTitle>
              <CardDescription>Set company-wide working hours and timezone</CardDescription>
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
                            workDays: workingHours.workDays.filter(d => d !== day)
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