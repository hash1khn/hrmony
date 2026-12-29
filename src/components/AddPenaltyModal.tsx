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
import { FieldError, errorProps } from "@/components/ui/field-error";

interface Penalty {
  id: number;
  name: string;
  penalty_type?: 'deduction' | 'warning' | 'suspension';
  amount?: number; // For deductions
  description?: string;
  is_active?: boolean;
}

interface AddPenaltyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddPenalty: (penalty: Omit<Penalty, 'id'>) => void;
  existingPenalties?: Penalty[];
}

const PENALTY_TYPES = [
  { value: 'deduction', label: 'Deduction', icon: '💰', description: 'Financial penalty/deduction' },
  { value: 'warning', label: 'Warning', icon: '⚠️', description: 'Verbal or written warning' },
  { value: 'suspension', label: 'Suspension', icon: '🚫', description: 'Temporary suspension from work' }
];

export default function AddPenaltyModal({ isOpen, onClose, onAddPenalty, existingPenalties = [] }: AddPenaltyModalProps) {
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    name: '',
    penalty_type: '',
    amount: '',
    description: '',
    is_active: true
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

    if (!formData.penalty_type) {
      newErrors.penalty_type = 'Penalty type is required';
    }

    // Conditional validation based on penalty type
    if (formData.penalty_type === 'deduction') {
      if (!formData.amount.trim()) {
        newErrors.amount = 'Deduction amount is required';
      } else if (parseFloat(formData.amount) <= 0) {
        newErrors.amount = 'Deduction amount must be greater than 0';
      } else if (parseFloat(formData.amount) > 10000) {
        newErrors.amount = 'Deduction amount cannot exceed $10,000';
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
        penalty_type: formData.penalty_type as Penalty['penalty_type'],
        ...(formData.penalty_type === 'deduction' && formData.amount && { amount: parseFloat(formData.amount) }),
        description: formData.description.trim(),
        is_active: formData.is_active
      };

      await onAddPenalty(newPenalty);
      
      toast({
        title: "Penalty added",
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
      penalty_type: '',
      amount: '',
      description: '',
      is_active: true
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

  const selectedPenaltyType = PENALTY_TYPES.find(type => type.value === formData.penalty_type);

  const shouldShowAmount = formData.penalty_type === 'deduction';

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
              <Shield className="w-4 h-4 text-primary" />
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
              id="penalty-name" {...errorProps("penalty-name-error", errors.name)}
              placeholder="e.g., Late Arrival Warning"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              className={errors.name ? 'border-red-500' : ''}
            />
            <FieldError id="penalty-name-error" message={errors.name} />
          </div>

          {/* Penalty Type Selection */}
          <div className="space-y-2">
            <Label htmlFor="penalty-type">Penalty Type *</Label>
            <Select value={formData.penalty_type} onValueChange={(value) => handleInputChange('penalty_type', value)}>
              <SelectTrigger id="penalty-type" {...errorProps("penalty-type-error", errors.penalty_type)} className={errors.penalty_type ? 'border-red-500' : ''}>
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
                      <div>
                        <div className="font-medium">{type.label}</div>
                        <div className="text-xs text-muted-foreground">{type.description}</div>
                      </div>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError id="penalty-type-error" message={errors.penalty_type} />
          </div>

          {/* Conditional Fields */}
          {shouldShowAmount && (
            <div className="space-y-2">
              <Label htmlFor="penalty-amount">Deduction amount (PKR) *</Label>
              <Input
                id="penalty-amount" {...errorProps("penalty-amount-error", errors.amount)}
                type="number"
                min="0.01"
                max="10000"
                step="0.01"
                placeholder="100.00"
                value={formData.amount}
                onChange={(e) => handleInputChange('amount', e.target.value)}
                className={errors.amount ? 'border-red-500' : ''}
              />
              <FieldError id="penalty-amount-error" message={errors.amount} />
            </div>
          )}

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="penalty-description">Description *</Label>
            <Textarea
              id="penalty-description" {...errorProps("penalty-description-error", errors.description)}
              placeholder="Describe the penalty conditions, application criteria, and any special notes..."
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              rows={3}
              className={errors.description ? 'border-red-500' : ''}
            />
            <FieldError id="penalty-description-error" message={errors.description} />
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
