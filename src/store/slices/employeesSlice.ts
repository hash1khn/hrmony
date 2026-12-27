import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Employee, EmployeeFilters, CreateEmployeeDto, UpdateEmployeeDto, EmployeeState } from '@/types/employee.types';
import { apiClient } from '@/lib/api';
import { csvTextToEmployeeRows } from '@/lib/csvEmployeeImport';

export function buildCreateEmployeeApiPayload(employeeData: any): any {
  const apiData: any = {
    email: employeeData.email,
    first_name: employeeData.first_name,
    last_name: employeeData.last_name,
  };

  if (employeeData.phone !== undefined && employeeData.phone !== '') {
    apiData.phone = employeeData.phone;
  }
  if (employeeData.department_id !== undefined) {
    apiData.department_id = employeeData.department_id;
  }
  if (employeeData.position !== undefined && employeeData.position !== '') {
    apiData.position = employeeData.position;
  }
  if (employeeData.hire_date !== undefined && employeeData.hire_date !== '') {
    apiData.hire_date = employeeData.hire_date;
  }
  if (employeeData.salary !== undefined && employeeData.salary !== null) {
    apiData.salary = employeeData.salary;
  }
  if (employeeData.manager_id !== undefined && employeeData.manager_id !== null) {
    apiData.manager_id = employeeData.manager_id;
  }
  if (employeeData.ismanager !== undefined) {
    apiData.ismanager = employeeData.ismanager;
  }
  if (typeof employeeData.probation_duration_months === 'number') {
    apiData.probation_duration_months = employeeData.probation_duration_months;
  }
  if (employeeData.status !== undefined) {
    const statusMap: Record<string, string> = {
      Active: 'employed',
      Inactive: 'terminated',
      'On Leave': 'on_leave',
      Terminated: 'terminated',
    };
    apiData.employment_status = statusMap[employeeData.status] || 'employed';
  }
  if (employeeData.role !== undefined && employeeData.role !== '') {
    apiData.role = employeeData.role;
  }
  if (employeeData.work_model) {
    apiData.work_model = employeeData.work_model;
  }
  if (Array.isArray(employeeData.allowances) && employeeData.allowances.length > 0) {
    apiData.allowances = employeeData.allowances;
  }
  if (
    employeeData.package &&
    typeof employeeData.package === 'object' &&
    Object.keys(employeeData.package).length > 0
  ) {
    apiData.package = employeeData.package;
  }
  if (Array.isArray(employeeData.bonuses) && employeeData.bonuses.length > 0) {
    apiData.bonuses = employeeData.bonuses;
  }
  if (Array.isArray(employeeData.loans) && employeeData.loans.length > 0) {
    apiData.loans = employeeData.loans;
  }

  Object.keys(apiData).forEach((key) => {
    if (
      apiData[key] === undefined ||
      (typeof apiData[key] === 'string' &&
        apiData[key].trim() === '' &&
        key !== 'email' &&
        key !== 'first_name' &&
        key !== 'last_name')
    ) {
      delete apiData[key];
    }
  });

  return apiData;
}

export type BulkImportEmployeesArg =
  | File
  | {
      file: File;
      departmentNameToId?: Record<string, number>;
      importerIsAdmin?: boolean;
    };

const managerName = (manager?: { first_name?: string | null; last_name?: string | null } | null) =>
  manager ? `${manager.first_name || ''} ${manager.last_name || ''}`.trim() : '';

