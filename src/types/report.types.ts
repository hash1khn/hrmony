export type ReportType = 'employees' | 'attendance' | 'leave' | 'payroll' | 'recruitment';

export interface ReportPeriod {
  from: string;
  to: string;
}

export interface ReportPagination {
  page: number;
  limit: number;
  total: number;
  pages?: number;
  totalPages?: number;
}

export interface ReportResponse<TSummary = Record<string, unknown>, TItem = Record<string, unknown>> {
  period: ReportPeriod;
  summary: TSummary;
  items: TItem[];
  pagination: ReportPagination;
}

export interface ReportQuery {
  from?: string;
  to?: string;
  department_id?: number;
  employee_id?: number;
  page?: number;
  limit?: number;
  [key: string]: string | number | undefined;
}
