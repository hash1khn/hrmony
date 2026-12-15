"use client";

import React, { useState, useEffect } from 'react';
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
  onAddTaxSlab: (taxSlab: {
    name: string;
    type: 'Income Tax' | 'Social Security' | 'Medicare' | 'State Tax' | 'Local Tax' | 'Other Deduction' | 'Other';
    minAmount: number;
    maxAmount: number | null;
    percentage: number;
    description: string;
    isActive: boolean;
  }) => void;
  existingTaxSlabs?: TaxSlab[];
  editingTaxSlab?: TaxSlab | null;
}

export default function AddTaxSlabModal({ isOpen, onClose, onAddTaxSlab, existingTaxSlabs = [], editingTaxSlab = null }: AddTaxSlabModalProps) {
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    minAmount: '',
    maxAmount: '',
    percentage: '',
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen && editingTaxSlab) {
      setFormData({
        minAmount: String(editingTaxSlab.minAmount ?? ''),
        maxAmount: editingTaxSlab.maxAmount != null ? String(editingTaxSlab.maxAmount) : '',
        percentage: String(editingTaxSlab.percentage ?? ''),
      });
      setErrors({});
    } else if (isOpen && !editingTaxSlab) {
      setFormData({ minAmount: '', maxAmount: '', percentage: '' });
      setErrors({});
    }
  }, [isOpen, editingTaxSlab]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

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

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    
    try {
      const minAmount = parseFloat(formData.minAmount);
      const maxAmount = formData.maxAmount.trim() ? parseFloat(formData.maxAmount) : null;
      const percentage = parseFloat(formData.percentage);
      
      const name = `Income Tax - ${minAmount.toLocaleString()}${maxAmount ? `-${maxAmount.toLocaleString()}` : '+'}`;
      const description = `${percentage}% tax for income ${minAmount.toLocaleString()}${maxAmount ? `-${maxAmount.toLocaleString()}` : '+'}`;

      const newTaxSlab = {
        name,
        type: 'Income Tax' as const,
        minAmount,
        maxAmount,
        percentage,
        description,
        isActive: true
      };

      await onAddTaxSlab(newTaxSlab);
      
      toast({
        title: editingTaxSlab ? "Tax Slab Updated Successfully" : "Tax Slab Added Successfully",
        description: editingTaxSlab
          ? `${newTaxSlab.name} has been updated.`
          : `${newTaxSlab.name} has been created with ${newTaxSlab.percentage}% rate.`,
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
      minAmount: '',
      maxAmount: '',
      percentage: '',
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
            <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
              <Calculator className="w-4 h-4 text-primary" />
            </div>
            {editingTaxSlab ? 'Edit Tax Slab' : 'Add New Tax Slab'}
          </DialogTitle>
          <DialogDescription>
            {editingTaxSlab
              ? 'Update this tax slab’s income range and rate.'
              : 'Create a new tax slab with specific income ranges and tax rates for payroll calculations.'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">

          {/* Amount Range */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="taxslab-min">Minimum Amount (PKR) *</Label>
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
              <Label htmlFor="taxslab-max">Maximum Amount (PKR)</Label>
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
            <div className="p-3 bg-primary/5 rounded-lg border border-primary/20">
              <div className="flex items-center gap-2 text-primary">
                <Calculator className="w-4 h-4" />
                <span className="text-sm font-medium">Tax Calculation Preview:</span>
              </div>
              <p className="text-sm text-primary mt-1">
                For income range {formData.minAmount} - {formData.maxAmount} PKR: 
                <span className="font-semibold"> {calculateTaxAmount()} PKR tax</span>
              </p>
            </div>
          )}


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
                {editingTaxSlab ? 'Updating...' : 'Creating...'}
              </>
            ) : (
              <>
                <Plus className="w-4 h-4 mr-2" />
                {editingTaxSlab ? 'Update Tax Slab' : 'Add Tax Slab'}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
