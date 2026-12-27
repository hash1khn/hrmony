import { personName } from "@/lib/approvals";
import type { ApprovalPerson } from "@/types/approval.types";

export const submittedByName = (submitter: ApprovalPerson | null | undefined): string | null =>
  submitter ? personName(submitter) : null;
