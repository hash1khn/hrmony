export const approvalRequiredLeaveTypes = <T extends { requires_approval?: boolean | null }>(types: T[]): T[] =>
  types.filter((t) => t.requires_approval === true);
