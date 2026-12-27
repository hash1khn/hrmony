"use client";

import React, { useEffect, useState } from 'react';
import { Plus, AlertTriangle, Clock, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/components/ui/use-toast';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { createLeaveType, fetchLeavePolicies, updateLeaveType } from '@/store/slices/leaveSlice';
import { isWholeNumber } from '@/lib/utils';
import { CreateLeaveTypeDto, LeaveType, UpdateLeaveTypeDto } from '@/types/leave.types';
import { FieldError, errorProps } from "@/components/ui/field-error";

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
  const [badInputs, setBadInputs] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isEdit = !!editingLeaveType;

  useEffect(() => {
    if (!isOpen || !editingLeaveType) return;
    setFormData({
      name: editingLeaveType.name,
      annual_allowance: editingLeaveType.annual_allowance?.toString() ?? '',
      requires_approval: editingLeaveType.requires_approval ?? true,
      carry_forward: editingLeaveType.carry_forward ?? false,
      is_paid: editingLeaveType.is_paid ?? true,
      max_consecutive_days: editingLeaveType.max_consecutive_days?.toString() ?? '',
    });
    setErrors({});
    setBadInputs({});
  }, [isOpen, editingLeaveType]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    // Required field validation
    if (!formData.name.trim()) {
      newErrors.name = 'Leave type name is required';
    } else if (formData.name.trim().length > 100) {
      newErrors.name = 'Leave type name must be 100 characters or fewer';
    } else if (existingLeaveTypes.some(lt => 
      lt.id !== editingLeaveType?.id &&
      lt.name.toLowerCase() === formData.name.trim().toLowerCase()
    )) {
      newErrors.name = 'A leave type with this name already exists';
    }

    const allowance = formData.annual_allowance.trim();
    if (badInputs.annual_allowance) {
      newErrors.annual_allowance = 'Enter a valid number';
    } else if (allowance && !isWholeNumber(allowance)) {
      newErrors.annual_allowance = 'Annual allowance must be a whole number of 0 or more';
    }

    const maxDays = formData.max_consecutive_days.trim();
    if (badInputs.max_consecutive_days) {
      newErrors.max_consecutive_days = 'Enter a valid number';
    } else if (maxDays && !isWholeNumber(maxDays)) {
      newErrors.max_consecutive_days = 'Max consecutive days must be a whole number of 1 or more';
    } else if (maxDays && parseInt(maxDays) < 1) {
      newErrors.max_consecutive_days = 'Max consecutive days must be at least 1';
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
        const updateData: UpdateLeaveTypeDto = {
          ...leaveTypeData,
          annual_allowance: leaveTypeData.annual_allowance ?? null,
          max_consecutive_days: leaveTypeData.max_consecutive_days ?? null,
        };
        const updated = await dispatch(updateLeaveType({ id: editingLeaveType.id, data: updateData }));
        if (updateLeaveType.rejected.match(updated)) {
          throw new Error(updated.error.message || 'Failed to update leave type');
        }
        dispatch(fetchLeavePolicies());
        toast({
          title: "Leave type updated",
          description: `${formData.name.trim()} has been updated.`,
        });
        handleClose();
        return;
      }

      const result = await dispatch(createLeaveType(leaveTypeData));
      if (createLeaveType.rejected.match(result)) {
        throw new Error(result.error.message || 'Failed to create leave type');
      }
      
      toast({
        title: "Leave type created",
        description: `${formData.name.trim()} has been created.`,
      });

      handleClose();
      if (onAddLeaveType) {
        onAddLeaveType();
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : `Failed to ${isEdit ? "update" : "create"} leave type. Please try again.`,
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
    setBadInputs({});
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

  const handleNumberChange = (field: string, e: React.ChangeEvent<HTMLInputElement>) => {
    setBadInputs(prev => ({ ...prev, [field]: e.target.validity.badInput }));
    handleInputChange(field, e.target.value);
  };

  return (
    <Dialog open={isOpen} onOpenChange={() => { if (!isSubmitting) handleClose(); }}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
              <Clock className="w-4 h-4 text-primary" />
            </div>
            {isEdit ? 'Edit Leave Type' : 'Add New Leave Type'}
          </DialogTitle>
          <DialogDescription>
            {isEdit ? 'Update this leave type.' : 'Create a new leave type that can be used for leave requests and policies.'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Leave Type Name */}
          <div className="space-y-2">
            <Label htmlFor="leave-type-name">Leave Type Name *</Label>
            <Input
              id="leave-type-name" {...errorProps("leave-type-name-error", errors.name)}
              placeholder="e.g., Annual Leave, Sick Leave"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              className={errors.name ? 'border-red-500' : ''}
            />
            <FieldError id="leave-type-name-error" message={errors.name} />
          </div>

          {/* Annual Allowance */}
          <div className="space-y-2">
            <Label htmlFor="annual-allowance">Annual Allowance (Days) - Optional</Label>
            <Input
              id="annual-allowance" {...errorProps("annual-allowance-error", errors.annual_allowance)}
              type="number"
              min="0"
              placeholder="21"
              value={formData.annual_allowance}
              onChange={(e) => handleNumberChange('annual_allowance', e)}
              className={errors.annual_allowance ? 'border-red-500' : ''}
            />
            <FieldError id="annual-allowance-error" message={errors.annual_allowance} />
            <p className="text-xs text-muted-foreground">
              Number of days allocated per year for this leave type
            </p>
          </div>

          {/* Max Consecutive Days */}
          <div className="space-y-2">
            <Label htmlFor="max-consecutive-days">Max Consecutive Days - Optional</Label>
            <Input
              id="max-consecutive-days" {...errorProps("max-consecutive-days-error", errors.max_consecutive_days)}
              type="number"
              min="1"
              placeholder="10"
              value={formData.max_consecutive_days}
              onChange={(e) => handleNumberChange('max_consecutive_days', e)}
              className={errors.max_consecutive_days ? 'border-red-500' : ''}
            />
            <FieldError id="max-consecutive-days-error" message={errors.max_consecutive_days} />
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
                {isEdit ? 'Saving...' : 'Creating...'}
              </>
            ) : (
              <>
                {isEdit ? <Save className="w-4 h-4 mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
                {isEdit ? 'Save Changes' : 'Create Leave Type'}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

