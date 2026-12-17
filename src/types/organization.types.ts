export interface Organization {
  id: number;
  name: string;
  logo_url?: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
  timezone?: string;
  plan_id?: number | null;
  status?: 'active' | 'inactive' | 'pending';
  created_at: string;
  updated_at?: string;
  _count?: {
    users: number;
    departments: number;
  };
}

export interface UpdateOrganizationDto {
  name?: string;
  logo_url?: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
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
  organization_id: number;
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
  end_date?: string;
  all_day: boolean;
  created_by: number;
  created_at: string;
}

