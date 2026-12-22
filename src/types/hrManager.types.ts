// HR Manager Types for Redux Store

export interface HRManager {
  id: number;
  user_id: number;
  name: string;
  email: string;
  phone?: string;
  department: string;
  department_id?: number;
  position?: string;
  status: 'Active' | 'Inactive';
  permissions: string[];
  lastActive?: string;
  createdBy?: string;
  created_at?: string;
  updated_at?: string;
  avatar?: string;
}

export interface CreateHRManagerDto {
  user_id: number;
  department_id?: number;
  permissions: string[];
  status?: 'Active' | 'Inactive';
}

export interface UpdateHRManagerDto {
  department_id?: number;
  position?: string | null;
  permissions?: string[];
  status?: 'Active' | 'Inactive';
}

export interface HRManagerFilters {
  searchTerm?: string;
  department?: string;
  status?: string;
}

export interface HRManagerState {
  hrManagers: HRManager[];
  selectedHRManager: HRManager | null;
  filters: HRManagerFilters;
  isLoading: boolean;
  error: string | null;
  totalCount: number;
  currentPage: number;
  pageSize: number;
}


