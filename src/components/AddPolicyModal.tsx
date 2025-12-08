"use client";

import React, { useState } from 'react';
import { Plus, AlertTriangle, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/components/ui/use-toast';

interface LeavePolicy {
  id: number;
  name: string;
  days: number;
  carryOver: number;
  description: string;
  type?: 'Annual' | 'Sick' | 'Personal' | 'Maternity' | 'Paternity' | 'Emergency' | 'Other';
}

interface AddPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddPolicy: (policy: Omit<LeavePolicy, 'id'>) => void;
  existingPolicies?: LeavePolicy[];
}

const POLICY_TYPES = [
  { value: 'Annual', label: 'Annual Leave', icon: '🏖️' },
  { value: 'Sick', label: 'Sick Leave', icon: '🏥' },
  { value: 'Personal', label: 'Personal Leave', icon: '👤' },
  { value: 'Maternity', label: 'Maternity Leave', icon: '🤱' },
  { value: 'Paternity', label: 'Paternity Leave', icon: '👨‍👶' },
  { value: 'Emergency', label: 'Emergency Leave', icon: '🚨' },
  { value: 'Other', label: 'Other', icon: '📋' }
];

export default function AddPolicyModal({ isOpen, onClose, onAddPolicy, existingPolicies = [] }: AddPolicyModalProps) {
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    name: '',
    type: '',
    days: '',
    carryOver: '',
    description: ''
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    // Required field validation
    if (!formData.name.trim()) {
      newErrors.name = 'Policy name is required';
    } else if (existingPolicies.some(policy => 
      policy.name.toLowerCase() === formData.name.trim().toLowerCase()
    )) {
      newErrors.name = 'A policy with this name already exists';
    }

    if (!formData.type) {
      newErrors.type = 'Policy type is required';
    }

    if (!formData.days.trim()) {
      newErrors.days = 'Number of days is required';
    } else if (parseInt(formData.days) <= 0) {
      newErrors.days = 'Days must be greater than 0';
    } else if (parseInt(formData.days) > 365) {
      newErrors.days = 'Days cannot exceed 365';
    }

    if (formData.carryOver.trim() && parseInt(formData.carryOver) < 0) {
      newErrors.carryOver = 'Carry over days cannot be negative';
    }

    if (formData.carryOver.trim() && parseInt(formData.carryOver) > parseInt(formData.days)) {
      newErrors.carryOver = 'Carry over days cannot exceed total days';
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
      const newPolicy = {
        name: formData.name.trim(),
        type: formData.type as LeavePolicy['type'],
        days: parseInt(formData.days),
        carryOver: parseInt(formData.carryOver) || 0,
        description: formData.description.trim() || `${formData.name} policy with ${formData.days} days allocation`
      };

      await onAddPolicy(newPolicy);
      
      toast({
        title: "Policy Added Successfully",
        description: `${newPolicy.name} policy has been created with ${newPolicy.days} days allocation.`,
      });

      handleClose();
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create policy. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setFormData({
      name: '',
      type: '',
      days: '',
      carryOver: '',
      description: ''
    });
    setErrors({});
    setIsSubmitting(false);
    onClose();
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const selectedPolicyType = POLICY_TYPES.find(type => type.value === formData.type);

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
              <Clock className="w-4 h-4 text-blue-600" />
            </div>
            Add New Leave Policy
          </DialogTitle>
          <DialogDescription>
            Create a new leave policy with specific allowances and rules for your organization.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Policy Type Selection */}
          <div className="space-y-2">
            <Label htmlFor="policy-type">Policy Type *</Label>
            <Select value={formData.type} onValueChange={(value) => handleInputChange('type', value)}>
              <SelectTrigger className={errors.type ? 'border-red-500' : ''}>
                <SelectValue placeholder="Select policy type">
                  {selectedPolicyType && (
                    <div className="flex items-center gap-2">
                      <span>{selectedPolicyType.icon}</span>
                      <span>{selectedPolicyType.label}</span>
                    </div>
                  )}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {POLICY_TYPES.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    <div className="flex items-center gap-2">
                      <span>{type.icon}</span>
                      <span>{type.label}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.type && <p className="text-sm text-red-500">{errors.type}</p>}
          </div>

          {/* Policy Name */}
          <div className="space-y-2">
            <Label htmlFor="policy-name">Policy Name *</Label>
            <Input
              id="policy-name"
              placeholder="e.g., Annual Vacation Leave"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              className={errors.name ? 'border-red-500' : ''}
            />
            {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
          </div>

          {/* Days Allocation */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="policy-days">Days Per Year *</Label>
              <Input
                id="policy-days"
                type="number"
                min="1"
                max="365"
                placeholder="21"
                value={formData.days}
                onChange={(e) => handleInputChange('days', e.target.value)}
                className={errors.days ? 'border-red-500' : ''}
              />
              {errors.days && <p className="text-sm text-red-500">{errors.days}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="policy-carryover">Carry Over Days</Label>
              <Input
                id="policy-carryover"
                type="number"
                min="0"
                placeholder="5"
                value={formData.carryOver}
                onChange={(e) => handleInputChange('carryOver', e.target.value)}
                className={errors.carryOver ? 'border-red-500' : ''}
              />
              {errors.carryOver && <p className="text-sm text-red-500">{errors.carryOver}</p>}
            </div>
          </div>

          {/* Description */}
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
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Plus className="w-4 h-4 mr-2" />
                Add Policy
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
