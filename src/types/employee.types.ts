import type { ProbationStatus, WorkModel } from "@/constants/employee.constant";

// Employee Types for Redux Store

export interface Employee {
  id: number;
  employee_id: string;
  user_id?: number;
  name: string;
  email: string;
  phone?: string;
  department: string;
  department_id?: number;
  position?: string;
  role?: string;
  status: 'Active' | 'Inactive' | 'On Leave' | 'Terminated';
  salary?: number;
  hireDate: string;
  manager?: string;
  manager_id?: number;
  avatar?: string;
  outgoing?: boolean;
  cnic?: string | null;
  gender?: string;
  address?: string;
  linkedin_url?: string;
  twitter_url?: string;
  instagram_url?: string;
  employment_type?: string;
  work_model?: WorkModel | null;
  employment_status?: string;
  probation_start_date?: string | null;
  probation_duration_months?: number | null;
  probation_end_date?: string | null;
  probation_status?: ProbationStatus | null;
  dob?: string;
  leave_balances?: any[];
  employee_allowances?: any[];
  created_at?: string;
  updated_at?: string;
}

export interface CreateEmployeeDto {
  user_id?: number;
  employee_id: string;
  department_id: number;
  position: string;
  salary?: number;
  hire_date: string;
  manager_id?: number;
  status?: 'Active' | 'Inactive' | 'On Leave' | 'Terminated';
  gender?: string;
  address?: string;
  employment_type?: string;
  work_model?: WorkModel | null;
}

export interface UpdateEmployeeDto {
  department_id?: number;
  position?: string;
  salary?: number;
  manager_id?: number;
  status?: 'Active' | 'Inactive' | 'On Leave' | 'Terminated';
  gender?: string;
  address?: string;
  linkedin_url?: string;
  twitter_url?: string;
  instagram_url?: string;
  employment_type?: string;
  work_model?: WorkModel | null;
  cnic?: string;
}

export interface EmployeeBankDetails {
  employee_id: number;
  bank_name: string;
  account_title: string;
  account_number_masked: string;
  updated_at: string;
}

export interface SaveBankDetailsDto {
  bank_name: string;
  account_title: string;
  account_number: string;
}

export type EmployeeDocumentType =
  | "cnic"
  | "contract"
  | "offer_letter"
  | "education"
  | "experience"
  | "medical"
  | "other";

export interface EmployeeDocument {
  id: number;
  employee_id: number;
  doc_type: EmployeeDocumentType | string;
  file_name: string;
  uploaded_at: string;
}

export interface EmployeeDocumentPage {
  items: EmployeeDocument[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface EmployeeFilters {
  searchTerm?: string;
  department?: string;
  status?: string;
  manager?: string;
  workModel?: string;
}

export interface EmployeeState {
  employees: Employee[];
  selectedEmployee: Employee | null;
  filters: EmployeeFilters;
  isLoading: boolean;
  error: string | null;
  totalCount: number;
  currentPage: number;
  pageSize: number;
  myEmployee: any | null;
  myEmployeeLoading: boolean;
}


