'use client';

import { useEffect, useLayoutEffect, useState } from 'react';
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
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchPayrollRuns, fetchPayrolls, revertRun } from '@/store/slices/payrollSlice';
import { toErrorMessage } from '@/lib/utils';
import { revertLabel } from '@/lib/payroll-mapper';
import type { RevertibleRunStatus } from '@/types/payroll.types';

const variationSelectors = new RegExp(`[${String.fromCharCode(0xfe0e, 0xfe0f)}]`, 'g');
const reasonLength = (value: string) => [...value.trim().replace(variationSelectors, '')].length;

const isValidReason = (value: string) => {
  const length = reasonLength(value);
  return length >= 3 && length <= 500 && (value.match(/[\p{L}\p{N}]/gu) ?? []).length >= 3;
};

interface RevertRunDialogProps {
  runId: number | null;
  onClose: () => void;
}

export default function RevertRunDialog({ runId, onClose }: RevertRunDialogProps) {
  const dispatch = useAppDispatch();
  const { toast } = useToast();
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [shown, setShown] = useState<RevertibleRunStatus | null>(null);
  const status = useAppSelector((s) => s.payroll.runs.find((r) => r.id === runId)?.status);
  const revertible = status === 'in_review' || status === 'released' ? status : null;
  const open = runId !== null && revertible !== null;

  useLayoutEffect(() => {
    if (revertible) setShown(revertible);
  }, [revertible]);

  useLayoutEffect(() => {
    if (runId !== null) setReason('');
  }, [runId]);

  useEffect(() => {
    if (runId !== null && !revertible) onClose();
  }, [runId, revertible, onClose]);

  const display = revertible ?? shown;
  const target = display === 'in_review' ? 'draft' : 'review';

  const handleSubmit = async () => {
    if (runId === null || !revertible) return;
    setSubmitting(true);
    try {
      await dispatch(revertRun({ id: runId, reason: reason.trim(), fromStatus: revertible })).unwrap();
      dispatch(fetchPayrolls(undefined));
      toast({ title: `Payroll run reverted to ${target}` });
      onClose();
    } catch (err) {
      dispatch(fetchPayrollRuns(undefined));
      toast({
        title: 'Cannot revert run',
        description: toErrorMessage(err, 'Failed to revert run.'),
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && !submitting && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{display ? revertLabel(display) : ''}</DialogTitle>
          <DialogDescription>
            {display === 'in_review'
              ? 'The run goes back to draft so it can be edited and submitted again.'
              : 'Employees will stop seeing these payslips until the run is released again. Loan deductions already applied stay applied and are not taken again.'}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2 py-2">
          <Label htmlFor="revert-reason">Reason</Label>
          <Textarea
            id="revert-reason"
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            aria-describedby="revert-reason-hint"
            aria-required="true"
          />
          <p id="revert-reason-hint" className="text-xs text-muted-foreground">3 to 500 characters, with at least 3 letters or digits.</p>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={submitting}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={!isValidReason(reason) || submitting}>
            {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Revert
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
