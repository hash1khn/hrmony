"use client";

import React, { useState } from 'react';
import { Plus, AlertTriangle, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/components/ui/use-toast';

interface Penalty {
  id: number;
  name: string;
  type: 'Attendance' | 'Conduct' | 'Performance' | 'Policy' | 'Safety' | 'Other';
  action: 'Warning' | 'Written Warning' | 'Suspension' | 'Fine' | 'Termination' | 'Other';
  amount?: number; // For fines
  days?: number; // For suspensions
  description: string;
}

interface AddPenaltyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddPenalty: (penalty: Omit<Penalty, 'id'>) => void;
  existingPenalties?: Penalty[];
}

const PENALTY_TYPES = [
  { value: 'Attendance', label: 'Attendance Issues', icon: '⏰' },
  { value: 'Conduct', label: 'Misconduct', icon: '⚠️' },
  { value: 'Performance', label: 'Performance Issues', icon: '📊' },
  { value: 'Policy', label: 'Policy Violation', icon: '📋' },
  { value: 'Safety', label: 'Safety Violation', icon: '🛡️' },
  { value: 'Other', label: 'Other', icon: '❓' }
];

const PENALTY_ACTIONS = [
  { value: 'Warning', label: 'Verbal Warning', icon: '💬' },
  { value: 'Written Warning', label: 'Written Warning', icon: '📝' },
  { value: 'Suspension', label: 'Suspension', icon: '🚫' },
  { value: 'Fine', label: 'Financial Penalty', icon: '💰' },
  { value: 'Termination', label: 'Termination', icon: '🔴' },
  { value: 'Other', label: 'Other Action', icon: '⚡' }
];

