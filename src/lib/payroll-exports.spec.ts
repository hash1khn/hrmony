import { describe, expect, it } from 'vitest';
import { runExportsFor } from './payroll-exports';

describe('runExportsFor', () => {
  it('offers nothing until the run is released', () => {
    for (const status of ['draft', 'in_review', 'cancelled'] as const) expect(runExportsFor(status, 'admin')).toEqual([]);
  });

  it('keeps the bank list for admins', () => {
    expect(runExportsFor('released', 'admin').map((f) => f.kind)).toEqual(['bank', 'tax', 'eobi', 'social-security']);
    expect(runExportsFor('paid', 'hr_manager').map((f) => f.kind)).toEqual(['tax', 'eobi', 'social-security']);
  });
});
