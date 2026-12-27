export const approvalRequiredLeaveTypes = <T extends object>(types: T[]): T[] =>
  types.filter((t) => (t as { requires_approval?: boolean }).requires_approval !== false);
