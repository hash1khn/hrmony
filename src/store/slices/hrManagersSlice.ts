import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { HRManager, HRManagerFilters, CreateHRManagerDto, UpdateHRManagerDto, HRManagerState } from '@/types/hrManager.types';
import { apiClient } from '@/lib/api';

// Helper function to transform API employee response to HRManager type
const transformHRManagerFromAPI = (apiEmployee: any): HRManager => {
  const employmentStatusMap: Record<string, 'Active' | 'Inactive'> = {
    'employed': 'Active',
    'probation': 'Active',
    'on_leave': 'Active',
    'resigned': 'Inactive',
    'terminated': 'Inactive',
  };

  // Default permissions for HR Managers (role-based, not customizable)
  const defaultPermissions = ['employees', 'leaves', 'attendance', 'payroll', 'reports', 'announcements'];

  // Extract nested user data
  const userData = apiEmployee.users_employees_user_idTousers || {};
  const departmentData = apiEmployee.departments || {};

  return {
    id: apiEmployee.user_id || userData.id || apiEmployee.id || 0,
    user_id: apiEmployee.user_id || userData.id || apiEmployee.id || 0,
    name: `${userData.first_name || ''} ${userData.last_name || ''}`.trim() || apiEmployee.name || 'Unknown',
    email: userData.email || apiEmployee.email || '',
    phone: userData.phone || apiEmployee.phone || null,
    department: departmentData.name || apiEmployee.department || '',
    department_id: apiEmployee.department_id,
    position: apiEmployee.position ?? '',
    status: employmentStatusMap[apiEmployee.employment_status] || 'Active',
    permissions: apiEmployee.permissions || defaultPermissions,
    lastActive: apiEmployee.updated_at || userData.updated_at || new Date().toISOString().split('T')[0],
    createdBy: userData.created_by || 'Admin',
    created_at: apiEmployee.created_at || userData.created_at,
    updated_at: apiEmployee.updated_at || userData.updated_at,
    avatar: userData.image_url || apiEmployee.avatar,
  };
};

// Initial state
const initialState: HRManagerState = {
  hrManagers: [],
  selectedHRManager: null,
  filters: {},
  isLoading: false,
  error: null,
  totalCount: 0,
  currentPage: 1,
  pageSize: 10,
};

// Async Thunks for API calls
export const fetchHRManagers = createAsyncThunk(
  'hrManagers/fetchHRManagers',
  async (params?: { page?: number; pageSize?: number; filters?: HRManagerFilters }) => {
    try {
      const page = params?.page || 1;
      const limit = params?.pageSize || 10;
      const filters = params?.filters || {};

      // Use employee search endpoint with role=hr_manager filter
      const apiParams: any = {
        page,
        limit,
        role: 'hr_manager', // Filter for HR Managers only (lowercase as per API)
      };

      if (filters.searchTerm) {
        apiParams.search = filters.searchTerm;
      }
      if (filters.department) {
        const deptId = parseInt(filters.department);
        if (!isNaN(deptId)) {
          apiParams.department_id = deptId;
        }
      }
      if (filters.status) {
        const statusMap: Record<string, string> = {
          'Active': 'employed',
          'Inactive': 'terminated',
        };
        apiParams.employment_status = statusMap[filters.status] || filters.status;
      }

      console.log('Fetching HR managers with params:', apiParams);
      const response = await apiClient.searchEmployees(apiParams);
      console.log('Search HR managers response:', response);
      
      if (response && response.data) {
        // Handle both paginated and non-paginated responses
        if (response.data.items && Array.isArray(response.data.items)) {
          const hrManagers = response.data.items.map(transformHRManagerFromAPI);
          const totalCount = response.data.pagination?.total || response.data.items.length;
          
          return {
            hrManagers,
            totalCount,
          };
        } else if (Array.isArray(response.data)) {
          // Handle case where data is directly an array
          const hrManagers = response.data.map(transformHRManagerFromAPI);
          return {
            hrManagers,
            totalCount: hrManagers.length,
          };
        }
      }
      
      return {
        hrManagers: [],
        totalCount: 0,
      };
    } catch (error: any) {
      console.error('Fetch HR managers error:', error);
      const errorMessage = error?.message || error?.response?.data?.message || 'Failed to fetch HR managers';
      throw new Error(errorMessage);
    }
  }
);

