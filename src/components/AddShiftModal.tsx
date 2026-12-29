"use client";

import React, { useState, useEffect } from 'react';
import { Plus, AlertTriangle, Clock, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import { isWholeNumber } from '@/lib/utils';
import { ORG_WIDE_SHIFT } from '@/lib/shift-department';
import { FieldError, errorProps } from "@/components/ui/field-error";

interface Shift {
  id: number;
  department: string;
  shiftName: string;
  startTime: string;
  endTime: string;
  workDays: string[];
  description?: string;
  isActive: boolean;
  breakMinutes?: number;
  graceTime?: number;
  effectiveFrom?: string;
  effectiveTo?: string;
}

export type ShiftForm = Shift;

interface Department {
  id: number;
  name: string;
}

interface AddShiftModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddShift: (shift: Omit<Shift, 'id'>) => void;
  existingShifts?: Shift[];
  departments: Department[];
  editingShift?: Shift | null;
}

const SHIFT_TYPES = [
  { value: 'Morning Shift', label: 'Morning Shift', icon: '🌅', timeRange: '06:00 - 14:00' },
  { value: 'Day Shift', label: 'Day Shift', icon: '☀️', timeRange: '09:00 - 17:00' },
  { value: 'Afternoon Shift', label: 'Afternoon Shift', icon: '🌤️', timeRange: '12:00 - 20:00' },
  { value: 'Evening Shift', label: 'Evening Shift', icon: '🌆', timeRange: '16:00 - 00:00' },
  { value: 'Night Shift', label: 'Night Shift', icon: '🌙', timeRange: '22:00 - 06:00' },
  { value: 'Split Shift', label: 'Split Shift', icon: '⏰', timeRange: 'Variable hours' },
  { value: 'Flexible Shift', label: 'Flexible Shift', icon: '🔄', timeRange: 'Flexible hours' },
  { value: 'Custom Shift', label: 'Custom Shift', icon: '⚙️', timeRange: 'Custom hours' }
];

const WORK_DAYS = [
  { value: 'Monday', label: 'Mon', fullName: 'Monday' },
  { value: 'Tuesday', label: 'Tue', fullName: 'Tuesday' },
  { value: 'Wednesday', label: 'Wed', fullName: 'Wednesday' },
  { value: 'Thursday', label: 'Thu', fullName: 'Thursday' },
  { value: 'Friday', label: 'Fri', fullName: 'Friday' },
  { value: 'Saturday', label: 'Sat', fullName: 'Saturday' },
  { value: 'Sunday', label: 'Sun', fullName: 'Sunday' }
];

