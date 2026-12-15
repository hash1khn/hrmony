"use client";

import React, { useState, useEffect } from 'react';
import { Plus, AlertTriangle, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/components/ui/use-toast';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { createLeaveType, updateLeaveType } from '@/store/slices/leaveSlice';
import { CreateLeaveTypeDto, LeaveType } from '@/types/leave.types';

interface AddLeaveTypeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddLeaveType?: () => void;
  existingLeaveTypes?: Array<{ id: number; name: string }>;
  editingLeaveType?: LeaveType | null;
}

export default function AddLeaveTypeModal({ 
  isOpen, 
  onClose, 
  onAddLeaveType,
  existingLeaveTypes = [],
  editingLeaveType = null,
}: AddLeaveTypeModalProps) {
  const { toast } = useToast();
  const dispatch = useAppDispatch();
  const isLoading = useAppSelector((state) => state.leave.isLoading);
  
  const [formData, setFormData] = useState({
    name: '',
    annual_allowance: '',
    requires_approval: true,
    carry_forward: false,
    is_paid: true,
    max_consecutive_days: '',
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen && editingLeaveType) {
      setFormData({
        name: editingLeaveType.name || '',
        annual_allowance: editingLeaveType.annual_allowance?.toString() || '',
        requires_approval: editingLeaveType.requires_approval ?? true,
        carry_forward: editingLeaveType.carry_forward ?? false,
        is_paid: (editingLeaveType as any).is_paid ?? true,
        max_consecutive_days: editingLeaveType.max_consecutive_days?.toString() || '',
      });
      setErrors({});
    } else if (isOpen && !editingLeaveType) {
      setFormData({
        name: '',
        annual_allowance: '',
        requires_approval: true,
        carry_forward: false,
        is_paid: true,
        max_consecutive_days: '',
      });
      setErrors({});
    }
  }, [isOpen, editingLeaveType]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    // Required field validation
    if (!formData.name.trim()) {
      newErrors.name = 'Leave type name is required';
    } else if (existingLeaveTypes.some(lt => 
      lt.name.toLowerCase() === formData.name.trim().toLowerCase() &&
      (!editingLeaveType || lt.id !== editingLeaveType.id)
    )) {
      newErrors.name = 'A leave type with this name already exists';
    }

    if (formData.annual_allowance.trim() && parseInt(formData.annual_allowance) < 0) {
      newErrors.annual_allowance = 'Annual allowance cannot be negative';
    }

    if (formData.max_consecutive_days.trim() && parseInt(formData.max_consecutive_days) < 0) {
      newErrors.max_consecutive_days = 'Max consecutive days cannot be negative';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    
    try {
      const leaveTypeData: CreateLeaveTypeDto = {
        name: formData.name.trim(),
        annual_allowance: formData.annual_allowance.trim() 
          ? parseInt(formData.annual_allowance) 
          : undefined,
        requires_approval: formData.requires_approval,
        carry_forward: formData.carry_forward,
        is_paid: formData.is_paid,
        max_consecutive_days: formData.max_consecutive_days.trim()
          ? parseInt(formData.max_consecutive_days)
          : undefined,
      };

      if (editingLeaveType) {
        const result = await dispatch(updateLeaveType({ id: editingLeaveType.id, data: leaveTypeData }));
        if (updateLeaveType.rejected.match(result)) {
          throw new Error(result.error.message || 'Failed to update leave type');
        }
        toast({
          title: "Leave Type Updated Successfully",
          description: `${formData.name.trim()} has been updated successfully.`,
        });
      } else {
        const result = await dispatch(createLeaveType(leaveTypeData));
        if (createLeaveType.rejected.match(result)) {
          throw new Error(result.error.message || 'Failed to create leave type');
        }
        toast({
          title: "Leave Type Created Successfully",
          description: `${formData.name.trim()} has been created successfully.`,
        });
      }

      handleClose();
      if (onAddLeaveType) {
        onAddLeaveType();
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : (editingLeaveType ? "Failed to update leave type. Please try again." : "Failed to create leave type. Please try again."),
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setFormData({
      name: '',
      annual_allowance: '',
      requires_approval: true,
      carry_forward: false,
      is_paid: true,
      max_consecutive_days: '',
    });
    setErrors({});
    setIsSubmitting(false);
    onClose();
  };

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
              <Clock className="w-4 h-4 text-primary" />
            </div>
            {editingLeaveType ? 'Edit Leave Type' : 'Add New Leave Type'}
          </DialogTitle>
          <DialogDescription>
            {editingLeaveType
              ? 'Update this leave type. Changes will apply to future leave requests and policies.'
              : 'Create a new leave type that can be used for leave requests and policies.'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Leave Type Name */}
          <div className="space-y-2">
            <Label htmlFor="leave-type-name">Leave Type Name *</Label>
            <Input
              id="leave-type-name"
              placeholder="e.g., Annual Leave, Sick Leave"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              className={errors.name ? 'border-red-500' : ''}
            />
            {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
          </div>

          {/* Annual Allowance */}
          <div className="space-y-2">
            <Label htmlFor="annual-allowance">Annual Allowance (Days) - Optional</Label>
            <Input
              id="annual-allowance"
              type="number"
              min="0"
              placeholder="21"
              value={formData.annual_allowance}
              onChange={(e) => handleInputChange('annual_allowance', e.target.value)}
              className={errors.annual_allowance ? 'border-red-500' : ''}
            />
            {errors.annual_allowance && <p className="text-sm text-red-500">{errors.annual_allowance}</p>}
            <p className="text-xs text-muted-foreground">
              Number of days allocated per year for this leave type
            </p>
          </div>

          {/* Max Consecutive Days */}
          <div className="space-y-2">
            <Label htmlFor="max-consecutive-days">Max Consecutive Days - Optional</Label>
            <Input
              id="max-consecutive-days"
              type="number"
              min="0"
              placeholder="10"
              value={formData.max_consecutive_days}
              onChange={(e) => handleInputChange('max_consecutive_days', e.target.value)}
              className={errors.max_consecutive_days ? 'border-red-500' : ''}
            />
            {errors.max_consecutive_days && <p className="text-sm text-red-500">{errors.max_consecutive_days}</p>}
            <p className="text-xs text-muted-foreground">
              Maximum number of consecutive days that can be taken for this leave type
            </p>
          </div>

          {/* Paid Leave */}
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="is-paid" className="text-base cursor-pointer">
                Paid Leave
              </Label>
              <p className="text-sm text-muted-foreground">
                {formData.is_paid
                  ? 'Employees keep full pay for days taken on this leave'
                  : 'Days taken on this leave are deducted from salary in payroll'}
              </p>
            </div>
            <Switch
              id="is-paid"
              checked={formData.is_paid}
              onCheckedChange={(checked) => handleInputChange('is_paid', checked)}
            />
          </div>

          {/* Requires Approval */}
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="requires-approval" className="text-base cursor-pointer">
                Requires Approval
              </Label>
              <p className="text-sm text-muted-foreground">
                Leave requests of this type will require manager approval
              </p>
            </div>
            <Switch
              id="requires-approval"
              checked={formData.requires_approval}
              onCheckedChange={(checked) => handleInputChange('requires_approval', checked)}
            />
          </div>

          {/* Carry Forward */}
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="carry-forward" className="text-base cursor-pointer">
                Allow Carry Forward
              </Label>
              <p className="text-sm text-muted-foreground">
                Unused days can be carried forward to the next year
              </p>
            </div>
            <Switch
              id="carry-forward"
              checked={formData.carry_forward}
              onCheckedChange={(checked) => handleInputChange('carry_forward', checked)}
            />
          </div>

          {/* Info Alert */}
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              This leave type will be available for all employees. You can create a leave policy for this type later to configure additional rules.
            </AlertDescription>
          </Alert>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={isSubmitting || isLoading}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting || isLoading}>
            {isSubmitting || isLoading ? (
              <>
                <div className="w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin" />
                {editingLeaveType ? 'Updating...' : 'Creating...'}
              </>
            ) : (
              <>
                <Plus className="w-4 h-4 mr-2" />
                {editingLeaveType ? 'Update Leave Type' : 'Create Leave Type'}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

