'use client';

import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { useAppDispatch } from '@/store/hooks';
import { revertRun } from '@/store/slices/payrollSlice';
import type { PayrollRun } from '@/types/payroll.types';

interface RevertRunDialogProps {
  run: PayrollRun | null;
  onClose: () => void;
}

export default function RevertRunDialog({ run, onClose }: RevertRunDialogProps) {
  const dispatch = useAppDispatch();
  const { toast } = useToast();
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!run) setReason('');
  }, [run]);

  const toDraft = run?.status === 'in_review';
  const target = toDraft ? 'draft' : 'review';

  const handleSubmit = async () => {
    if (!run) return;
    setSubmitting(true);
    try {
      await dispatch(revertRun({ id: run.id, reason: reason.trim() })).unwrap();
      toast({ title: `Payroll run reverted to ${target}` });
      setReason('');
      onClose();
    } catch (err) {
      toast({
        title: 'Cannot revert run',
        description: typeof err === 'string' ? err : err instanceof Error ? err.message : 'Failed to revert run.',
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={!!run} onOpenChange={(v) => !v && !submitting && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{toDraft ? 'Revert to Draft' : 'Revert to Review'}</DialogTitle>
          <DialogDescription>
            {toDraft
              ? 'The run goes back to draft so it can be edited and submitted again.'
              : 'Employees will stop seeing these payslips until the run is released again. Loan deductions already applied stay applied and are not taken again.'}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2 py-2">
          <Label htmlFor="revert-reason">Reason</Label>
          <Textarea
            id="revert-reason"
            rows={3}
            maxLength={500}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={submitting}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={reason.trim().length < 3 || submitting}>
            {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Revert
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
