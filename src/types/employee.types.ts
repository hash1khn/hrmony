import type { EmploymentStatus, EmploymentType, ProbationStatus, WorkModel } from "@/constants/employee.constant";
import type { WorkProvince } from "@/constants/statutory.constant";
import type { PackageKey } from "@/constants/payroll.constant";

// Employee Types for Redux Store

export interface Employee {
  id: number;
  employee_id: string;
  user_id?: number;
  name: string;
  first_name?: string;
  last_name?: string;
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
  manager_id?: number | null;
  ismanager?: boolean;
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
  leaving_date?: string;
  work_province?: WorkProvince | null;
  eobi_enrolled?: boolean;
  eobi_number?: string | null;
  social_security_enrolled?: boolean;
  social_security_number?: string | null;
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
  probation_duration_months?: number;
  hire_date: string;
  manager_id?: number;
  status?: 'Active' | 'Inactive' | 'On Leave' | 'Terminated';
  gender?: string;
  address?: string;
  employment_type?: string;
  work_model?: WorkModel | null;
  allowances?: { allowance_id: number; amount?: number }[];
  package?: Partial<Record<PackageKey, number>>;
  bonuses?: {
    type: 'commission' | 'bonus' | 'arrear' | 'retention' | 'others';
    amount: number;
    month?: number;
    year?: number;
    description?: string;
  }[];
  loans?: { loan_type?: string; total_amount: number; monthly_deduction: number; notes?: string }[];
}

// Mirrors PUT /employee/update/:id. An omitted field is left as it is; null
// clears a nullable field. Email cannot be changed here.
export interface UpdateEmployeeDto {
  first_name?: string;
  last_name?: string;
  phone?: string | null;
  date_of_birth?: string | null;
  cnic?: string;
  gender?: string;
  address?: string;
  linkedin_url?: string;
  twitter_url?: string;
  instagram_url?: string;
  department_id?: number | null;
  position?: string | null;
  hire_date?: string | null;
  leaving_date?: string | null;
  work_province?: WorkProvince | null;
  eobi_enrolled?: boolean;
  eobi_number?: string | null;
  social_security_enrolled?: boolean;
  social_security_number?: string | null;
  salary?: number;
  manager_id?: number | null;
  ismanager?: boolean;
  employment_status?: EmploymentStatus;
  employment_type?: EmploymentType;
  work_model?: WorkModel | null;
}

export interface ProbationDefault {
  default_duration_months: number | null;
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
  doc_type: string;
  file_name: string;
  uploaded_at: string;
}

export interface EmployeeDocumentPage {
  items: EmployeeDocument[];
  pagination: { total: number };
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
  selectedEmployeeRequestId: string | null;
  /** requestId of the latest list fetch; older responses are ignored so they can't overwrite newer ones. */
  employeesRequestId: string | null;
  filters: EmployeeFilters;
  isLoading: boolean;
  error: string | null;
  totalCount: number;
  currentPage: number;
  pageSize: number;
  myEmployee: any | null;
  myEmployeeLoading: boolean;
}