export default function AddPenaltyModal({ isOpen, onClose, onAddPenalty, existingPenalties = [] }: AddPenaltyModalProps) {
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    name: '',
    type: '',
    action: '',
    amount: '',
    days: '',
    description: ''
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    // Required field validation
    if (!formData.name.trim()) {
      newErrors.name = 'Penalty name is required';
    } else if (existingPenalties.some(penalty => 
      penalty.name.toLowerCase() === formData.name.trim().toLowerCase()
    )) {
      newErrors.name = 'A penalty with this name already exists';
    }

    if (!formData.type) {
      newErrors.type = 'Penalty type is required';
    }

    if (!formData.action) {
      newErrors.action = 'Penalty action is required';
    }

    // Conditional validation based on action type
    if (formData.action === 'Fine') {
      if (!formData.amount.trim()) {
        newErrors.amount = 'Fine amount is required';
      } else if (parseFloat(formData.amount) <= 0) {
        newErrors.amount = 'Fine amount must be greater than 0';
      } else if (parseFloat(formData.amount) > 10000) {
        newErrors.amount = 'Fine amount cannot exceed $10,000';
      }
    }

    if (formData.action === 'Suspension') {
      if (!formData.days.trim()) {
        newErrors.days = 'Suspension days is required';
      } else if (parseInt(formData.days) <= 0) {
        newErrors.days = 'Suspension days must be greater than 0';
      } else if (parseInt(formData.days) > 365) {
        newErrors.days = 'Suspension cannot exceed 365 days';
      }
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    } else if (formData.description.trim().length < 10) {
      newErrors.description = 'Description must be at least 10 characters';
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
      const newPenalty = {
        name: formData.name.trim(),
        type: formData.type as Penalty['type'],
        action: formData.action as Penalty['action'],
        ...(formData.action === 'Fine' && { amount: parseFloat(formData.amount) }),
        ...(formData.action === 'Suspension' && { days: parseInt(formData.days) }),
        description: formData.description.trim()
      };

      await onAddPenalty(newPenalty);
      
      toast({
        title: "Penalty Added Successfully",
        description: `${newPenalty.name} penalty has been created.`,
      });

      handleClose();
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create penalty. Please try again.",
        variant: "destructive"
      } as any);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setFormData({
      name: '',
      type: '',
      action: '',
      amount: '',
      days: '',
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

  const selectedPenaltyType = PENALTY_TYPES.find(type => type.value === formData.type);
  const selectedPenaltyAction = PENALTY_ACTIONS.find(action => action.value === formData.action);

  const shouldShowAmount = formData.action === 'Fine';
  const shouldShowDays = formData.action === 'Suspension';

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
              <Shield className="w-4 h-4 text-red-600" />
            </div>
            Add New Penalty
          </DialogTitle>
          <DialogDescription>
            Create a new penalty policy for disciplinary actions and compliance management.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Penalty Name */}
          <div className="space-y-2">
            <Label htmlFor="penalty-name">Penalty Name *</Label>
            <Input
              id="penalty-name"
              placeholder="e.g., Late Arrival Warning"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              className={errors.name ? 'border-red-500' : ''}
            />
            {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
          </div>

          {/* Penalty Type Selection */}
          <div className="space-y-2">
            <Label htmlFor="penalty-type">Penalty Type *</Label>
            <Select value={formData.type} onValueChange={(value) => handleInputChange('type', value)}>
              <SelectTrigger className={errors.type ? 'border-red-500' : ''}>
                <SelectValue placeholder="Select penalty type">
                  {selectedPenaltyType && (
                    <div className="flex items-center gap-2">
                      <span>{selectedPenaltyType.icon}</span>
                      <span>{selectedPenaltyType.label}</span>
                    </div>
                  )}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {PENALTY_TYPES.map((type) => (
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

          {/* Penalty Action Selection */}
          <div className="space-y-2">
            <Label htmlFor="penalty-action">Penalty Action *</Label>
            <Select value={formData.action} onValueChange={(value) => handleInputChange('action', value)}>
              <SelectTrigger className={errors.action ? 'border-red-500' : ''}>
                <SelectValue placeholder="Select penalty action">
                  {selectedPenaltyAction && (
                    <div className="flex items-center gap-2">
                      <span>{selectedPenaltyAction.icon}</span>
                      <span>{selectedPenaltyAction.label}</span>
                    </div>
                  )}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {PENALTY_ACTIONS.map((action) => (
                  <SelectItem key={action.value} value={action.value}>
                    <div className="flex items-center gap-2">
                      <span>{action.icon}</span>
                      <span>{action.label}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.action && <p className="text-sm text-red-500">{errors.action}</p>}
          </div>

          {/* Conditional Fields */}
          {(shouldShowAmount || shouldShowDays) && (
            <div className="space-y-4">
              {shouldShowAmount && (
                <div className="space-y-2">
                  <Label htmlFor="penalty-amount">Fine Amount ($) *</Label>
                  <Input
                    id="penalty-amount"
                    type="number"
                    min="0.01"
                    max="10000"
                    step="0.01"
                    placeholder="100.00"
                    value={formData.amount}
                    onChange={(e) => handleInputChange('amount', e.target.value)}
                    className={errors.amount ? 'border-red-500' : ''}
                  />
                  {errors.amount && <p className="text-sm text-red-500">{errors.amount}</p>}
                </div>
              )}

              {shouldShowDays && (
                <div className="space-y-2">
                  <Label htmlFor="penalty-days">Suspension Days *</Label>
                  <Input
                    id="penalty-days"
                    type="number"
                    min="1"
                    max="365"
                    placeholder="3"
                    value={formData.days}
                    onChange={(e) => handleInputChange('days', e.target.value)}
                    className={errors.days ? 'border-red-500' : ''}
                  />
                  {errors.days && <p className="text-sm text-red-500">{errors.days}</p>}
                </div>
              )}
            </div>
          )}

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="penalty-description">Description *</Label>
            <Textarea
              id="penalty-description"
              placeholder="Describe the penalty conditions, application criteria, and any special notes..."
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              rows={3}
              className={errors.description ? 'border-red-500' : ''}
            />
            {errors.description && <p className="text-sm text-red-500">{errors.description}</p>}
          </div>

          {/* Info Alert */}
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              This penalty will be available for HR managers and administrators. Ensure it complies with your organization's disciplinary policies and local labor laws.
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
                Add Penalty
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
