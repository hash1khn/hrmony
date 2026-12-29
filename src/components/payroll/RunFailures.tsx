'use client';

import { useEffect } from 'react';
import { AlertTriangle, Loader2, RefreshCw } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchPayrollRunById } from '@/store/slices/payrollSlice';
import { failedEmployeeLabel, isRunIncomplete, missingEmployeesText } from '@/lib/payroll-mapper';
import type { PayrollRun } from '@/types/payroll.types';

export function IncompleteRunBadge({ run }: { run: PayrollRun }) {
  if (!isRunIncomplete(run)) return null;
  return (
    <Badge variant="outline" className="ml-2 gap-1 border-destructive/50 text-destructive">
      <AlertTriangle className="h-3 w-3" aria-hidden="true" /> {run.failed_count} missing
    </Badge>
  );
}

interface RunFailuresAlertProps {
  run: PayrollRun;
  retrying: boolean;
  disabled: boolean;
  onRetry: () => void;
}

/** Who has no payroll in this run and why. Renders nothing for a complete run. */
export function RunFailuresAlert({ run, retrying, disabled, onRetry }: RunFailuresAlertProps) {
  if (!isRunIncomplete(run)) return null;
  return (
    <Alert variant="destructive">
      <AlertTriangle className="h-4 w-4" aria-hidden="true" />
      <AlertTitle>{missingEmployeesText(run.failed_count ?? 0)}</AlertTitle>
      <AlertDescription className="space-y-3">
        <p>Fix the problems below, then retry. The run can&apos;t be submitted or released until everyone is included.</p>
        <ul className="max-h-60 space-y-1 overflow-y-auto text-foreground">
          {(run.failed_employees ?? []).map((failure) => (
            <li key={failure.employeeId}>
              <span className="font-medium">{failedEmployeeLabel(failure)}</span>: {failure.reason}
            </li>
          ))}
        </ul>
        {run.status === 'draft' && (
          <Button size="sm" variant="outline" className="text-foreground" onClick={onRetry} disabled={disabled}>
            {retrying ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
            {retrying ? 'Retrying…' : 'Retry failed employees'}
          </Button>
        )}
      </AlertDescription>
    </Alert>
  );
}

interface RunFailuresDialogProps {
  runId: number | null;
  retrying: boolean;
  onRetry: (runId: number) => void;
  onClose: () => void;
}

/** The same list for pages without a run detail view. */
export function RunFailuresDialog({ runId, retrying, onRetry, onClose }: RunFailuresDialogProps) {
  const dispatch = useAppDispatch();
  const selectedRun = useAppSelector((state) => state.payroll.selectedRun);
  const error = useAppSelector((state) => state.payroll.selectedRunError);
  const run = selectedRun?.id === runId ? selectedRun : null;

  useEffect(() => {
    if (runId !== null) dispatch(fetchPayrollRunById(runId));
  }, [dispatch, runId]);

  return (
    <Dialog open={runId !== null} onOpenChange={(open) => !open && !retrying && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Missing employees</DialogTitle>
          <DialogDescription>Employees whose payroll could not be calculated in this run.</DialogDescription>
        </DialogHeader>
        {error && error.runId === runId ? (
          <p role="alert" className="py-4 text-destructive">{error.message}</p>
        ) : !run ? (
          <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
        ) : isRunIncomplete(run) ? (
          <RunFailuresAlert run={run} retrying={retrying} disabled={retrying} onRetry={() => onRetry(run.id)} />
        ) : (
          <p className="py-4">No employees are missing from this run.</p>
        )}
      </DialogContent>
    </Dialog>
  );
}
