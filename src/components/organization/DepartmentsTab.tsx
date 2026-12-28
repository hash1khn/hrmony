"use client";

import { useState, useEffect } from 'react';
import { Users, Plus, Edit, Trash2, Save, AlertTriangle, MoreHorizontal, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/components/ui/use-toast';
import { useConfirm } from '@/components/ui/confirm-provider';
import { Department, CreateDepartmentDto, UpdateDepartmentDto } from '@/types/department.types';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useSubmitLock } from '@/hooks/useSubmitLock';
import {
  fetchDepartments,
  createDepartment as createDepartmentThunk,
  updateDepartment as updateDepartmentThunk,
  deleteDepartment as deleteDepartmentThunk } from '@/store/slices/organizationSlice';
import { plural } from '@/lib/utils';
import { ErrorState } from "@/components/ui/data-states";

export function DepartmentsTab() {
  const confirm = useConfirm();
  const { toast } = useToast();
  const dispatch = useAppDispatch();

  const {
    departments = [],
    isLoading: departmentsLoading,
    error: departmentsError,
  } = useAppSelector((state) => ({
    ...state.organization,
    departments: state.organization.departments ?? [],
  }));

  useEffect(() => {
    dispatch(fetchDepartments({ page: 1, limit: 50 }));
  }, [dispatch]);

  const submitLock = useSubmitLock();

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

        const result = await dispatch(createDepartmentThunk(departmentData));
        if (createDepartmentThunk.rejected.match(result)) {
          throw new Error(result.payload as string);
        }
        setDepartmentForm({ name: '', description: '' });
        setShowAddDepartment(false);
        toast({
          title: "Department Added",
          description: `${departmentForm.name} department has been created.`,
        });
      } catch (error) {
        toast({
          title: "Error",
          description: error instanceof Error ? error.message : "Failed to create department",
          variant: "destructive",
        });
      }
    } else {
      toast({
        title: "Error",
        description: "Please enter a department name.",
        variant: "destructive",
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

        const result = await dispatch(updateDepartmentThunk({ id: editingDepartment.id, data: updateData }));
        if (updateDepartmentThunk.rejected.match(result)) {
          throw new Error(result.payload as string);
        }
        setShowEditDepartment(false);
        setEditingDepartment(null);
        setDepartmentForm({ name: '', description: '' });
        toast({
          title: "Department Updated",
          description: `${departmentForm.name} department has been updated.`,
        });
      } catch (error) {
        toast({
          title: "Error",
          description: error instanceof Error ? error.message : "Failed to update department",
          variant: "destructive",
        });
      }
    } else {
      toast({
        title: "Error",
        description: "Please enter a department name.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteDepartment = async (departmentId: number) => {
    const department = departments.find(dept => dept.id === departmentId);
    if (department) {
      if (!(await confirm({ title: `Delete the ${department.name} department?`, description: 'This cannot be undone.', confirmLabel: 'Delete department' }))) return;
      try {
        const result = await dispatch(deleteDepartmentThunk(departmentId));
        if (deleteDepartmentThunk.rejected.match(result)) {
          throw new Error(result.payload as string);
        }
        toast({
          title: "Department Deleted",
          description: `${department.name} department has been removed.`,
        });
      } catch (error) {
        toast({
          title: "Error",
          description: error instanceof Error ? error.message : "Failed to delete department",
          variant: "destructive",
        });
      }
    }
  };

  return (
    <>
          <Card>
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
                      ) : departmentsError ? (
                        <TableRow>
                          <TableCell colSpan={5}>
                            <ErrorState title="Could not load departments." onRetry={() => dispatch(fetchDepartments({ page: 1, limit: 50 }))} />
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
                                {plural(dept._count?.employees || 0, 'employee')}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">
                                {plural(dept._count?.jobs || 0, 'job')}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button aria-label={`Actions for ${dept.name}`} variant="ghost" className="h-8 w-8 p-0">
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
            <Button onClick={() => submitLock.run(handleAddDepartment)} disabled={submitLock.pending}>
              {submitLock.pending ? (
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
            <Button onClick={() => submitLock.run(handleUpdateDepartment)} disabled={submitLock.pending}>
              {submitLock.pending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              Update Department
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
