export interface Department {
  id: number;
  name: string;
  description?: string;
  organization_id: number;
  created_at: string;
  head_id?: number | null;
  head?: {
    id: number;
    first_name: string | null;
    last_name: string | null;
  } | null;
  organizations?: {
    id: number;
    name: string;
  };
  _count?: {
    employees: number;
    jobs: number;
  };
}

export interface CreateDepartmentDto {
  name: string;
  description?: string;
  head_id?: number | null;
}

export interface UpdateDepartmentDto {
  name?: string;
  description?: string;
  head_id?: number | null;
}

export interface DepartmentQueryDto {
  page?: number;
  limit?: number;
  search?: string;
}

export interface DepartmentResponse {
  data: Department;
  status: number;
  message: string;
}

export interface DepartmentListResponse {
  data: Department[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  status: number;
  message: string;
}

export interface DepartmentEmployee {
  user_id: number;
  position: string;
  hire_date: string;
  salary: number;
  manager_id?: number;
  ismanager: boolean;
  employment_status: string;
  created_at: string;
  users_employees_user_idTousers: {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
    phone?: string;
    organizations: {
      id: number;
      name: string;
    };
  };
  departments: {
    id: number;
    name: string;
  };
  users_employees_manager_idTousers?: {
    id: number;
    first_name: string;
    last_name: string;
    organizations: {
      id: number;
      name: string;
    };
  };
}

export interface DepartmentJob {
  id: number;
  title: string;
  description?: string;
  requirements?: string;
  location?: string;
  salary_min?: number;
  salary_max?: number;
  employment_type: string;
  status: string;
  created_at: string;
  organizations: {
    id: number;
    name: string;
  };
  departments: {
    id: number;
    name: string;
  };
  users: {
    id: number;
    first_name: string;
    last_name: string;
    organizations: {
      id: number;
      name: string;
    };
  };
}
