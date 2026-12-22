'use client';

import { useEffect, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { apiClient } from '@/lib/api';
import { toErrorMessage } from '@/lib/utils';
import { REASON_HINT, REASON_MAX, REJECT_RUN_BLURB, isValidReason } from '@/lib/payroll-reason';

interface RejectRunDialogProps {
  run: { id: number; label: string } | null;
  onClose: () => void;
  onRejected: () => void;
}

export default function RejectRunDialog({ run, onClose, onRejected }: RejectRunDialogProps) {
  const { toast } = useToast();
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const runId = run?.id ?? null;

  useEffect(() => {
    if (runId !== null) setReason('');
  }, [runId]);

  const handleSubmit = async () => {
    if (!run) return;
    setSubmitting(true);
    try {
      const res = await apiClient.rejectRun(run.id, reason.trim());
      toast({ title: 'Payroll run rejected', description: res.message || 'The run is back in draft.' });
      onClose();
      onRejected();
    } catch (err) {
      toast({
        title: 'Rejection failed',
        description: toErrorMessage(err, 'Failed to reject run.'),
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={run !== null} onOpenChange={(v) => !v && !submitting && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <X className="w-5 h-5 text-destructive" />
            Reject payroll run
          </DialogTitle>
          <DialogDescription>{REJECT_RUN_BLURB}</DialogDescription>
        </DialogHeader>
        {run && (
          <div className="p-4 bg-muted/50 rounded-lg text-sm">
            <strong>Period:</strong> {run.label}
          </div>
        )}
        <div className="space-y-1">
          <Textarea
            aria-label="Reason"
            placeholder="Reason (required)"
            aria-required="true"
            maxLength={REASON_MAX}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            disabled={submitting}
          />
          <p className="text-xs text-muted-foreground text-right">{reason.length}/{REASON_MAX}</p>
          <p className="text-xs text-muted-foreground">{REASON_HINT}</p>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={submitting}>Cancel</Button>
          <Button variant="destructive" onClick={handleSubmit} disabled={submitting || !isValidReason(reason)}>
            {submitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <X className="w-4 h-4 mr-2" />}
            {submitting ? 'Rejecting...' : 'Confirm rejection'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