export const fetchHRManagerById = createAsyncThunk(
  'hrManagers/fetchHRManagerById',
  async (id: number) => {
    try {
      const response = await apiClient.getEmployeeById(id);
      
      if (response.data) {
        // Verify it's an HR Manager by checking role
        const role = response.data.users_employees_user_idTousers?.role || response.data.role;
        if (role !== 'hr_manager' && role !== 'HR_MANAGER') {
          throw new Error('Employee is not an HR Manager');
        }
        
        return transformHRManagerFromAPI(response.data);
      }
      
      return null;
    } catch (error: any) {
      throw new Error(error.message || 'Failed to fetch HR manager');
    }
  }
);

export const createHRManager = createAsyncThunk(
  'hrManagers/createHRManager',
  async (hrManagerData: CreateHRManagerDto & { 
    first_name?: string;
    last_name?: string;
    email?: string;
    phone?: string;
    hire_date?: string;
    position?: string;
    salary?: number;
    ismanager?: boolean;
  }) => {
    try {
      // Use employee create endpoint with role=HR_MANAGER
      // API requires exact format as per Swagger documentation
      const apiData: any = {
        email: hrManagerData.email,
        first_name: hrManagerData.first_name,
        last_name: hrManagerData.last_name,
        role: 'hr_manager', // Use lowercase as per API
      };

      // Optional fields - only include if provided
      if (hrManagerData.phone !== undefined && hrManagerData.phone !== '') {
        apiData.phone = hrManagerData.phone;
      }
      if (hrManagerData.department_id !== undefined) {
        apiData.department_id = hrManagerData.department_id;
      }
      if (hrManagerData.position !== undefined && hrManagerData.position !== '') {
        apiData.position = hrManagerData.position;
      }
      if (hrManagerData.hire_date !== undefined && hrManagerData.hire_date !== '') {
        apiData.hire_date = hrManagerData.hire_date;
      }
      if (hrManagerData.salary !== undefined && hrManagerData.salary !== null) {
        apiData.salary = hrManagerData.salary;
      }
      if (hrManagerData.status !== undefined) {
        const statusMap: Record<string, string> = {
          'Active': 'employed',
          'Inactive': 'terminated',
        };
        apiData.employment_status = statusMap[hrManagerData.status] || 'employed';
      }
      if (hrManagerData.ismanager !== undefined) {
        apiData.ismanager = hrManagerData.ismanager;
      }

      console.log('Creating HR manager with data:', apiData);
      const response = await apiClient.createEmployee(apiData);
      console.log('Create HR manager response:', response);
      
      if (response && response.data) {
        const transformedHRManager = transformHRManagerFromAPI(response.data);
        // Preserve temporaryPassword if it exists in the response
        const result: any = transformedHRManager;
        if (response.data.temporaryPassword) {
          result.temporaryPassword = response.data.temporaryPassword;
        }
        return result;
      }
      
      throw new Error(response?.message || 'Failed to create HR manager: No data returned');
    } catch (error: any) {
      console.error('Create HR manager error:', error);
      const errorMessage = error?.message || error?.response?.data?.message || 'Failed to create HR manager';
      throw new Error(errorMessage);
    }
  }
);

export const updateHRManager = createAsyncThunk(
  'hrManagers/updateHRManager',
  async ({ id, data }: { id: number; data: UpdateHRManagerDto }) => {
    try {
      // Use employee update endpoint
      const apiData: any = {};

      if (data.department_id !== undefined) {
        apiData.department_id = data.department_id;
      }
      if (data.position !== undefined) {
        apiData.position = data.position;
      }
      if (data.status !== undefined) {
        const statusMap: Record<string, string> = {
          'Active': 'employed',
          'Inactive': 'terminated',
        };
        apiData.employment_status = statusMap[data.status] || data.status;
      }

      // Note: Permissions cannot be updated via API (role-based, not customizable)

      const response = await apiClient.updateEmployee(id, apiData);
      
      if (response.data) {
        return transformHRManagerFromAPI(response.data);
      }
      
      throw new Error('Failed to update HR manager: No data returned');
    } catch (error: any) {
      throw new Error(error.message || 'Failed to update HR manager');
    }
  }
);

