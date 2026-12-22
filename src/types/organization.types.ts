export type OrganizationStatus = 'active' | 'inactive' | 'pending';
export type SubscriptionStatus = 'trial' | 'active' | 'past_due' | 'cancelled';

export interface OrganizationSubscriptionSummary {
  status: SubscriptionStatus;
  ends_at: string | null;
  trial_ends_at: string | null;
}

export interface OrganizationSubscription extends OrganizationSubscriptionSummary {
  started_at: string;
}

export interface OrganizationStatusChange {
  id: number;
  from_status: OrganizationStatus;
  to_status: OrganizationStatus;
  reason: string | null;
  changed_at: string;
  changed_by: { id: number; first_name: string | null; last_name: string | null } | null;
}

export interface OrganizationDetails {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  website: string | null;
  timezone: string | null;
  status: OrganizationStatus;
  created_at: string;
  plan: { id: number; name: string } | null;
  subdomain: string | null;
  user_count: number;
  department_count: number;
  employee_count: number;
  subscription: OrganizationSubscription | null;
  status_history: OrganizationStatusChange[];
}

export interface ChangeOrganizationStatusDto {
  status: 'active' | 'inactive';
  reason?: string;
}

export interface UpsertOrganizationSubscriptionDto {
  status: SubscriptionStatus;
  started_at: string;
  ends_at: string | null;
  trial_ends_at: string | null;
}

export interface Organization {
  id: number;
  name: string;
  logo_url?: string;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  website?: string | null;
  timezone?: string;
  plan_id?: number | null;
  status?: OrganizationStatus;
  created_at: string;
  updated_at?: string;
  _count?: {
    users: number;
    departments: number;
  };
  organization_subscription?: OrganizationSubscriptionSummary | null;
  employee_count?: number;
}

export interface UpdateOrganizationDto {
  name?: string;
  logo_url?: string;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  website?: string | null;
  timezone?: string;
  plan_id?: number | null;
}

export interface OrganizationResponse {
  data: Organization;
  status: number;
  message: string;
}

// ── Holidays ──────────────────────────────────────────────────────────────
export interface Holiday {
  id: number;
  organization_id: number | null;
  excluded?: boolean;
  name: string;
  /** First day (YYYY-MM-DD). */
  date: string;
  /** Last day, inclusive, for a multi-day holiday; null for a single day. */
  end_date: string | null;
  description?: string;
  is_recurring: boolean;
  created_at: string;
}

export interface CreateHolidayDto {
  name: string;
  date: string;
  end_date?: string;
  description?: string;
  is_recurring?: boolean;
}

export interface UpdateHolidayDto {
  name?: string;
  date?: string;
  /** null clears it (single day); omitted keeps the stored end date. */
  end_date?: string | null;
  description?: string;
  is_recurring?: boolean;
}

// ── Calendar Feed ──────────────────────────────────────────────────────────

export type CalendarEventType = 'holiday' | 'org_event' | 'birthday';

export interface CalendarFeedItem {
  id: string;
  type: CalendarEventType;
  title: string;
  startDate: string;
  endDate?: string | null;
  description?: string | null;
  metadata?: Record<string, any>;
}

// ── Org Calendar Events ────────────────────────────────────────────────────

export interface OrgCalendarEvent {
  id: number;
  organization_id: number;
  title: string;
  description?: string;
  start_date: string;
  end_date?: string | null;
  all_day: boolean;
  created_by: number;
  created_at: string;
}

export interface CreateOrgEventDto {
  title: string;
  description?: string;
  start_date: string;
  /** Leave out for a single-day event. */
  end_date?: string;
  all_day?: boolean;
}

export interface UpdateOrgEventDto {
  title?: string;
  description?: string;
  start_date?: string;
  /** null clears the end date; leaving it out keeps the stored one. */
  end_date?: string | null;
  all_day?: boolean;
}

