export interface Department {
  id: number;
  name: string;
  description?: string;
  organization_id: number;
  created_at: string;
  updated_at: string;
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
  organization_id: number;
}

export interface UpdateDepartmentDto {
  name?: string;
  description?: string;
  organization_id?: number;
}

export interface DepartmentQueryDto {
  page?: number;
  limit?: number;
  organization_id?: number;
  search?: string;
}

export interface DepartmentResponse {
  data: Department;
  message: string;
  status: number;
}

export interface DepartmentListResponse {
  data: Department[];
  message: string;
  status: number;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
