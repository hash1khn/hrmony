import type { User } from '@/types/auth.types';
import type { PayrollRun } from '@/types/payroll.types';

type DecidableRun = Pick<PayrollRun, 'status' | 'submitted_by' | 'can_release' | 'can_reject'>;

const currentUserId = (user: User | null | undefined) => user?.user_id ?? user?.id;

export const isOwnRun = (run: Pick<PayrollRun, 'submitted_by'>, user: User | null | undefined) => {
  const me = currentUserId(user);
  return me != null && run.submitted_by != null && String(run.submitted_by) === String(me);
};

// The backend decides; older responses without the flag fall back to "not your own submission"
export const canReleaseRun = (run: DecidableRun, user: User | null | undefined) =>
  run.status === 'in_review' && (run.can_release ?? !isOwnRun(run, user));

export const canRejectRun = (run: DecidableRun, user: User | null | undefined) =>
  run.status === 'in_review' && (run.can_reject ?? !isOwnRun(run, user));

// The submitter can release their own run only when nobody else could, and that release is logged as self-approved
export const isSelfRelease = (run: DecidableRun, user: User | null | undefined) =>
  canReleaseRun(run, user) && isOwnRun(run, user);

export const releaseBlockedLabel = 'Release (needs another approver)';

export const SELF_RELEASE_NOTE =
  'No other admin or HR manager can release this run, so you can release it yourself. It is recorded as self-approved.';

export const lastReleaseSelfApproved = (run: Pick<PayrollRun, 'approval_logs'>) =>
  [...(run.approval_logs ?? [])].reverse().find((log) => log.action === 'released')?.self_approved === true;
