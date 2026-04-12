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
}

export interface UpdateEmployeeDto {
  department_id?: number;
  position?: string;
  salary?: number;
  manager_id?: number;
  status?: 'Active' | 'Inactive' | 'On Leave' | 'Terminated';
}

export interface EmployeeFilters {
  searchTerm?: string;
  department?: string;
  status?: string;
  manager?: string;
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