export const deleteHRManager = createAsyncThunk(
  'hrManagers/deleteHRManager',
  async (id: number) => {
    try {
      // Use employee delete endpoint
      await apiClient.deleteEmployee(id);
      return id;
    } catch (error: any) {
      throw new Error(error.message || 'Failed to delete HR manager');
    }
  }
);

export const updateHRManagerPermissions = createAsyncThunk(
  'hrManagers/updatePermissions',
  async ({ id, permissions }: { id: number; permissions: string[] }) => {
    // Permissions are role-based and cannot be customized per HR Manager
    // This is a no-op that just updates local state
    throw new Error('HR Manager permissions are role-based and cannot be customized. All HR Managers have the same permissions.');
  }
);

// HR Managers Slice
const hrManagersSlice = createSlice({
  name: 'hrManagers',
  initialState,
  reducers: {
    setSelectedHRManager: (state, action: PayloadAction<HRManager | null>) => {
      state.selectedHRManager = action.payload;
    },
    setFilters: (state, action: PayloadAction<HRManagerFilters>) => {
      state.filters = { ...state.filters, ...action.payload };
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
    addHRManagerOptimistic: (state, action: PayloadAction<HRManager>) => {
      state.hrManagers.unshift(action.payload);
      state.totalCount += 1;
    },
    updateHRManagerOptimistic: (state, action: PayloadAction<HRManager>) => {
      const index = state.hrManagers.findIndex(hr => hr.id === action.payload.id);
      if (index !== -1) {
        state.hrManagers[index] = action.payload;
      }
    },
    removeHRManagerOptimistic: (state, action: PayloadAction<number>) => {
      state.hrManagers = state.hrManagers.filter(hr => hr.id !== action.payload);
      state.totalCount = Math.max(0, state.totalCount - 1);
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch HR Managers
    builder
      .addCase(fetchHRManagers.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchHRManagers.fulfilled, (state, action) => {
        state.isLoading = false;
        state.hrManagers = action.payload.hrManagers;
        state.totalCount = action.payload.totalCount;
      })
      .addCase(fetchHRManagers.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to fetch HR managers';
      });

    // Fetch HR Manager By ID
    builder
      .addCase(fetchHRManagerById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchHRManagerById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.selectedHRManager = action.payload;
      })
      .addCase(fetchHRManagerById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to fetch HR manager';
      });

    // Create HR Manager
    builder
      .addCase(createHRManager.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createHRManager.fulfilled, (state, action) => {
        state.isLoading = false;
        state.hrManagers.unshift(action.payload);
        state.totalCount += 1;
      })
      .addCase(createHRManager.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to create HR manager';
      });

    // Update HR Manager
    builder
      .addCase(updateHRManager.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateHRManager.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.hrManagers.findIndex(hr => hr.id === action.payload.id);
        if (index !== -1) {
          state.hrManagers[index] = action.payload;
        }
        if (state.selectedHRManager?.id === action.payload.id) {
          state.selectedHRManager = action.payload;
        }
      })
      .addCase(updateHRManager.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to update HR manager';
      });

    // Delete HR Manager
    builder
      .addCase(deleteHRManager.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteHRManager.fulfilled, (state, action) => {
        state.isLoading = false;
        state.hrManagers = state.hrManagers.filter(hr => hr.id !== action.payload);
        state.totalCount = Math.max(0, state.totalCount - 1);
        if (state.selectedHRManager?.id === action.payload) {
          state.selectedHRManager = null;
        }
      })
      .addCase(deleteHRManager.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to delete HR manager';
      });

    // Update Permissions (always rejects - permissions are role-based)
    builder
      .addCase(updateHRManagerPermissions.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateHRManagerPermissions.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to update permissions';
      });
  },
});

export const {
  setSelectedHRManager,
  setFilters,
  clearFilters,
  setCurrentPage,
  setPageSize,
  addHRManagerOptimistic,
  updateHRManagerOptimistic,
  removeHRManagerOptimistic,
  clearError,
} = hrManagersSlice.actions;

export default hrManagersSlice.reducer;