// Helper function to transform API response to Employee type
const transformEmployeeFromAPI = (apiEmployee: any): Employee => {
  const employmentStatusMap: Record<string, 'Active' | 'Inactive' | 'On Leave' | 'Terminated'> = {
    'employed': 'Active',
    'probation': 'Active',
    'on_leave': 'On Leave',
    'resigned': 'Terminated',
    'terminated': 'Terminated',
  };

  // Extract nested user data
  const userData = apiEmployee.users_employees_user_idTousers || {};
  const departmentData = apiEmployee.departments || {};

  return {
    id: apiEmployee.user_id || userData.id || apiEmployee.id || 0,
    employee_id: apiEmployee.employee_id || `EMP${String(apiEmployee.user_id || userData.id || apiEmployee.id || '').padStart(3, '0')}`,
    user_id: apiEmployee.user_id || userData.id,
    name: `${userData.first_name || ''} ${userData.last_name || ''}`.trim() || apiEmployee.name || 'Unknown',
    first_name: userData.first_name || '',
    last_name: userData.last_name || '',
    email: userData.email || apiEmployee.email || '',
    phone: userData.phone || apiEmployee.phone || null,
    department: departmentData.name || apiEmployee.department || '',
    department_id: apiEmployee.department_id,
    position: apiEmployee.position || '',
    role: userData.role || apiEmployee.role || '',
    status: employmentStatusMap[apiEmployee.employment_status] || 'Active',
    salary: apiEmployee.salary ? Number(apiEmployee.salary) : undefined,
    hireDate: apiEmployee.hire_date ? new Date(apiEmployee.hire_date).toISOString().split('T')[0] : apiEmployee.hireDate || '',
    manager: managerName(apiEmployee.users_employees_manager_idTousers) || apiEmployee.manager || undefined,
    manager_id: apiEmployee.manager_id || null,
    ismanager: Boolean(apiEmployee.ismanager),
    avatar: userData.image_url || apiEmployee.avatar,
    outgoing: apiEmployee.employment_status === 'resigned' || apiEmployee.employment_status === 'terminated',
    cnic: userData.cnic || apiEmployee.cnic,
    gender: userData.gender,
    address: userData.address,
    linkedin_url: userData.linkedin_url,
    twitter_url: userData.twitter_url,
    instagram_url: userData.instagram_url,
    employment_type: apiEmployee.employment_type,
    work_model: apiEmployee.work_model,
    employment_status: apiEmployee.employment_status,
    probation_start_date: apiEmployee.probation_start_date,
    probation_duration_months: apiEmployee.probation_duration_months,
    probation_end_date: apiEmployee.probation_end_date,
    probation_status: apiEmployee.probation_status,
    dob: userData.date_of_birth ? String(userData.date_of_birth).slice(0, 10) : undefined,
    leaving_date: apiEmployee.leaving_date ? String(apiEmployee.leaving_date).slice(0, 10) : undefined,
    work_province: apiEmployee.work_province,
    eobi_enrolled: Boolean(apiEmployee.eobi_enrolled),
    eobi_number: apiEmployee.eobi_number,
    social_security_enrolled: Boolean(apiEmployee.social_security_enrolled),
    social_security_number: apiEmployee.social_security_number,
    leave_balances: apiEmployee.leave_balances,
    employee_allowances: apiEmployee.employee_allowances,
    created_at: apiEmployee.created_at || userData.created_at,
    updated_at: apiEmployee.updated_at || userData.updated_at,
  };
};

// Initial state
const initialState: EmployeeState = {
  employees: [],
  selectedEmployee: null,
  selectedEmployeeRequestId: null,
  employeesRequestId: null,
  filters: {},
  isLoading: false,
  error: null,
  totalCount: 0,
  currentPage: 1,
  pageSize: 10,
  myEmployee: null,
  myEmployeeLoading: false,
};

