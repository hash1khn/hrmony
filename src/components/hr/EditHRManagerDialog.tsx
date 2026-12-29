"use client";

import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { useAppDispatch } from '@/store/hooks';
import { updateHRManager } from '@/store/slices/hrManagersSlice';
import { HRManager } from '@/types/hrManager.types';
import { Department } from '@/types/department.types';
import { FieldError, errorProps } from "@/components/ui/field-error";

interface EditHRManagerDialogProps {
  manager: HRManager | null;
  departments: Department[];
  onClose: () => void;
}

export default function EditHRManagerDialog({ manager, departments, onClose }: EditHRManagerDialogProps) {
  const { toast } = useToast();
  const dispatch = useAppDispatch();
  const [departmentId, setDepartmentId] = useState('');
  const [position, setPosition] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!manager) return;
    setDepartmentId(manager.department_id?.toString() ?? '');
    setPosition(manager.position ?? '');
    setErrors({});
  }, [manager]);

  const handleSave = async () => {
    if (!manager) return;
    const newErrors: Record<string, string> = {};
    if (!departmentId) newErrors.department = 'Department is required';
    if (position.trim().length > 100) newErrors.position = 'Position must be 100 characters or fewer';
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setSaving(true);
    const result = await dispatch(updateHRManager({
      id: manager.id,
      data: { department_id: parseInt(departmentId), position: position.trim() || null },
    }));
    setSaving(false);
    if (updateHRManager.rejected.match(result)) {
      toast({ title: 'Error', description: result.error.message || 'Failed to update HR manager', variant: 'destructive' });
      return;
    }
    toast({ title: 'HR Manager Updated', description: `${manager.name} has been updated.` });
    onClose();
  };

  return (
    <Dialog open={!!manager} onOpenChange={(open) => { if (!open && !saving) onClose(); }}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit HR Manager</DialogTitle>
          <DialogDescription>Update the department and position of this HR manager.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="edit-manager-name">Name</Label>
            <Input id="edit-manager-name" value={manager?.name ?? ''} readOnly />
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-manager-email">Email</Label>
            <Input id="edit-manager-email" value={manager?.email ?? ''} readOnly />
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-manager-department">Department *</Label>
            <Select
              value={departmentId}
              onValueChange={(value) => { setDepartmentId(value); setErrors((prev) => ({ ...prev, department: '' })); }}
            >
              <SelectTrigger id="edit-manager-department" {...errorProps("edit-manager-department-error", errors.department)} className={errors.department ? 'border-red-500' : ''}>
                <SelectValue placeholder="Select a department" />
              </SelectTrigger>
              <SelectContent>
                {departments.map((dept) => (
                  <SelectItem key={dept.id} value={dept.id.toString()}>{dept.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError id="edit-manager-department-error" message={errors.department} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-manager-position">Position</Label>
            <Input
              id="edit-manager-position" {...errorProps("edit-manager-position-error", errors.position)}
              value={position}
              onChange={(e) => { setPosition(e.target.value); setErrors((prev) => ({ ...prev, position: '' })); }}
              className={errors.position ? 'border-red-500' : ''}
            />
            <FieldError id="edit-manager-position-error" message={errors.position} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
