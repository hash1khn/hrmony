"use client";

import React, { useState } from 'react';
import { ShieldPlus, Users, Settings, Plus, Edit, Trash2, Mail, Phone, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';

export default function HRManagement() {
  const [hrManagers, setHrManagers] = useState([
    {
      id: 1,
      name: 'Sarah Johnson',
      email: 'sarah.johnson@acme.com',
      phone: '+1 (555) 123-4567',
      department: 'Human Resources',
      status: 'Active',
      permissions: ['employees', 'leaves', 'attendance', 'payroll'],
      lastActive: '2024-01-15',
      createdBy: 'Admin'
    },
    {
      id: 2,
      name: 'Michael Chen',
      email: 'michael.chen@acme.com',
      phone: '+1 (555) 234-5678',
      department: 'Operations',
      status: 'Active',
      permissions: ['employees', 'leaves', 'attendance'],
      lastActive: '2024-01-14',
      createdBy: 'Admin'
    },
    {
      id: 3,
      name: 'Lisa Rodriguez',
      email: 'lisa.rodriguez@acme.com',
      phone: '+1 (555) 345-6789',
      department: 'Finance',
      status: 'Inactive',
      permissions: ['employees', 'payroll'],
      lastActive: '2024-01-10',
      createdBy: 'Admin'
    }
  ]);

  const [newHRManager, setNewHRManager] = useState({
    name: '',
    email: '',
    phone: '',
    department: '',
    permissions: [] as string[]
  });

  const [selectedManager, setSelectedManager] = useState<{ 
    id: number; 
    name: string; 
    email: string; 
    phone: string; 
    department: string; 
    status: string; 
    permissions: string[]; 
    lastActive: string; 
    createdBy: string; 
  } | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const availablePermissions = [
    { id: 'employees', name: 'Employee Management', description: 'Add, edit, and manage employees' },
    { id: 'leaves', name: 'Leave Management', description: 'Approve and manage leave requests' },
    { id: 'attendance', name: 'Attendance Tracking', description: 'View and manage attendance records' },
    { id: 'payroll', name: 'Payroll Management', description: 'Process and approve payroll' },
    { id: 'reports', name: 'Reports & Analytics', description: 'Access to reports and analytics' },
    { id: 'announcements', name: 'Announcements', description: 'Create and manage announcements' },
    { id: 'recruitment', name: 'Recruitment', description: 'Manage job postings and applications' }
  ];

  const departments = ['Human Resources', 'Operations', 'Finance', 'Engineering', 'Marketing', 'Sales'];

  const addHRManager = () => {
    if (newHRManager.name && newHRManager.email) {
      const manager = {
        id: hrManagers.length + 1,
        ...newHRManager,
        status: 'Active',
        lastActive: new Date().toISOString().split('T')[0],
        createdBy: 'Admin'
      };
      setHrManagers([...hrManagers, manager]);
      setNewHRManager({ name: '', email: '', phone: '', department: '', permissions: [] });
      setShowCreateForm(false);
    }
  };

  const togglePermission = (permissionId: string) => {
    setNewHRManager(prev => ({
      ...prev,
      permissions: prev.permissions.includes(permissionId)
        ? prev.permissions.filter(p => p !== permissionId)
        : [...prev.permissions, permissionId]
    }));
  };

  const getPermissionBadgeColor = (permission: string) => {
    const colors: Record<string, string> = {
      employees: 'bg-blue-500/20 text-blue-700',
      leaves: 'bg-green-500/20 text-green-700',
      attendance: 'bg-orange-500/20 text-orange-700',
      payroll: 'bg-purple-500/20 text-purple-700',
      reports: 'bg-indigo-500/20 text-indigo-700',
      announcements: 'bg-pink-500/20 text-pink-700',
      recruitment: 'bg-cyan-500/20 text-cyan-700'
    };
    return colors[permission] || 'bg-gray-500/20 text-gray-700';
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">HR Manager Management</h1>
          <p className="text-foreground/70 mt-2">Create and manage HR Manager accounts with specific permissions</p>
        </div>
        <Button onClick={() => setShowCreateForm(true)} className="bg-primary hover:bg-primary/90">
          <Plus className="w-4 h-4 mr-2" />
          Create HR Manager
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="frosted-glass">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
                <ShieldPlus className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{hrManagers.length}</p>
                <p className="text-sm text-foreground/70">Total HR Managers</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="frosted-glass">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center">
                <Users className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {hrManagers.filter(m => m.status === 'Active').length}
                </p>
                <p className="text-sm text-foreground/70">Active Managers</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="frosted-glass">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-orange-500/20 rounded-full flex items-center justify-center">
                <Settings className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {hrManagers.filter(m => m.status === 'Inactive').length}
                </p>
                <p className="text-sm text-foreground/70">Inactive Managers</p>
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
                <p className="text-2xl font-bold text-foreground">
                  {hrManagers.filter(m => new Date(m.lastActive) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).length}
                </p>
                <p className="text-sm text-foreground/70">Active This Week</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="managers" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="managers">HR Managers</TabsTrigger>
          <TabsTrigger value="permissions">Permission Templates</TabsTrigger>
        </TabsList>

        {/* HR Managers Tab */}
        <TabsContent value="managers" className="space-y-6">
          <Card className="frosted-glass">
            <CardHeader>
              <CardTitle>HR Manager Accounts</CardTitle>
              <CardDescription>Manage HR Manager accounts and their permissions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {hrManagers.map((manager) => (
                  <div key={manager.id} className="flex items-center justify-between p-6 bg-muted/20 rounded-lg border border-white/10">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
                        <ShieldPlus className="w-6 h-6 text-primary" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h4 className="font-semibold text-foreground">{manager.name}</h4>
                          <Badge variant={manager.status === 'Active' ? 'default' : 'secondary'}>
                            {manager.status}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-foreground/70">
                          <div className="flex items-center gap-1">
                            <Mail className="w-4 h-4" />
                            {manager.email}
                          </div>
                          <div className="flex items-center gap-1">
                            <Phone className="w-4 h-4" />
                            {manager.phone}
                          </div>
                          <div className="flex items-center gap-1">
                            <Users className="w-4 h-4" />
                            {manager.department}
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2 mt-3">
                          {manager.permissions.map((permission) => (
                            <Badge key={permission} className={getPermissionBadgeColor(permission)}>
                              {availablePermissions.find(p => p.id === permission)?.name || permission}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedManager(manager)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button variant="outline" size="sm">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Permission Templates Tab */}
        <TabsContent value="permissions" className="space-y-6">
          <Card className="frosted-glass">
            <CardHeader>
              <CardTitle>Permission Templates</CardTitle>
              <CardDescription>Predefined permission sets for different HR roles</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="p-4 border border-white/20 rounded-lg">
                  <h4 className="font-semibold mb-2">Full Access</h4>
                  <p className="text-sm text-foreground/70 mb-3">Complete access to all HR functions</p>
                  <div className="flex flex-wrap gap-1">
                    {availablePermissions.map(permission => (
                      <Badge key={permission.id} className="text-xs">
                        {permission.name}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div className="p-4 border border-white/20 rounded-lg">
                  <h4 className="font-semibold mb-2">Employee Management</h4>
                  <p className="text-sm text-foreground/70 mb-3">Focus on employee lifecycle management</p>
                  <div className="flex flex-wrap gap-1">
                    <Badge className="text-xs">Employee Management</Badge>
                    <Badge className="text-xs">Leave Management</Badge>
                    <Badge className="text-xs">Attendance Tracking</Badge>
                  </div>
                </div>
                <div className="p-4 border border-white/20 rounded-lg">
                  <h4 className="font-semibold mb-2">Payroll Specialist</h4>
                  <p className="text-sm text-foreground/70 mb-3">Payroll and financial management</p>
                  <div className="flex flex-wrap gap-1">
                    <Badge className="text-xs">Employee Management</Badge>
                    <Badge className="text-xs">Payroll Management</Badge>
                    <Badge className="text-xs">Reports & Analytics</Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Create HR Manager Modal */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <CardTitle>Create New HR Manager</CardTitle>
              <CardDescription>Add a new HR Manager with specific permissions</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    value={newHRManager.name}
                    onChange={(e) => setNewHRManager({...newHRManager, name: e.target.value})}
                    placeholder="Enter full name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    value={newHRManager.email}
                    onChange={(e) => setNewHRManager({...newHRManager, email: e.target.value})}
                    placeholder="Enter email address"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    value={newHRManager.phone}
                    onChange={(e) => setNewHRManager({...newHRManager, phone: e.target.value})}
                    placeholder="Enter phone number"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="department">Department</Label>
                  <select
                    id="department"
                    className="w-full px-3 py-2 border border-input rounded-md"
                    value={newHRManager.department}
                    onChange={(e) => setNewHRManager({...newHRManager, department: e.target.value})}
                  >
                    <option value="">Select department</option>
                    {departments.map(dept => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-4">
                <Label>Permissions</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {availablePermissions.map((permission) => (
                    <div key={permission.id} className="flex items-start space-x-3 p-3 border border-white/20 rounded-lg">
                      <Checkbox
                        id={permission.id}
                        checked={newHRManager.permissions.includes(permission.id)}
                        onCheckedChange={() => togglePermission(permission.id)}
                      />
                      <div className="space-y-1">
                        <Label htmlFor={permission.id} className="font-medium">
                          {permission.name}
                        </Label>
                        <p className="text-sm text-foreground/70">{permission.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <Button
                  variant="outline"
                  onClick={() => setShowCreateForm(false)}
                >
                  Cancel
                </Button>
                <Button onClick={addHRManager}>
                  Create HR Manager
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}