// Async Thunks for API calls
export const fetchEmployees = createAsyncThunk(
  'employees/fetchEmployees',
  async (params?: { page?: number; pageSize?: number; filters?: EmployeeFilters }) => {
    try {
      const page = params?.page || 1;
      const requestedLimit = params?.pageSize || 10;
      const limit = Math.min(Math.max(requestedLimit, 1), 100);
      const filters = params?.filters || {};

      // Map EmployeeFilters to API query parameters
      const apiParams: any = {
        page,
        limit,
      };

      if (filters.searchTerm) {
        apiParams.search = filters.searchTerm;
      }
      if (filters.department) {
        // If department is a number (ID), use department_id
        const deptId = parseInt(filters.department);
        if (!isNaN(deptId)) {
          apiParams.department_id = deptId;
        }
      }
      if (filters.status) {
        // Map status to employment_status as per API spec
        const statusMap: Record<string, string> = {
          'Active': 'employed',
          'Inactive': 'terminated',
          'On Leave': 'on_leave',
          'Terminated': 'terminated',
        };
        apiParams.employment_status = statusMap[filters.status] || filters.status;
      }
      if (filters.workModel) {
        apiParams.work_model = filters.workModel;
      }
      if (filters.manager) {
        const managerId = parseInt(filters.manager);
        if (!isNaN(managerId)) {
          apiParams.manager_id = managerId;
        }
      }

      console.log('Fetching employees with params:', apiParams);
      const response = await apiClient.searchEmployees(apiParams);
      console.log('Search employees response:', response);
      
      if (response && response.data) {
        // Handle both paginated and non-paginated responses
        if (response.data.items && Array.isArray(response.data.items)) {
          const employees = response.data.items.map(transformEmployeeFromAPI);
          const totalCount = response.data.pagination?.total || response.data.items.length;
          
          return {
            employees,
            totalCount,
          };
        } else if (Array.isArray(response.data)) {
          // Handle case where data is directly an array
          const employees = response.data.map(transformEmployeeFromAPI);
          return {
            employees,
            totalCount: employees.length,
          };
        }
      }
      
      return {
        employees: [],
        totalCount: 0,
      };
    } catch (error: any) {
      console.error('Fetch employees error:', error);
      const errorMessage = error?.message || error?.response?.data?.message || 'Failed to fetch employees';
      throw new Error(errorMessage);
    }
  }
);

export const fetchMyEmployee = createAsyncThunk(
  'employees/fetchMyEmployee',
  async (options: { fromUserProfile?: boolean } | undefined, { rejectWithValue }) => {
    try {
      // GET /employee/me refuses HR managers, who read their own record from the user profile instead
      if (options?.fromUserProfile) {
        const { data } = await apiClient.get<any>('/user/profile');
        const record = data?.employees_employees_user_idTousers;
        const employee = Array.isArray(record) ? record[0] : record;
        return employee ? { ...employee, users_employees_user_idTousers: data } : null;
      }
      const response = await apiClient.getMyEmployee();
      // Return raw data so profile page can access all nested fields (cnic, dob, etc.)
      return response?.data ?? null;
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to fetch profile');
    }
  }
);

export const fetchEmployeeById = createAsyncThunk(
  'employees/fetchEmployeeById',
  async (id: number) => {
    try {
      const response = await apiClient.getEmployeeById(id);
      
      if (response.data) {
        return transformEmployeeFromAPI(response.data);
      }
      
      return null;
    } catch (error: any) {
      throw new Error(error.message || 'Failed to fetch employee');
    }
  }
);

export const createEmployee = createAsyncThunk(
  'employees/createEmployee',
  async (employeeData: (CreateEmployeeDto & {
    first_name?: string;
    last_name?: string;
    email?: string;
    phone?: string;
  }) | any) => {
    try {
      const apiData = buildCreateEmployeeApiPayload(employeeData);

      const response = await apiClient.createEmployee(apiData);
      
      if (response && response.data) {
        const transformedEmployee = transformEmployeeFromAPI(response.data);
        // Preserve temporaryPassword if it exists in the response
        const result: any = transformedEmployee;
        if (response.data.temporaryPassword) {
          result.temporaryPassword = response.data.temporaryPassword;
        }
        return result;
      }
      
      throw new Error(response?.message || 'Failed to create employee: No data returned');
    } catch (error: any) {
      console.error('Create employee error:', error);
      const errorMessage = error?.message || error?.response?.data?.message || 'Failed to create employee';
      throw new Error(errorMessage);
    }
  }
);

