"use client";

import React, { useEffect, useState } from 'react';
import { Plus, AlertTriangle, Clock, ChevronDown, ChevronUp, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/components/ui/use-toast';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { createLeavePolicy, updateLeavePolicy } from '@/store/slices/leaveSlice';
import { isWholeNumber } from '@/lib/utils';
import { CreateLeavePolicyDto, LeavePolicy as ApiLeavePolicy } from '@/types/leave.types';
import { FieldError, errorProps } from "@/components/ui/field-error";

interface LeavePolicy {
  id: number;
  name: string;
  days: number;
  carryOver: number;
  description: string;
  type?: 'Annual' | 'Sick' | 'Personal' | 'Maternity' | 'Paternity' | 'Emergency' | 'Other';
  sandwichEnabled?: boolean;
  sandwichMinDays?: number;
  sandwichMode?: 'company_default' | 'always' | 'never';
  excludeFromSandwich?: boolean;
}

interface AddPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddPolicy: (policy: Omit<LeavePolicy, 'id'>) => void;
  existingPolicies?: LeavePolicy[];
  editingPolicy?: ApiLeavePolicy | null;
}

export default function AddPolicyModal({ isOpen, onClose, onAddPolicy, existingPolicies = [], editingPolicy = null }: AddPolicyModalProps) {
  const { toast } = useToast();
  const dispatch = useAppDispatch();
  const leaveTypes = useAppSelector((state) => state.leave.leaveTypes) ?? [];
  const leaveTypesLoading = useAppSelector((state) => state.leave.isLoading);
  const policiesLoading = false;
  
  const [formData, setFormData] = useState({
    leaveTypeId: '',
    days: '',
    carryOver: '',
    description: '',
    sandwichEnabled: false,
    sandwichMinDays: '',
    sandwichMode: 'company_default' as 'company_default' | 'always' | 'never',
    excludeFromSandwich: false
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [badInputs, setBadInputs] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSandwichSettings, setShowSandwichSettings] = useState(false);
  const isEdit = !!editingPolicy;

  useEffect(() => {
    if (!isOpen || !editingPolicy) return;
    setFormData({
      leaveTypeId: editingPolicy.leave_type_id.toString(),
      days: '',
      carryOver: editingPolicy.max_carry_forward?.toString() ?? '',
      description: '',
      sandwichEnabled: !!editingPolicy.sandwich_enabled,
      sandwichMinDays: editingPolicy.sandwich_min_days?.toString() ?? '',
      sandwichMode: editingPolicy.sandwich_mode ?? 'company_default',
      excludeFromSandwich: !!editingPolicy.exclude_from_sandwich,
    });
    setErrors({});
    setBadInputs({});
    setShowSandwichSettings(true);
  }, [isOpen, editingPolicy]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    // Required field validation
    if (!formData.leaveTypeId) {
      newErrors.leaveTypeId = 'Leave type is required';
    }

    if (!isEdit) {
      if (!formData.days.trim()) {
        newErrors.days = 'Number of days is required';
      } else if (parseInt(formData.days) <= 0) {
        newErrors.days = 'Days must be greater than 0';
      } else if (parseInt(formData.days) > 365) {
        newErrors.days = 'Days cannot exceed 365';
      }
    }

    const carryOver = formData.carryOver.trim();
    const typeAllowance = leaveTypes.find(lt => lt.id === parseInt(formData.leaveTypeId))?.annual_allowance;
    const daysLimit = isEdit ? typeAllowance : parseInt(formData.days);
    if (badInputs.carryOver) {
      newErrors.carryOver = 'Enter a valid number';
    } else if (/^-\d+$/.test(carryOver)) {
      newErrors.carryOver = 'Carry over days cannot be negative';
    } else if (carryOver && !isWholeNumber(carryOver)) {
      newErrors.carryOver = 'Carry over days must be a whole number';
    } else if (carryOver && daysLimit != null && parseInt(carryOver) > daysLimit) {
      newErrors.carryOver = 'Carry over days cannot exceed total days';
    }

    if (formData.sandwichEnabled && !formData.excludeFromSandwich) {
      const minDays = formData.sandwichMinDays.trim();
      if (badInputs.sandwichMinDays) {
        newErrors.sandwichMinDays = 'Enter a valid number';
      } else if (/^-\d+$/.test(minDays)) {
        newErrors.sandwichMinDays = 'Minimum days cannot be negative';
      } else if (minDays && !isWholeNumber(minDays)) {
        newErrors.sandwichMinDays = 'Minimum days must be a whole number';
      }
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
      const selectedLeaveType = leaveTypes.find(lt => lt.id === parseInt(formData.leaveTypeId));
      
      if (!selectedLeaveType) {
        throw new Error('Selected leave type not found');
      }

      const dto: CreateLeavePolicyDto = {
        leave_type_id: selectedLeaveType.id,
        max_carry_forward: parseInt(formData.carryOver) || undefined,
        sandwich_enabled: formData.sandwichEnabled && !formData.excludeFromSandwich,
        sandwich_min_days: formData.sandwichEnabled && !formData.excludeFromSandwich && formData.sandwichMinDays.trim() 
          ? parseInt(formData.sandwichMinDays) 
          : undefined,
        sandwich_mode: formData.sandwichEnabled && !formData.excludeFromSandwich 
          ? formData.sandwichMode 
          : undefined,
        exclude_from_sandwich: formData.excludeFromSandwich,
      };

      if (editingPolicy) {
        const updated = await dispatch(updateLeavePolicy({
          id: editingPolicy.id,
          data: {
            ...dto,
            max_carry_forward: dto.max_carry_forward ?? 0,
            ...(formData.sandwichEnabled && !formData.excludeFromSandwich ? { sandwich_min_days: dto.sandwich_min_days ?? 0 } : {}),
          },
        }));
        if (updateLeavePolicy.rejected.match(updated)) {
          throw new Error(updated.error.message || 'Failed to update leave policy');
        }
        toast({
          title: "Policy updated",
          description: `${selectedLeaveType.name} policy has been updated.`,
        });
        handleClose();
        return;
      }

      const result = await dispatch(createLeavePolicy(dto));
      if (createLeavePolicy.rejected.match(result)) {
        throw new Error(result.error.message || 'Failed to create leave policy');
      }
      const newPolicy = result.payload;

      // Transform to frontend format and call callback
      const policyForFrontend = {
        name: newPolicy.leave_types?.name || selectedLeaveType.name,
        days: newPolicy.leave_types?.annual_allowance || parseInt(formData.days),
        carryOver: newPolicy.max_carry_forward || 0,
        description: formData.description.trim() || `${selectedLeaveType.name} policy with ${formData.days} days allocation`,
        sandwichEnabled: newPolicy.sandwich_enabled,
        sandwichMinDays: newPolicy.sandwich_min_days,
        sandwichMode: newPolicy.sandwich_mode,
        excludeFromSandwich: newPolicy.exclude_from_sandwich,
      };

      await onAddPolicy(policyForFrontend);
      
      toast({
        title: "Policy added",
        description: `${policyForFrontend.name} policy has been created with ${policyForFrontend.days} days allocation.`,
      });

      handleClose();
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : `Failed to ${isEdit ? "update" : "create"} policy. Please try again.`,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setFormData({
      leaveTypeId: '',
      days: '',
      carryOver: '',
      description: '',
      sandwichEnabled: false,
      sandwichMinDays: '',
      sandwichMode: 'company_default',
      excludeFromSandwich: false
    });
    setErrors({});
    setBadInputs({});
    setIsSubmitting(false);
    setShowSandwichSettings(false);
    onClose();
  };

  // Update days field when leave type is selected (if it has annual_allowance)
  const handleLeaveTypeChange = (leaveTypeId: string) => {
    const selectedLeaveType = leaveTypes.find(lt => lt.id === parseInt(leaveTypeId));
    setFormData(prev => ({
      ...prev,
      leaveTypeId,
      days: selectedLeaveType?.annual_allowance?.toString() || prev.days
    }));
    
    // Clear error when user selects
    if (errors.leaveTypeId) {
      setErrors(prev => ({ ...prev, leaveTypeId: '' }));
    }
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

  const selectedLeaveType = leaveTypes.find(lt => lt.id === parseInt(formData.leaveTypeId));

  return (
    <Dialog open={isOpen} onOpenChange={() => { if (!isSubmitting) handleClose(); }}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
              <Clock className="w-4 h-4 text-primary" />
            </div>
            {isEdit ? 'Edit Leave Policy' : 'Add New Leave Policy'}
          </DialogTitle>
          <DialogDescription>
            {isEdit ? 'Update the carry over and sandwich rules of this leave policy.' : 'Create a new leave policy with specific allowances and rules for your organization.'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Leave Type Selection */}
          <div className="space-y-2">
            <Label htmlFor="leave-type">Leave Type *</Label>
            <Select 
              value={formData.leaveTypeId} 
              onValueChange={handleLeaveTypeChange}
              disabled={leaveTypesLoading}
            >
              <SelectTrigger id="leave-type" {...errorProps("leave-type-error", errors.leaveTypeId)} className={errors.leaveTypeId ? 'border-red-500' : ''}>
                <SelectValue placeholder={leaveTypesLoading ? "Loading leave types..." : "Select leave type"}>
                  {selectedLeaveType && (
                    <span>{selectedLeaveType.name}</span>
                  )}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {leaveTypesLoading ? (
                  <SelectItem value="loading" disabled>Loading...</SelectItem>
                ) : leaveTypes.length === 0 ? (
                  <SelectItem value="none" disabled>No leave types available</SelectItem>
                ) : (
                  leaveTypes.map((leaveType) => (
                    <SelectItem key={leaveType.id} value={leaveType.id.toString()}>
                      {leaveType.name}
                      {leaveType.annual_allowance && (
                        <span className="text-muted-foreground ml-2">
                          ({leaveType.annual_allowance} days)
                        </span>
                      )}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
            <FieldError id="leave-type-error" message={errors.leaveTypeId} />
            {leaveTypes.length === 0 && !leaveTypesLoading && (
              <p className="text-sm text-muted-foreground">
                No leave types found. Please create a leave type first.
              </p>
            )}
          </div>

          {/* Days Allocation */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="policy-days">Days Per Year{isEdit ? '' : ' *'}</Label>
              <Input
                id="policy-days" {...errorProps("policy-days-error", errors.days)}
                type="number"
                min="1"
                max="365"
                placeholder="21"
                value={isEdit ? (selectedLeaveType?.annual_allowance?.toString() ?? '') : formData.days}
                onChange={(e) => handleInputChange('days', e.target.value)}
                disabled={isEdit}
                className={errors.days ? 'border-red-500' : ''}
              />
              <FieldError id="policy-days-error" message={errors.days} />
              {isEdit && <p className="text-xs text-muted-foreground">Set on the leave type</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="policy-carryover">Carry Over Days</Label>
              <Input
                id="policy-carryover" {...errorProps("policy-carryover-error", errors.carryOver)}
                type="number"
                min="0"
                placeholder="5"
                value={formData.carryOver}
                onChange={(e) => handleNumberChange('carryOver', e)}
                className={errors.carryOver ? 'border-red-500' : ''}
              />
              <FieldError id="policy-carryover-error" message={errors.carryOver} />
            </div>
          </div>

          {/* Description */}
          {!isEdit && (
            <div className="space-y-2">
              <Label htmlFor="policy-description">Description (Optional)</Label>
              <Textarea
                id="policy-description"
                placeholder="Describe the policy rules, eligibility, and any special conditions..."
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                rows={3}
              />
            </div>
          )}

          <Separator />

          {/* Sandwich Leave Policy Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-base font-semibold">Sandwich Leave Policy</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Configure how sandwich leave applies to this leave type
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowSandwichSettings(!showSandwichSettings)}
              >
                {showSandwichSettings ? (
                  <>
                    <ChevronUp className="w-4 h-4 mr-2" />
                    Hide
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-4 h-4 mr-2" />
                    Show
                  </>
                )}
              </Button>
            </div>

            {showSandwichSettings && (
              <div className="space-y-4 p-4 border rounded-lg bg-muted/50">
                {/* Exclude from Sandwich */}
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="exclude-from-sandwich" className="text-base cursor-pointer">
                      Exclude from Sandwich Leave
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      This leave type will be excluded from sandwich leave calculations
                    </p>
                  </div>
                  <Switch
                    id="exclude-from-sandwich"
                    checked={formData.excludeFromSandwich}
                    onCheckedChange={(checked) => {
                      setFormData(prev => ({ 
                        ...prev, 
                        excludeFromSandwich: checked,
                        sandwichEnabled: checked ? false : prev.sandwichEnabled
                      }));
                    }}
                  />
                </div>

                {!formData.excludeFromSandwich && (
                  <>
                    {/* Enable Sandwich */}
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label htmlFor="sandwich-enabled" className="text-base cursor-pointer">
                          Enable Sandwich Leave
                        </Label>
                        <p className="text-sm text-muted-foreground">
                          Automatically add weekend/holiday days between leave periods
                        </p>
                      </div>
                      <Switch
                        id="sandwich-enabled"
                        checked={formData.sandwichEnabled}
                        onCheckedChange={(checked) => {
                          setFormData(prev => ({ 
                            ...prev, 
                            sandwichEnabled: checked 
                          }));
                        }}
                      />
                    </div>

                    {formData.sandwichEnabled && (
                      <div className="space-y-4 pl-6 border-l-2 border-primary/20">
                        {/* Sandwich Mode */}
                        <div className="space-y-2">
                          <Label htmlFor="sandwich-mode">Sandwich Leave Mode</Label>
                          <Select 
                            value={formData.sandwichMode} 
                            onValueChange={(value) => handleInputChange('sandwichMode', value as typeof formData.sandwichMode)}
                          >
                            <SelectTrigger id="sandwich-mode">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="company_default">Company Default</SelectItem>
                              <SelectItem value="always">Always Apply</SelectItem>
                              <SelectItem value="never">Never Apply</SelectItem>
                            </SelectContent>
                          </Select>
                          <p className="text-xs text-muted-foreground">
                            {formData.sandwichMode === 'company_default' && 'Follows organization default settings'}
                            {formData.sandwichMode === 'always' && 'Always applies sandwich leave when conditions are met'}
                            {formData.sandwichMode === 'never' && 'Never applies sandwich leave for this policy'}
                          </p>
                        </div>

                        {/* Minimum Days */}
                        <div className="space-y-2">
                          <Label htmlFor="sandwich-min-days">Minimum Days Threshold (Optional)</Label>
                          <Input
                            id="sandwich-min-days" {...errorProps("sandwich-min-days-error", errors.sandwichMinDays)}
                            type="number"
                            min="0"
                            placeholder="2"
                            value={formData.sandwichMinDays}
                            onChange={(e) => handleNumberChange('sandwichMinDays', e)}
                            className={errors.sandwichMinDays ? 'border-red-500' : ''}
                          />
                          <FieldError id="sandwich-min-days-error" message={errors.sandwichMinDays} />
                          <p className="text-xs text-muted-foreground">
                            Sandwich leave applies only if the leave request exceeds this number of days
                          </p>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>

          {/* Info Alert */}
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              This policy will be available for all employees. You can modify or disable it later from the policies management section.
            </AlertDescription>
          </Alert>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting || leaveTypesLoading || policiesLoading}>
            {isSubmitting || leaveTypesLoading || policiesLoading ? (
              <>
                <div className="w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin" />
                {isEdit ? 'Saving...' : 'Creating...'}
              </>
            ) : (
              <>
                {isEdit ? <Save className="w-4 h-4 mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
                {isEdit ? 'Save Changes' : 'Add Policy'}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
