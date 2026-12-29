export interface Notification {
  id: number;
  type: string;
  title: string;
  body?: string | null;
  read_at?: string | null;
  source_kind?: string | null;
  source_id?: number | null;
  created_at: string;
  organization_id: number;
  recipient_user_id: number;
}

export interface NotificationPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface NotificationListResponse {
  items: Notification[];
  pagination: NotificationPagination;
}

export interface UnreadCountResponse {
  count: number;
}

export const NOTIFICATION_CATEGORIES = ['tickets', 'announcements', 'leaves'] as const;

export type NotificationCategory = (typeof NOTIFICATION_CATEGORIES)[number];

export interface NotificationPreference {
  category: NotificationCategory;
  enabled: boolean;
}

export interface NotificationPreferenceSetting extends NotificationPreference {
  inherited: boolean;
}

export interface NotificationPreferencesResponse {
  preferences: NotificationPreferenceSetting[];
}

export const NOTIFICATION_TYPE = {
  TICKET_CREATED: 'TICKET_CREATED',
  TICKET_ASSIGNED: 'TICKET_ASSIGNED',
  TICKET_COMMENT: 'TICKET_COMMENT',
  ANNOUNCEMENT_PUBLISHED: 'ANNOUNCEMENT_PUBLISHED',
  PAYROLL_RUN_SUBMITTED: 'PAYROLL_RUN_SUBMITTED',
  LEAVE_REQUESTED: 'LEAVE_REQUESTED',
  LEAVE_APPROVED: 'LEAVE_APPROVED',
  LEAVE_REJECTED: 'LEAVE_REJECTED',
} as const;

export const NOTIFICATION_SOURCE_KIND = {
  TICKET: 'ticket',
  ANNOUNCEMENT: 'announcement',
  EMPLOYEE: 'employee',
  PAYROLL_RUN: 'payroll_run',
  LEAVE: 'leave',
} as const;
