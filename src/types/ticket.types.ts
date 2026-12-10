// Ticket Category Enum
export enum TICKET_CATEGORY {
  IT_SUPPORT = 'it_support',
  HR_INQUIRY = 'hr_inquiry',
  FACILITIES = 'facilities',
  PAYROLL = 'payroll',
  LEAVE_REQUEST = 'leave_request',
  ATTENDANCE = 'attendance',
  BENEFITS = 'benefits',
  OTHER = 'other',
}

// Ticket Priority Enum
export enum TICKET_PRIORITY {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent',
}

// Ticket Status Enum
export enum TICKET_STATUS {
  OPEN = 'open',
  IN_PROGRESS = 'in_progress',
  CLOSED = 'closed',
}

// Assigned User Interface
export interface AssignedUser {
  id: number;
  name: string;
  email: string;
}

// Ticket Interface
export interface Ticket {
  id: number;
  employee_id: number;
  title: string;
  description: string | null;
  category: TICKET_CATEGORY;
  priority: TICKET_PRIORITY;
  status: TICKET_STATUS;
  assigned_to: number | null;
  assigned_user: AssignedUser | null;
  resolution: string | null;
  resolved_at: string | null;
  resolved_by: number | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  /** Oldest first. Present on detail and status-change responses (TICKET-03). */
  status_history?: TicketStatusHistoryEntry[];
  answers?: TicketAnswer[];
}

export enum TICKET_QUESTION_TYPE {
  TEXT = 'text',
  SELECT = 'select',
}

export const QUESTION_TYPE_LABELS: Record<TICKET_QUESTION_TYPE, string> = {
  [TICKET_QUESTION_TYPE.TEXT]: 'Text',
  [TICKET_QUESTION_TYPE.SELECT]: 'Select',
};

export const TICKET_QUESTION_LIMITS = {
  PER_CATEGORY: 20,
  OPTIONS: 20,
  OPTION_LENGTH: 100,
  LABEL_LENGTH: 200,
  ANSWER_LENGTH: 1000,
} as const;

export interface TicketQuestion {
  id: number;
  category: string;
  label: string;
  answer_type: TICKET_QUESTION_TYPE;
  options: string[];
  is_required: boolean;
}

export interface TicketQuestionInput {
  category?: TICKET_CATEGORY;
  label: string;
  answer_type: TICKET_QUESTION_TYPE;
  options?: string[];
  is_required?: boolean;
}

export interface TicketAnswer {
  id: number;
  question_id: number;
  question_label: string;
  answer: string;
}

export interface TicketAnswerInput {
  question_id: number;
  answer: string;
}

// One status change on a ticket (TICKET-03)
export interface TicketStatusHistoryEntry {
  id: number;
  from_status: TICKET_STATUS | null;
  to_status: TICKET_STATUS;
  note: string | null;
  changed_by_name: string | null;
  created_at: string;
}

export interface TicketComment {
  id: number;
  body: string;
  created_at: string;
  author_name: string | null;
}

export interface PaginatedTicketComments {
  items: TicketComment[];
  total: number;
}

// Create Ticket DTO
export interface CreateTicketDto {
  title: string;
  description?: string;
  category: TICKET_CATEGORY;
  priority?: TICKET_PRIORITY;
  answers?: TicketAnswerInput[];
}

// Update Ticket DTO
export interface UpdateTicketDto {
  title?: string;
  description?: string;
  priority?: TICKET_PRIORITY;
  category?: TICKET_CATEGORY;
}

// Ticket Query DTO (for filtering)
export interface TicketQueryDto {
  page?: number;
  limit?: number;
  status?: TICKET_STATUS;
  priority?: TICKET_PRIORITY;
  category?: TICKET_CATEGORY;
  created_from?: string;
  created_to?: string;
  search?: string;
  assigned_to?: number;
  employee_id?: number;
}

// Pagination Meta
export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Paginated Ticket Response
export interface PaginatedTicketResponse {
  items: Ticket[];
  meta: PaginationMeta;
}

// API Response Types
export interface TicketResponse {
  success: boolean;
  message: string;
  data: Ticket;
}

export interface TicketListResponse {
  success: boolean;
  message: string;
  data: PaginatedTicketResponse;
}

// Category Display Labels
export const CATEGORY_LABELS: Record<TICKET_CATEGORY, string> = {
  [TICKET_CATEGORY.IT_SUPPORT]: 'IT Support',
  [TICKET_CATEGORY.HR_INQUIRY]: 'HR Inquiry',
  [TICKET_CATEGORY.FACILITIES]: 'Facilities',
  [TICKET_CATEGORY.PAYROLL]: 'Payroll',
  [TICKET_CATEGORY.LEAVE_REQUEST]: 'Leave Request',
  [TICKET_CATEGORY.ATTENDANCE]: 'Attendance',
  [TICKET_CATEGORY.BENEFITS]: 'Benefits',
  [TICKET_CATEGORY.OTHER]: 'Other',
};

// Priority Display Labels
export const PRIORITY_LABELS: Record<TICKET_PRIORITY, string> = {
  [TICKET_PRIORITY.LOW]: 'Low',
  [TICKET_PRIORITY.MEDIUM]: 'Medium',
  [TICKET_PRIORITY.HIGH]: 'High',
  [TICKET_PRIORITY.URGENT]: 'Urgent',
};

// Status Display Labels
// Status changes HR/Admin may make; mirrors TICKET_STATUS_TRANSITIONS on the backend
export const STATUS_TRANSITIONS: Record<TICKET_STATUS, TICKET_STATUS[]> = {
  [TICKET_STATUS.OPEN]: [TICKET_STATUS.IN_PROGRESS, TICKET_STATUS.CLOSED],
  [TICKET_STATUS.IN_PROGRESS]: [TICKET_STATUS.OPEN, TICKET_STATUS.CLOSED],
  [TICKET_STATUS.CLOSED]: [TICKET_STATUS.OPEN],
};

export const STATUS_LABELS: Record<TICKET_STATUS, string> = {
  [TICKET_STATUS.OPEN]: 'Open',
  [TICKET_STATUS.IN_PROGRESS]: 'In Progress',
  [TICKET_STATUS.CLOSED]: 'Closed',
};

