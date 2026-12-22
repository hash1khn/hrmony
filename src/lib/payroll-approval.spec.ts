import { describe, expect, it } from 'vitest';
import type { User } from '@/types/auth.types';
import { SELF_RELEASE_NOTE, canRejectRun, canReleaseRun, isSelfRelease } from './payroll-approval';
import { runConfirmation } from './payroll-mapper';

const user = { id: '7', user_id: 7 } as unknown as User;
const run = (over = {}) => ({ status: 'in_review' as const, submitted_by: 7, ...over });

describe('payroll approval', () => {
  it('follows the backend flags', () => {
    expect(canReleaseRun(run({ can_release: false }), user)).toBe(false);
    expect(canReleaseRun(run({ can_release: true }), user)).toBe(true);
    expect(canRejectRun(run({ can_reject: false }), user)).toBe(false);
  });

  it('without flags, only someone else may decide', () => {
    expect(canReleaseRun(run(), user)).toBe(false);
    expect(canReleaseRun(run({ submitted_by: 8 }), user)).toBe(true);
  });

  it('never offers release or reject outside review', () => {
    expect(canReleaseRun(run({ status: 'draft', can_release: true }), user)).toBe(false);
    expect(canRejectRun(run({ status: 'released', can_reject: true }), user)).toBe(false);
  });

  it('tells a sole approver that their release is recorded as self-approved', () => {
    expect(isSelfRelease(run({ can_release: true }), user)).toBe(true);
    expect(isSelfRelease(run({ submitted_by: 8, can_release: true }), user)).toBe(false);
    expect(runConfirmation('release', 'July 2026', SELF_RELEASE_NOTE).description).toContain('self-approved');
    expect(runConfirmation('release', 'July 2026').description).toBe('Payslips become visible to all employees in this run.');
  });
});
