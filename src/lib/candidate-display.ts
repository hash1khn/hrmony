import type { Candidate } from "@/types/job.types";

export function getCandidateDisplayName(
  c: Pick<
    Candidate,
    "id" | "candidate_name" | "candidate_email" | "original_file_name"
  >,
): string {
  const options = [c.candidate_name, c.candidate_email, c.original_file_name];
  for (const option of options) {
    const value = option?.trim();
    if (value) return value;
  }
  return `Candidate #${c.id}`;
}
