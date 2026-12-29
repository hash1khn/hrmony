import type { EmploymentType } from '@/constants/employee.constant';

export enum JOB_STATUS {
  OPEN = 'open',
  CLOSED = 'closed',
  FILLED = 'filled',
}

export const JOB_STATUS_LABELS: Record<JOB_STATUS, string> = {
  [JOB_STATUS.OPEN]: 'Open',
  [JOB_STATUS.CLOSED]: 'Closed',
  [JOB_STATUS.FILLED]: 'Filled',
};

export enum APPLICATION_STATUS {
  PENDING = 'pending',
  SHORTLISTED = 'shortlisted',
  REJECTED = 'rejected',
  HIRED = 'hired',
  // Backend screening pipeline statuses
  QUEUED = 'queued',
  PROCESSING = 'processing',
  SCREENED = 'screened',
  FAILED = 'failed',
  DUPLICATE_REJECTED = 'duplicate_rejected',
  CONFIRMED_INTERVIEW = 'confirmed_interview',
  OFFERED = 'offered',
}

export const APPLICATION_STATUS_LABELS: Record<APPLICATION_STATUS, string> = {
  [APPLICATION_STATUS.PENDING]: 'Pending',
  [APPLICATION_STATUS.SHORTLISTED]: 'Shortlisted',
  [APPLICATION_STATUS.REJECTED]: 'Rejected',
  [APPLICATION_STATUS.HIRED]: 'Hired',
  [APPLICATION_STATUS.QUEUED]: 'Queued',
  [APPLICATION_STATUS.PROCESSING]: 'Processing',
  [APPLICATION_STATUS.SCREENED]: 'Screened',
  [APPLICATION_STATUS.FAILED]: 'Failed',
  [APPLICATION_STATUS.DUPLICATE_REJECTED]: 'Duplicate',
  [APPLICATION_STATUS.CONFIRMED_INTERVIEW]: 'Interview Confirmed',
  [APPLICATION_STATUS.OFFERED]: 'Offered',
};

export const APPLICATION_STATUS_ACTION_LABELS: Partial<Record<APPLICATION_STATUS, string>> = {
  [APPLICATION_STATUS.SHORTLISTED]: 'Shortlist',
  [APPLICATION_STATUS.REJECTED]: 'Reject',
  [APPLICATION_STATUS.OFFERED]: 'Make offer',
  [APPLICATION_STATUS.HIRED]: 'Mark hired',
};

export interface Job {
  id: number;
  title: string;
  description?: string;
  organization_id: number;
  department_id?: number;
  status: JOB_STATUS;
  created_by?: number;
  created_at: string;
  deleted_at?: string | null;
  location?: string | null;
  employment_type?: EmploymentType | null;
  salary_min?: string | number | null;
  salary_max?: string | number | null;
  salary_currency?: string | null;
  departments?: { id: number; name: string } | null;
  users?: { id: number; first_name: string; last_name: string } | null;
  _count?: { job_applications: number };
}

export interface CreateJobDto {
  title: string;
  description?: string;
  department_id?: number;
  status?: JOB_STATUS;
  location?: string;
  employment_type?: EmploymentType;
  salary_min?: number;
  salary_max?: number;
  salary_currency?: string;
}

export interface UpdateJobDto {
  title?: string;
  description?: string;
  department_id?: number;
  status?: JOB_STATUS;
  location?: string | null;
  employment_type?: EmploymentType | null;
  salary_min?: number | null;
  salary_max?: number | null;
  salary_currency?: string | null;
}

export interface JobQueryDto {
  page?: number;
  limit?: number;
  search?: string;
  status?: JOB_STATUS;
  department_id?: number;
}

export interface JobPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface JobListResponse {
  data: Job[];
  pagination: JobPagination;
  status: number;
  message: string;
}

export interface ApplicationScreening {
  id: number;
  application_id: number;
  match_score_percent: string | number;
  matched_skills: string[];
  missing_skills: string[];
  transferable_skills: string[];
  ramp_up_verdict: string | null;
  summary_verdict: string;
  created_at: string;
  updated_at: string;
}

// Candidate / job application

export interface Candidate {
  id: number;
  job_id: number;
  uploaded_by?: number;
  resume_file_url?: string;
  original_file_name?: string;
  resume_file_type?: string;
  resume_file_size_bytes?: number;
  status: APPLICATION_STATUS;
  failure_reason?: string | null;
  candidate_email?: string | null;
  candidate_name?: string | null;
  interview_at?: string | null;
  candidate_email_source?: string | null;
  screened_at?: string | null;
  created_at: string;
  updated_at?: string;
  deleted_at?: string | null;
  application_screenings?: ApplicationScreening | null;
  users?: { id: number; first_name: string; last_name: string } | null;
  next_statuses?: APPLICATION_STATUS[];
  scheduling_warning?: string | null;
}

export interface ApplicationStatusHistoryEntry {
  id: number;
  from_status: APPLICATION_STATUS;
  to_status: APPLICATION_STATUS;
  created_at: string;
  changed_by_user: {
    id: number;
    first_name: string | null;
    last_name: string | null;
  } | null;
}

export interface ApplicationNote {
  id: number;
  body: string;
  created_at: string;
  author: {
    id: number;
    first_name: string | null;
    last_name: string | null;
  } | null;
}

export interface CandidateQueryDto {
  page?: number;
  limit?: number;
  status?: APPLICATION_STATUS;
  min_score?: number;
}