export const updateEmployee = createAsyncThunk(
  'employees/updateEmployee',
  async ({ id, data }: { id: number; data: UpdateEmployeeDto }) => {
    // The edit form sends only the fields it changed, already in API format,
    // so null (clear) and blank values reach the API as they are.
    const response = await apiClient.updateEmployee(id, data);
    if (response.data) {
      return transformEmployeeFromAPI(response.data);
    }
    throw new Error(response.message || 'Failed to update employee');
  }
);

export const deleteEmployee = createAsyncThunk(
  'employees/deleteEmployee',
  async (id: number) => {
    try {
      await apiClient.deleteEmployee(id);
      return id;
    } catch (error: any) {
      throw new Error(error.message || 'Failed to delete employee');
    }
  }
);

export const bulkImportEmployees = createAsyncThunk(
  'employees/bulkImport',
  async (payload: BulkImportEmployeesArg): Promise<{
    created: number;
    failed: number;
    errors: string[];
    message: string;
  }> => {
    const file = payload instanceof File ? payload : payload.file;
    const departmentNameToId =
      payload instanceof File ? {} : payload.departmentNameToId ?? {};
    const importerIsAdmin =
      payload instanceof File ? false : Boolean(payload.importerIsAdmin);

    const lower = file.name.toLowerCase();
    if (!lower.endsWith('.csv')) {
      throw new Error(
        'Bulk import supports CSV only. Save or export your spreadsheet as .csv.',
      );
    }

    const text = await file.text();
    const rows = csvTextToEmployeeRows(text, departmentNameToId, importerIsAdmin);

    const employees = rows.map((row) => buildCreateEmployeeApiPayload(row));

    const CHUNK_SIZE = 100;
    const errors: string[] = [];
    let created = 0;
    let failed = 0;

    for (let offset = 0; offset < employees.length; offset += CHUNK_SIZE) {
      const chunk = employees.slice(offset, offset + CHUNK_SIZE);
      const response = await apiClient.bulkCreateEmployees({ employees: chunk });
      const summary = (response as { data?: { created: number; failed: number; results: Array<{ index: number; email: string; success: boolean; message?: string }> } })?.data;

      if (!summary || typeof summary.created !== 'number') {
        throw new Error('Invalid response from employee bulk-create API.');
      }

      created += summary.created;
      failed += summary.failed;

      for (const r of summary.results) {
        if (!r.success) {
          errors.push(
            `Row ${offset + r.index + 1} (${r.email}): ${r.message || 'Failed'}`,
          );
        }
      }
    }

    const message =
      failed === 0
        ? `Successfully imported ${created} employee(s).`
        : `Imported ${created} employee(s); ${failed} row(s) failed.`;

    if (created === 0 && failed > 0) {
      throw new Error(
        errors.slice(0, 5).join(' ') + (failed > 5 ? ` …and ${failed - 5} more.` : ''),
      );
    }

    return { created, failed, errors, message };
  },
);

