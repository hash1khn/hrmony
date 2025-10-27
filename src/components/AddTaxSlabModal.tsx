"use client";

import React, { useState } from 'react';
import { Plus, AlertTriangle, Calculator, DollarSign, Percent } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/components/ui/use-toast';

interface TaxSlab {
  id: number;
  name: string;
  type: 'Income Tax' | 'Social Security' | 'Medicare' | 'State Tax' | 'Local Tax' | 'Other Deduction' | 'Other';
  minAmount: number;
  maxAmount: number | null;
  percentage: number;
  description: string;
  isActive: boolean;
}

interface AddTaxSlabModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddTaxSlab: (taxSlab: Omit<TaxSlab, 'id'>) => void;
  existingTaxSlabs?: TaxSlab[];
}

const TAX_SLAB_TYPES = [
  { value: 'Income Tax', label: 'Income Tax', icon: '💰', description: 'Federal income tax brackets' },
  { value: 'Social Security', label: 'Social Security', icon: '🛡️', description: 'Social Security contributions' },
  { value: 'Medicare', label: 'Medicare', icon: '🏥', description: 'Medicare tax contributions' },
  { value: 'State Tax', label: 'State Tax', icon: '🏛️', description: 'State income tax' },
  { value: 'Local Tax', label: 'Local Tax', icon: '🏘️', description: 'Local/municipal taxes' },
  { value: 'Other Deduction', label: 'Other Deduction', icon: '📋', description: 'Other payroll deductions' },
  { value: 'Other', label: 'Other', icon: '❓', description: 'Custom tax or deduction' }
];

