'use client';

import React, { useState } from 'react';
import { apiClient } from '@/lib/api';
import { useToast } from '@/components/ui/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { probationStatusLabel } from '@/constants/employee.constant';
import type { Employee } from '@/types/employee.types';
import { formatDateOnly, localDateString } from '@/lib/dateUtils';

type Action = 'start' | 'extend' | 'confirm';

const MIN_START = '1900-01-01';
const MAX_START = '2099-12-31';

const validStart = (value: string) => value >= MIN_START && value <= MAX_START && value.length === 10;

const formatMonths = (n?: number | null) => (n == null ? '-' : `${n} ${n === 1 ? 'month' : 'months'}`);

const validMonths = (value: string) => {
  const n = Number(value);
  return value !== '' && Number.isInteger(n) && n >= 1 && n <= 12;
};

export default function ProbationCard({ employee, onChanged }: { employee: Employee; onChanged: () => void }) {
  const { toast } = useToast();
  const [action, setAction] = useState<Action | null>(null);
  const [busy, setBusy] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [months, setMonths] = useState('3');
  const [extension, setExtension] = useState('1');

  const id = employee.id;
  const status = employee.probation_status ?? null;
  const employment = employee.employment_status;
  const canStart = status === null && (employment === 'employed' || employment === 'probation');
  const canAct =
    (status === 'in_progress' || status === 'extended') &&
    employment !== 'resigned' &&
    employment !== 'terminated' &&
    !!employee.probation_start_date &&
    employee.probation_duration_months != null;

  const open = (next: Action) => {
    setStartDate(employee.hireDate || localDateString());
    setMonths('3');
    setExtension('1');
    setAction(next);
  };

  const submit = async () => {
    if (!action) return;
    setBusy(true);
    try {
      if (action === 'start') {
        await apiClient.startProbation(id, { start_date: startDate, duration_months: Number(months) });
      } else if (action === 'extend') {
        await apiClient.extendProbation(id, {
          extension_months: Number(extension),
          current_duration_months: employee.probation_duration_months as number,
        });
      } else {
        await apiClient.confirmProbation(id);
      }
      setAction(null);
      toast({
        title: 'Success',
        description:
          action === 'start' ? 'Probation started' : action === 'extend' ? 'Probation extended' : 'Probation confirmed',
      });
      onChanged();
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Probation update failed',
        variant: 'destructive',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="shadow-lg rounded-2xl overflow-hidden" data-testid="probation-card">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-lg">Probation</CardTitle>
        <Badge variant="secondary">{probationStatusLabel(status)}</Badge>
      </CardHeader>
      <CardContent className="space-y-3">
        {status !== null && (
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-gray-500">Start date</dt>
              <dd className="font-medium text-gray-900">{formatDateOnly(employee.probation_start_date)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Duration</dt>
              <dd className="font-medium text-gray-900">{formatMonths(employee.probation_duration_months)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">End date</dt>
              <dd className="font-medium text-gray-900">{formatDateOnly(employee.probation_end_date)}</dd>
            </div>
          </dl>
        )}
        {(canStart || canAct) && (
          <div className="flex gap-2">
            {canStart && (
              <Button size="sm" disabled={busy} onClick={() => open('start')}>
                Start probation
              </Button>
            )}
            {canAct && (
              <>
                <Button size="sm" variant="outline" disabled={busy} onClick={() => open('extend')}>
                  Extend
                </Button>
                <Button size="sm" disabled={busy} onClick={() => open('confirm')}>
                  Confirm
                </Button>
              </>
            )}
          </div>
        )}
      </CardContent>

      <Dialog open={action === 'start'} onOpenChange={(o) => !o && !busy && setAction(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Start probation</DialogTitle>
            <DialogDescription>Set when probation begins and how long it lasts.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="probation-start-date">Start date</Label>
              <Input id="probation-start-date" type="date" min={MIN_START} max={MAX_START} value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="probation-duration">Duration (months)</Label>
              <Input id="probation-duration" type="number" min={1} max={12} value={months} onChange={(e) => setMonths(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" disabled={busy} onClick={() => setAction(null)}>
              Cancel
            </Button>
            <Button disabled={busy || !validStart(startDate) || !validMonths(months)} onClick={submit}>
              Start
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={action === 'extend'} onOpenChange={(o) => !o && !busy && setAction(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Extend probation</DialogTitle>
            <DialogDescription>Add months to the current probation period.</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="probation-extension">Extension (months)</Label>
            <Input id="probation-extension" type="number" min={1} max={12} value={extension} onChange={(e) => setExtension(e.target.value)} />
          </div>
          <DialogFooter>
            <Button variant="outline" disabled={busy} onClick={() => setAction(null)}>
              Cancel
            </Button>
            <Button disabled={busy || !validMonths(extension)} onClick={submit}>
              Extend probation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={action === 'confirm'} onOpenChange={(o) => !o && !busy && setAction(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm probation</DialogTitle>
            <DialogDescription>Mark this employee as having passed probation.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" disabled={busy} onClick={() => setAction(null)}>
              Cancel
            </Button>
            <Button disabled={busy} onClick={submit}>
              Confirm probation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
