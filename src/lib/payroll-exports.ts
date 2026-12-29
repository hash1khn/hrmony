import type { PayrollRunStatus } from '@/types/payroll.types';

export type RunExportKind = 'bank' | 'tax' | 'eobi' | 'social-security';

const RUN_EXPORTS: { kind: RunExportKind; label: string; adminOnly?: boolean }[] = [
  // Shows full account numbers, so the backend gives it to admins only.
  { kind: 'bank', label: 'Bank payment list', adminOnly: true },
  { kind: 'tax', label: 'Income tax list' },
  { kind: 'eobi', label: 'EOBI list' },
  { kind: 'social-security', label: 'Social security list' },
];

/** The files this person can download; none until the figures are final. */
export const runExportsFor = (status: PayrollRunStatus, role: string | undefined) =>
  status === 'released' || status === 'paid' ? RUN_EXPORTS.filter((file) => !file.adminOnly || role === 'admin') : [];