export default function AddTaxSlabModal({ isOpen, onClose, onAddTaxSlab, existingTaxSlabs = [] }: AddTaxSlabModalProps) {
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    name: '',
    type: '',
    minAmount: '',
    maxAmount: '',
    percentage: '',
    description: '',
    isActive: true
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    // Required field validation
    if (!formData.name.trim()) {
      newErrors.name = 'Tax slab name is required';
    } else if (existingTaxSlabs.some(slab => 
      slab.name.toLowerCase() === formData.name.trim().toLowerCase()
    )) {
      newErrors.name = 'A tax slab with this name already exists';
    }

    if (!formData.type) {
      newErrors.type = 'Tax slab type is required';
    }

    if (!formData.minAmount.trim()) {
      newErrors.minAmount = 'Minimum amount is required';
    } else if (parseFloat(formData.minAmount) < 0) {
      newErrors.minAmount = 'Minimum amount cannot be negative';
    }

    if (formData.maxAmount.trim()) {
      const minAmount = parseFloat(formData.minAmount);
      const maxAmount = parseFloat(formData.maxAmount);
      if (maxAmount <= minAmount) {
        newErrors.maxAmount = 'Maximum amount must be greater than minimum amount';
      }
    }

    if (!formData.percentage.trim()) {
      newErrors.percentage = 'Percentage is required';
    } else if (parseFloat(formData.percentage) < 0) {
      newErrors.percentage = 'Percentage cannot be negative';
    } else if (parseFloat(formData.percentage) > 100) {
      newErrors.percentage = 'Percentage cannot exceed 100%';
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
      const newTaxSlab = {
        name: formData.name.trim(),
        type: formData.type as TaxSlab['type'],
        minAmount: parseFloat(formData.minAmount),
        maxAmount: formData.maxAmount.trim() ? parseFloat(formData.maxAmount) : null,
        percentage: parseFloat(formData.percentage),
        description: formData.description.trim(),
        isActive: formData.isActive
      };

      await onAddTaxSlab(newTaxSlab);
      
      toast({
        title: "Tax Slab Added Successfully",
        description: `${newTaxSlab.name} has been created with ${newTaxSlab.percentage}% rate.`,
      });

      handleClose();
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create tax slab. Please try again.",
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
      minAmount: '',
      maxAmount: '',
      percentage: '',
      description: '',
      isActive: true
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

  const selectedTaxSlabType = TAX_SLAB_TYPES.find(type => type.value === formData.type);

  const calculateTaxAmount = () => {
    if (formData.minAmount && formData.maxAmount && formData.percentage) {
      const minAmount = parseFloat(formData.minAmount);
      const maxAmount = parseFloat(formData.maxAmount);
      const percentage = parseFloat(formData.percentage);
      const taxableAmount = maxAmount - minAmount;
      const taxAmount = (taxableAmount * percentage) / 100;
      return taxAmount.toFixed(2);
    }
    return null;
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
              <Calculator className="w-4 h-4 text-blue-600" />
            </div>
            Add New Tax Slab
          </DialogTitle>
          <DialogDescription>
            Create a new tax slab with specific income ranges and tax rates for payroll calculations.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Tax Slab Type Selection */}
          <div className="space-y-2">
            <Label htmlFor="taxslab-type">Tax Slab Type *</Label>
            <Select value={formData.type} onValueChange={(value) => handleInputChange('type', value)}>
              <SelectTrigger className={errors.type ? 'border-red-500' : ''}>
                <SelectValue placeholder="Select tax slab type">
                  {selectedTaxSlabType && (
                    <div className="flex items-center gap-2">
                      <span>{selectedTaxSlabType.icon}</span>
                      <span>{selectedTaxSlabType.label}</span>
                    </div>
                  )}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {TAX_SLAB_TYPES.map((type) => (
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
            {errors.type && <p className="text-sm text-red-500">{errors.type}</p>}
          </div>

          {/* Tax Slab Name */}
          <div className="space-y-2">
            <Label htmlFor="taxslab-name">Tax Slab Name *</Label>
            <Input
              id="taxslab-name"
              placeholder="e.g., Income Tax - 0-50000"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              className={errors.name ? 'border-red-500' : ''}
            />
            {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
          </div>

          {/* Amount Range */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="taxslab-min">Minimum Amount ($) *</Label>
              <Input
                id="taxslab-min"
                type="number"
                min="0"
                step="0.01"
                placeholder="0"
                value={formData.minAmount}
                onChange={(e) => handleInputChange('minAmount', e.target.value)}
                className={errors.minAmount ? 'border-red-500' : ''}
              />
              {errors.minAmount && <p className="text-sm text-red-500">{errors.minAmount}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="taxslab-max">Maximum Amount ($)</Label>
              <Input
                id="taxslab-max"
                type="number"
                min="0"
                step="0.01"
                placeholder="50000 (leave empty for unlimited)"
                value={formData.maxAmount}
                onChange={(e) => handleInputChange('maxAmount', e.target.value)}
                className={errors.maxAmount ? 'border-red-500' : ''}
              />
              {errors.maxAmount && <p className="text-sm text-red-500">{errors.maxAmount}</p>}
            </div>
          </div>

          {/* Tax Rate */}
          <div className="space-y-2">
            <Label htmlFor="taxslab-percentage">Tax Rate (%) *</Label>
            <div className="relative">
              <Input
                id="taxslab-percentage"
                type="number"
                min="0"
                max="100"
                step="0.01"
                placeholder="10.00"
                value={formData.percentage}
                onChange={(e) => handleInputChange('percentage', e.target.value)}
                className={errors.percentage ? 'border-red-500' : ''}
              />
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                <Percent className="w-4 h-4" />
              </div>
            </div>
            {errors.percentage && <p className="text-sm text-red-500">{errors.percentage}</p>}
          </div>

          {/* Tax Calculation Preview */}
          {calculateTaxAmount() && (
            <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-center gap-2 text-blue-700">
                <DollarSign className="w-4 h-4" />
                <span className="text-sm font-medium">Tax Calculation Preview:</span>
              </div>
              <p className="text-sm text-blue-600 mt-1">
                For income range ${formData.minAmount} - ${formData.maxAmount}: 
                <span className="font-semibold"> ${calculateTaxAmount()} tax</span>
              </p>
            </div>
          )}

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="taxslab-description">Description *</Label>
            <Textarea
              id="taxslab-description"
              placeholder="Describe the tax slab, applicable income ranges, and any special conditions..."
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
              Tax slabs are applied in order from lowest to highest income ranges. Ensure your tax slabs don't overlap and comply with local tax regulations.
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
                Add Tax Slab
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
