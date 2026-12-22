'use client';

import { Download } from 'lucide-react';
import { DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { apiClient } from '@/lib/api';
import { runExportsFor, type RunExportKind } from '@/lib/payroll-exports';
import { toErrorMessage } from '@/lib/utils';
import type { PayrollRun } from '@/types/payroll.types';

/** Excel files of a finished run, for use inside a dropdown menu. Renders nothing for other runs. */
export default function RunExportMenuItems({ run }: { run: Pick<PayrollRun, 'id' | 'year' | 'month' | 'status'> }) {
  const { toast } = useToast();
  const { user } = useAuth();
  const files = runExportsFor(run.status, user?.role);
  if (files.length === 0) return null;

  const download = async (kind: RunExportKind, label: string) => {
    try {
      await apiClient.downloadRunExport(run, kind);
      toast({
        title: `${label} downloaded.`,
        description:
          kind === 'bank'
            ? 'It contains full account numbers, so keep it safe. Check the "Not included" sheet before paying.'
            : undefined,
      });
    } catch (err) {
      toast({ title: 'Download failed', description: toErrorMessage(err, 'Could not download the file.'), variant: 'destructive' });
    }
  };

  return (
    <>
      <DropdownMenuSeparator className="first:hidden" />
      <DropdownMenuLabel>Excel files</DropdownMenuLabel>
      {files.map(({ kind, label }) => (
        <DropdownMenuItem key={kind} onClick={() => void download(kind, label)}>
          <Download className="mr-2 h-4 w-4" /> {label}
        </DropdownMenuItem>
      ))}
    </>
  );
}
