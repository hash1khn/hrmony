'use client';

import React, { useEffect, useState } from 'react';
import { Landmark } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { EmployeeBankDetails, SaveBankDetailsDto } from '@/types/employee.types';
import { useToast } from '@/components/ui/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

const EMPTY_FORM: SaveBankDetailsDto = { bank_name: '', account_title: '', account_number: '' };

export default function BankDetailsCard({ employeeId }: { employeeId: number }) {
  const { toast } = useToast();
  const [details, setDetails] = useState<EmployeeBankDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(false);
    apiClient
      .getEmployeeBankDetails(employeeId)
      .then((res) => {
        if (active) setDetails(res.data ?? null);
      })
      .catch(() => {
        if (active) setLoadError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [employeeId]);

  const openDialog = () => {
    setForm({
      bank_name: details?.bank_name ?? '',
      account_title: details?.account_title ?? '',
      account_number: '',
    });
    setEditing(details !== null);
    setOpen(true);
  };

  const closeDialog = () => {
    setForm(EMPTY_FORM);
    setOpen(false);
  };

  const canSave = !saving && Object.values(form).every((v) => v.trim() !== '');

  const save = async () => {
    setSaving(true);
    try {
      const res = await apiClient.saveEmployeeBankDetails(employeeId, form);
      setDetails(res.data ?? null);
      closeDialog();
      toast({ title: 'Bank details saved' });
    } catch (err) {
      toast({
        variant: 'destructive',
        title: 'Could not save bank details',
        description: err instanceof Error ? err.message : 'Unexpected error',
      });
    } finally {
      setSaving(false);
    }
  };

  const setField = (key: keyof typeof EMPTY_FORM) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const rows: [string, React.ReactNode][] = details
    ? [
        ['Bank', details.bank_name],
        ['Account title', details.account_title],
        ['Account number', <span key="n" className="font-mono">{details.account_number_masked}</span>],
        ['Last updated', new Date(details.updated_at).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })],
      ]
    : [];

  return (
    <Card className="shadow-lg rounded-2xl">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg flex items-center gap-2">
          <Landmark className="w-5 h-5 text-[hsl(var(--primary))]" />
          Bank Details
        </CardTitle>
        {!loading && !loadError && (
          <Button variant="outline" size="sm" onClick={openDialog}>
            {details ? 'Edit' : 'Add bank details'}
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-sm text-gray-400">Loading bank details...</p>
        ) : loadError ? (
          <p className="text-sm text-red-500">Bank details could not be loaded.</p>
        ) : details ? (
          <dl className="space-y-2 text-sm">
            {rows.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4">
                <dt className="text-gray-500">{label}</dt>
                <dd className="font-medium text-right">{value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="text-sm text-gray-400">No bank details on file.</p>
        )}
      </CardContent>

      <Dialog open={open} onOpenChange={(o) => !o && !saving && closeDialog()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit bank details' : 'Add bank details'}</DialogTitle>
            <DialogDescription>The account number is stored encrypted and shown masked.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="bank_name">Bank name</Label>
              <Input id="bank_name" maxLength={100} value={form.bank_name} onChange={setField('bank_name')} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="account_title">Account title</Label>
              <Input id="account_title" maxLength={100} value={form.account_title} onChange={setField('account_title')} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="account_number">Account number or IBAN</Label>
              <Input
                id="account_number"
                autoComplete="off"
                placeholder="Enter the full account number or IBAN"
                value={form.account_number}
                onChange={setField('account_number')}
              />
              <p className="text-xs text-gray-500">8 to 34 letters or digits. Spaces and hyphens are ignored.</p>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={save} disabled={!canSave}>
              Save bank details
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