export default function AddShiftModal({ isOpen, onClose, onAddShift, existingShifts = [], departments, editingShift }: AddShiftModalProps) {
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    department: '',
    shiftName: '',
    startTime: '',
    endTime: '',
    workDays: [] as string[],
    description: '',
    isActive: true,
    breakMinutes: '',
    graceTime: '',
    effectiveFrom: '',
    effectiveTo: ''
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Populate form when editing
  useEffect(() => {
    if (editingShift && isOpen) {
      setFormData({
        department: editingShift.department,
        shiftName: editingShift.shiftName,
        startTime: editingShift.startTime,
        endTime: editingShift.endTime,
        workDays: editingShift.workDays,
        description: editingShift.description || '',
        isActive: editingShift.isActive,
        breakMinutes: editingShift.breakMinutes?.toString() || '',
        graceTime: editingShift.graceTime?.toString() || '',
        effectiveFrom: editingShift.effectiveFrom || '',
        effectiveTo: editingShift.effectiveTo || ''
      });
    } else if (!editingShift && isOpen) {
      // Reset form when opening for new shift
      setFormData({
        department: '',
        shiftName: '',
        startTime: '',
        endTime: '',
        workDays: [],
        description: '',
        isActive: true,
        breakMinutes: '',
        graceTime: '',
        effectiveFrom: '',
        effectiveTo: ''
      });
    }
  }, [editingShift, isOpen]);

  const editingOrgWide = editingShift?.department === ORG_WIDE_SHIFT;

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    // Required field validation
    if (!formData.department) {
      newErrors.department = 'Department is required';
    }

    if (!formData.shiftName.trim()) {
      newErrors.shiftName = 'Shift name is required';
    } else if (existingShifts.some(shift => 
      shift.shiftName.toLowerCase() === formData.shiftName.trim().toLowerCase() &&
      shift.department === formData.department &&
      (!editingShift || shift.id !== editingShift.id)
    )) {
      newErrors.shiftName = 'A shift with this name already exists in this department';
    }

    if (!formData.startTime) {
      newErrors.startTime = 'Start time is required';
    }

    if (!formData.endTime) {
      newErrors.endTime = 'End time is required';
    }

    // Time validation
    if (formData.startTime && formData.endTime) {
      const startTime = new Date(`1970-01-01T${formData.startTime}:00`);
      const endTime = new Date(`1970-01-01T${formData.endTime}:00`);
      
      // Handle overnight shifts
      if (endTime <= startTime) {
        // This could be an overnight shift (e.g., 22:00 to 06:00)
        // We'll allow this but add a note
      }
    }

    if (formData.breakMinutes.trim() !== '' && !isWholeNumber(formData.breakMinutes.trim())) {
      newErrors.breakMinutes = 'Break minutes must be a whole number of 0 or more';
    }

    if (formData.graceTime.trim() !== '' && !isWholeNumber(formData.graceTime.trim())) {
      newErrors.graceTime = 'Grace time must be a whole number of 0 or more';
    }

    if (formData.effectiveFrom && formData.effectiveTo && formData.effectiveTo < formData.effectiveFrom) {
      newErrors.effectiveTo = 'Effective To cannot be before Effective From';
    }

    if (formData.workDays.length === 0) {
      newErrors.workDays = 'At least one work day must be selected';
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
      const appliesTo = formData.department === ORG_WIDE_SHIFT ? 'the whole organization' : `${formData.department} department`;
      const newShift = {
        department: formData.department,
        shiftName: formData.shiftName.trim(),
        startTime: formData.startTime,
        endTime: formData.endTime,
        workDays: formData.workDays,
        description: formData.description.trim() || `${formData.shiftName} for ${appliesTo}`,
        isActive: formData.isActive,
        breakMinutes: formData.breakMinutes ? parseInt(formData.breakMinutes) : undefined,
        graceTime: formData.graceTime ? parseInt(formData.graceTime) : undefined,
        effectiveFrom: formData.effectiveFrom || undefined,
        effectiveTo: formData.effectiveTo || undefined
      };

      await onAddShift(newShift);
      
      toast({
        title: editingShift ? "Shift updated" : "Shift added",
        description: `${newShift.shiftName} has been ${editingShift ? 'updated' : 'created'} for ${appliesTo}.`,
      });

      handleClose();
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : `Failed to ${editingShift ? 'update' : 'create'} shift. Please try again.`,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setFormData({
      department: '',
      shiftName: '',
      startTime: '',
      endTime: '',
      workDays: [],
      description: '',
      isActive: true,
      breakMinutes: '',
      graceTime: '',
      effectiveFrom: '',
      effectiveTo: ''
    });
    setErrors({});
    setIsSubmitting(false);
    onClose();
  };

  const handleInputChange = (field: string, value: string | boolean | string[]) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const toggleWorkDay = (day: string) => {
    const newWorkDays = formData.workDays.includes(day)
      ? formData.workDays.filter(d => d !== day)
      : [...formData.workDays, day];
    
    handleInputChange('workDays', newWorkDays);
  };

  const setPresetShift = (shiftType: string) => {
    const preset = SHIFT_TYPES.find(type => type.value === shiftType);
    if (preset && preset.timeRange !== 'Variable hours' && preset.timeRange !== 'Flexible hours' && preset.timeRange !== 'Custom hours') {
      const [startTime, endTime] = preset.timeRange.split(' - ');
      setFormData(prev => ({
        ...prev,
        shiftName: shiftType,
        startTime: startTime,
        endTime: endTime
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        shiftName: shiftType
      }));
    }
  };

  const calculateShiftDuration = () => {
    if (formData.startTime && formData.endTime) {
      const start = new Date(`1970-01-01T${formData.startTime}:00`);
      let end = new Date(`1970-01-01T${formData.endTime}:00`);
      
      // Handle overnight shifts
      if (end <= start) {
        end = new Date(`1970-01-02T${formData.endTime}:00`);
      }
      
      const diffMs = end.getTime() - start.getTime();
      const diffHours = diffMs / (1000 * 60 * 60);
      
      return diffHours;
    }
    return 0;
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
              <Clock className="w-4 h-4 text-primary" />
            </div>
            {editingShift ? 'Edit Shift' : 'Add New Shift'}
          </DialogTitle>
          <DialogDescription>
            {editingShift 
              ? 'Update the work shift details and working hours.'
              : 'Create a new work shift with specific hours and working days for a department.'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Department Selection */}
          <div className="space-y-2">
            <Label htmlFor="shift-department">Department *</Label>
            <Select value={formData.department} onValueChange={(value) => handleInputChange('department', value)}>
              <SelectTrigger id="shift-department" {...errorProps("shift-department-error", errors.department)} className={errors.department ? 'border-red-500' : ''}>
                <SelectValue placeholder="Select department" />
              </SelectTrigger>
              <SelectContent>
                {editingOrgWide && <SelectItem value={ORG_WIDE_SHIFT}>{ORG_WIDE_SHIFT}</SelectItem>}
                {departments.map((dept) => (
                  <SelectItem key={dept.id} value={dept.name}>
                    {dept.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError id="shift-department-error" message={errors.department} />
          </div>

          {/* Shift Name with Presets */}
          <div className="space-y-2">
            <Label htmlFor="shift-name">Shift Name *</Label>
            <div className="space-y-2">
              <Input
                id="shift-name" {...errorProps("shift-name-error", errors.shiftName)}
                placeholder="e.g., Morning Shift"
                value={formData.shiftName}
                onChange={(e) => handleInputChange('shiftName', e.target.value)}
                className={errors.shiftName ? 'border-red-500' : ''}
              />
              <div className="flex flex-wrap gap-1">
                {SHIFT_TYPES.map((type) => (
                  <Button
                    key={type.value}
                    variant={formData.shiftName === type.value ? "default" : "outline"}
                    size="sm"
                    className="text-xs"
                    onClick={() => setPresetShift(type.value)}
                  >
                    <span className="mr-1">{type.icon}</span>
                    {type.label}
                  </Button>
                ))}
              </div>
            </div>
            <FieldError id="shift-name-error" message={errors.shiftName} />
          </div>

          {/* Time Range */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="shift-start">Start Time *</Label>
              <Input
                id="shift-start" {...errorProps("shift-start-error", errors.startTime)}
                type="time"
                value={formData.startTime}
                onChange={(e) => handleInputChange('startTime', e.target.value)}
                className={errors.startTime ? 'border-red-500' : ''}
              />
              <FieldError id="shift-start-error" message={errors.startTime} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="shift-end">End Time *</Label>
              <Input
                id="shift-end" {...errorProps("shift-end-error", errors.endTime)}
                type="time"
                value={formData.endTime}
                onChange={(e) => handleInputChange('endTime', e.target.value)}
                className={errors.endTime ? 'border-red-500' : ''}
              />
              <FieldError id="shift-end-error" message={errors.endTime} />
            </div>
          </div>

          {/* Shift Duration Display */}
          {calculateShiftDuration() > 0 && (
            <div className="p-3 bg-primary/5 rounded-lg border border-primary/20">
              <div className="flex items-center gap-2 text-primary">
                <Clock className="w-4 h-4" />
                <span className="text-sm font-medium">Shift Duration:</span>
                <span className="text-sm">{calculateShiftDuration()} hours</span>
                {calculateShiftDuration() > 24 && (
                  <Badge variant="secondary" className="text-xs">Overnight Shift</Badge>
                )}
              </div>
            </div>
          )}

          {/* Break Minutes and Grace Time */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="shift-break-minutes">Break Minutes (Optional)</Label>
              <Input
                id="shift-break-minutes" {...errorProps("shift-break-minutes-error", errors.breakMinutes)}
                type="number"
                min="0"
                placeholder="e.g., 30"
                value={formData.breakMinutes}
                onChange={(e) => handleInputChange('breakMinutes', e.target.value)}
                className={errors.breakMinutes ? 'border-red-500' : ''}
              />
              <FieldError id="shift-break-minutes-error" message={errors.breakMinutes} />
              <p className="text-xs text-gray-500">Total break time in minutes</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="shift-grace-time">Grace Time (Minutes) (Optional)</Label>
              <Input
                id="shift-grace-time" {...errorProps("shift-grace-time-error", errors.graceTime)}
                type="number"
                min="0"
                placeholder="e.g., 10"
                value={formData.graceTime}
                onChange={(e) => handleInputChange('graceTime', e.target.value)}
                className={errors.graceTime ? 'border-red-500' : ''}
              />
              <FieldError id="shift-grace-time-error" message={errors.graceTime} />
              <p className="text-xs text-gray-500">Allowed late arrival time in minutes</p>
            </div>
          </div>

          {/* Effective Dates */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="shift-effective-from">Effective From (Optional)</Label>
              <Input
                id="shift-effective-from"
                type="date"
                value={formData.effectiveFrom}
                onChange={(e) => handleInputChange('effectiveFrom', e.target.value)}
              />
              <p className="text-xs text-gray-500">Date when this shift becomes active</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="shift-effective-to">Effective To (Optional)</Label>
              <Input
                id="shift-effective-to" {...errorProps("shift-effective-to-error", errors.effectiveTo)}
                type="date"
                value={formData.effectiveTo}
                onChange={(e) => handleInputChange('effectiveTo', e.target.value)}
                min={formData.effectiveFrom || undefined}
                className={errors.effectiveTo ? 'border-red-500' : ''}
              />
              <FieldError id="shift-effective-to-error" message={errors.effectiveTo} />
              <p className="text-xs text-gray-500">Date when this shift expires</p>
            </div>
          </div>

          {/* Work Days */}
          <div className="space-y-2">
            <p id="shift-work-days" className="text-sm font-medium">Work days *</p>
            <div role="group" aria-labelledby="shift-work-days" aria-describedby={errors.workDays ? "shift-work-days-error" : undefined} className="grid grid-cols-4 gap-2 sm:grid-cols-7">
              {WORK_DAYS.map((day) => (
                <Button
                  key={day.value}
                  type="button"
                  aria-pressed={formData.workDays.includes(day.value)}
                  variant={formData.workDays.includes(day.value) ? "default" : "outline"}
                  size="sm"
                  className="text-xs p-2"
                  onClick={() => toggleWorkDay(day.value)}
                >
                  <div className="text-center">
                    <div className="font-medium">{day.label}</div>
                  </div>
                </Button>
              ))}
            </div>
            {formData.workDays.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {formData.workDays.map((day) => (
                  <Badge key={day} variant="secondary" className="text-xs">
                    {day}
                  </Badge>
                ))}
              </div>
            )}
            <FieldError id="shift-work-days-error" message={errors.workDays} />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="shift-description">Description (Optional)</Label>
            <Textarea
              id="shift-description"
              placeholder="Describe the shift requirements, break times, or any special instructions..."
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              rows={2}
            />
          </div>

          {/* Info Alert */}
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              This shift will be available for employee scheduling in the selected department. Ensure the shift times don't conflict with existing shifts.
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
                {editingShift ? 'Updating...' : 'Creating...'}
              </>
            ) : (
              <>
                {editingShift ? (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Update Shift
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Shift
                  </>
                )}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