// Employees Slice
const employeesSlice = createSlice({
  name: 'employees',
  initialState,
  reducers: {
    setSelectedEmployee: (state, action: PayloadAction<Employee | null>) => {
      state.selectedEmployee = action.payload;
    },
    setFilters: (state, action: PayloadAction<EmployeeFilters>) => {
      // Replace, not merge: a cleared filter is simply missing from the payload
      state.filters = action.payload;
    },
    clearFilters: (state) => {
      state.filters = {};
    },
    setCurrentPage: (state, action: PayloadAction<number>) => {
      state.currentPage = action.payload;
    },
    setPageSize: (state, action: PayloadAction<number>) => {
      state.pageSize = action.payload;
      state.currentPage = 1; // Reset to first page when page size changes
    },
    // Optimistic update for local state (before API call completes)
    addEmployeeOptimistic: (state, action: PayloadAction<Employee>) => {
      state.employees.unshift(action.payload);
      state.totalCount += 1;
    },
    updateEmployeeOptimistic: (state, action: PayloadAction<Employee>) => {
      const index = state.employees.findIndex(emp => emp.id === action.payload.id);
      if (index !== -1) {
        state.employees[index] = action.payload;
      }
    },
    removeEmployeeOptimistic: (state, action: PayloadAction<number>) => {
      state.employees = state.employees.filter(emp => emp.id !== action.payload);
      state.totalCount = Math.max(0, state.totalCount - 1);
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch Employees
    builder
      .addCase(fetchEmployees.pending, (state, action) => {
        state.isLoading = true;
        state.error = null;
        state.employeesRequestId = action.meta.requestId;
      })
      .addCase(fetchEmployees.fulfilled, (state, action) => {
        // A filter change can fire two fetches (old page, then page 1); keep only the latest.
        if (action.meta.requestId !== state.employeesRequestId) return;
        state.isLoading = false;
        state.employees = action.payload.employees;
        state.totalCount = action.payload.totalCount;
      })
      .addCase(fetchEmployees.rejected, (state, action) => {
        if (action.meta.requestId !== state.employeesRequestId) return;
        state.isLoading = false;
        state.error = action.error.message || 'Failed to fetch employees';
      });

    // Fetch Employee By ID
    builder
      .addCase(fetchEmployeeById.pending, (state, action) => {
        state.selectedEmployeeRequestId = action.meta.requestId;
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchEmployeeById.fulfilled, (state, action) => {
        if (action.meta.requestId !== state.selectedEmployeeRequestId) return;
        state.isLoading = false;
        state.selectedEmployee = action.payload;
        if (!action.payload) state.error = 'Employee not found';
      })
      .addCase(fetchEmployeeById.rejected, (state, action) => {
        if (action.meta.requestId !== state.selectedEmployeeRequestId) return;
        state.isLoading = false;
        state.error = action.error.message || 'Failed to fetch employee';
      });

    // Create Employee
    builder
      .addCase(createEmployee.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createEmployee.fulfilled, (state, action) => {
        state.isLoading = false;
        state.employees.unshift(action.payload);
        state.totalCount += 1;
      })
      .addCase(createEmployee.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to create employee';
      });

    // Update Employee
    builder
      // The edit dialog tracks its own saving state and shows its own errors.
      // Setting isLoading or error here would swap the whole detail page for
      // its loader or its "Employee Not Found" state.
      .addCase(updateEmployee.fulfilled, (state, action) => {
        const index = state.employees.findIndex(emp => emp.id === action.payload.id);
        if (index !== -1) {
          state.employees[index] = action.payload;
        }
        if (state.selectedEmployee?.id === action.payload.id) {
          state.selectedEmployee = action.payload;
        }
      });

    // Delete Employee
    builder
      .addCase(deleteEmployee.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteEmployee.fulfilled, (state, action) => {
        state.isLoading = false;
        state.employees = state.employees.filter(emp => emp.id !== action.payload);
        state.totalCount = Math.max(0, state.totalCount - 1);
        if (state.selectedEmployee?.id === action.payload) {
          state.selectedEmployee = null;
        }
      })
      .addCase(deleteEmployee.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to delete employee';
      });

    // Bulk import: do not toggle global isLoading (avoids blanking the table during many API calls)
    builder
      .addCase(bulkImportEmployees.rejected, (state, action) => {
        state.error = action.error.message || 'Failed to import employees';
      });

    // Fetch My Employee (own profile)
    builder
      .addCase(fetchMyEmployee.pending, (state) => { state.myEmployeeLoading = true; })
      .addCase(fetchMyEmployee.fulfilled, (state, action) => {
        state.myEmployeeLoading = false;
        state.myEmployee = action.payload;
      })
      .addCase(fetchMyEmployee.rejected, (state) => { state.myEmployeeLoading = false; });
  },
});

export const {
  setSelectedEmployee,
  setFilters,
  clearFilters,
  setCurrentPage,
  setPageSize,
  addEmployeeOptimistic,
  updateEmployeeOptimistic,
  removeEmployeeOptimistic,
  clearError,
} = employeesSlice.actions;

export default employeesSlice.reducer;

