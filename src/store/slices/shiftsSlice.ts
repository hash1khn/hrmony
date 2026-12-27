import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { apiClient } from '@/lib/api';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Shift {
  id: number;
  name: string;
  start_time: string;
  end_time: string;
  break_minutes?: number;
  grace_time?: number;
  effective_from?: string;
  effective_to?: string;
  department_id?: number | null;
  organization_id?: number;
  is_active?: boolean;
  created_at?: string;
  departments?: {
    id: number;
    name: string;
  };
}

export interface CreateShiftDto {
  name: string;
  start_time: string;
  end_time: string;
  break_minutes?: number;
  grace_time?: number;
  effective_from?: string;
  effective_to?: string;
  department_id?: number;
  organization_id?: number;
  is_active?: boolean;
}

export interface UpdateShiftDto {
  name?: string;
  start_time?: string;
  end_time?: string;
  break_minutes?: number;
  grace_time?: number;
  effective_from?: string;
  effective_to?: string;
  department_id?: number | null;
  organization_id?: number;
  is_active?: boolean;
}

export interface ShiftQueryDto {
  page?: number;
  limit?: number;
  search?: string;
  name?: string;
}

export interface ShiftAssignment {
  id: number;
  employee_id: number;
  shift_id: number;
  effective_from: string;
  effective_to?: string | null;
  created_at?: string;
  employees?: {
    user_id: number;
    department_id: number;
    position: string;
    users_employees_user_idTousers?: {
      id: number;
      first_name: string;
      last_name: string;
    };
  };
  shifts?: {
    id: number;
    name: string;
    start_time: string;
    end_time: string;
  };
}

export interface AssignEmployeeToShiftDto {
  employee_id: number;
  shift_id: number;
  effective_from: string;
  effective_to?: string;
}

export interface UpdateAssignmentDto {
  shift_id?: number;
  effective_from?: string;
  effective_to?: string;
}

export interface ShiftSchedule {
  id: number;
  employee_id: number;
  shift_id: number;
  date: string;
  employees?: {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
  };
  shifts?: {
    id: number;
    name: string;
    start_time: string;
    end_time: string;
  };
}

export interface CreateShiftScheduleDto {
  employee_id: number;
  shift_id: number;
  date: string;
}

export interface UpdateShiftScheduleDto {
  shift_id?: number;
  date?: string;
}

export interface ShiftsFilters {
  search?: string;
  department_id?: number;
  is_active?: boolean;
}

export interface ShiftsState {
  shifts: Shift[];
  selectedShift: Shift | null;
  assignments: ShiftAssignment[];
  schedules: ShiftSchedule[];
  filters: ShiftsFilters;
  /** requestId of the latest shifts fetch; older responses are ignored. */
  shiftsRequestId: string | null;
  isLoading: boolean;
  error: string | null;
  totalCount: number;
  currentPage: number;
  pageSize: number;
}

// ─── Transform helpers ────────────────────────────────────────────────────────

const transformShiftFromAPI = (apiItem: any): Shift => ({
  id: apiItem.id,
  name: apiItem.name || '',
  start_time: apiItem.start_time || '',
  end_time: apiItem.end_time || '',
  break_minutes: apiItem.break_minutes ?? undefined,
  grace_time: apiItem.grace_time ?? undefined,
  effective_from: apiItem.effective_from ?? undefined,
  effective_to: apiItem.effective_to ?? undefined,
  department_id: apiItem.department_id ?? null,
  organization_id: apiItem.organization_id ?? undefined,
  is_active: apiItem.is_active ?? true,
  created_at: apiItem.created_at ?? undefined,
  departments: apiItem.departments
    ? { id: apiItem.departments.id, name: apiItem.departments.name }
    : undefined,
});

const transformAssignmentFromAPI = (apiItem: any): ShiftAssignment => ({
  id: apiItem.id,
  employee_id: apiItem.employee_id,
  shift_id: apiItem.shift_id,
  effective_from: apiItem.effective_from || '',
  effective_to: apiItem.effective_to ?? null,
  created_at: apiItem.created_at ?? undefined,
  employees: apiItem.employees ?? undefined,
  shifts: apiItem.shifts ?? undefined,
});

const transformScheduleFromAPI = (apiItem: any): ShiftSchedule => ({
  id: apiItem.id,
  employee_id: apiItem.employee_id,
  shift_id: apiItem.shift_id,
  date: apiItem.date || '',
  employees: apiItem.employees ?? undefined,
  shifts: apiItem.shifts ?? undefined,
});

// ─── Helpers ──────────────────────────────────────────────────────────────────

const extractShiftsArray = (responseData: any): Shift[] => {
  if (!responseData) return [];
  if (Array.isArray(responseData)) return responseData.map(transformShiftFromAPI);
  if (Array.isArray(responseData.items)) return responseData.items.map(transformShiftFromAPI);
  if (Array.isArray(responseData.data)) return responseData.data.map(transformShiftFromAPI);
  if (Array.isArray(responseData.shifts)) return responseData.shifts.map(transformShiftFromAPI);
  return [];
};

const extractItemsArray = <T>(
  responseData: any,
  transform: (item: any) => T
): T[] => {
  if (!responseData) return [];
  if (Array.isArray(responseData)) return responseData.map(transform);
  if (Array.isArray(responseData.items)) return responseData.items.map(transform);
  if (Array.isArray(responseData.data)) return responseData.data.map(transform);
  return [];
};

// ─── Initial state ────────────────────────────────────────────────────────────

const initialState: ShiftsState = {
  shifts: [],
  selectedShift: null,
  assignments: [],
  schedules: [],
  filters: {},
  shiftsRequestId: null,
  isLoading: false,
  error: null,
  totalCount: 0,
  currentPage: 1,
  pageSize: 10,
};

// ─── Async Thunks ─────────────────────────────────────────────────────────────

export const fetchShifts = createAsyncThunk(
  'shifts/fetchShifts',
  async (query?: ShiftQueryDto) => {
    try {
      const response = await apiClient.getShifts(query);
      const payload = (response as any)?.data;
      const shifts = extractShiftsArray(payload);
      const totalCount =
        payload?.total ??
        payload?.pagination?.total ??
        shifts.length;
      return { shifts, totalCount };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to fetch shifts';
      throw new Error(msg);
    }
  }
);

export const fetchShiftById = createAsyncThunk(
  'shifts/fetchShiftById',
  async (id: number) => {
    try {
      const response = await apiClient.getShiftById(id);
      if (response?.data) return transformShiftFromAPI(response.data);
      return null;
    } catch (err: unknown) {
      throw new Error(err instanceof Error ? err.message : 'Failed to fetch shift');
    }
  }
);

export const createShift = createAsyncThunk(
  'shifts/createShift',
  async (data: CreateShiftDto) => {
    try {
      const response = await apiClient.createShift(data);
      if (response?.data) return transformShiftFromAPI(response.data);
      throw new Error('No data returned from createShift');
    } catch (err: unknown) {
      throw new Error(err instanceof Error ? err.message : 'Failed to create shift');
    }
  }
);

export const updateShift = createAsyncThunk(
  'shifts/updateShift',
  async ({ id, data }: { id: number; data: UpdateShiftDto }) => {
    try {
      const response = await apiClient.updateShift(id, data);
      if (response?.data) return transformShiftFromAPI(response.data);
      throw new Error('No data returned from updateShift');
    } catch (err: unknown) {
      throw new Error(err instanceof Error ? err.message : 'Failed to update shift');
    }
  }
);

export const deleteShift = createAsyncThunk(
  'shifts/deleteShift',
  async (id: number) => {
    try {
      await apiClient.deleteShift(id);
      return id;
    } catch (err: unknown) {
      throw new Error(err instanceof Error ? err.message : 'Failed to delete shift');
    }
  }
);

export const fetchShiftAssignments = createAsyncThunk(
  'shifts/fetchShiftAssignments',
  async (query?: { page?: number; limit?: number; employee_id?: number; shift_id?: number }) => {
    try {
      const response = await apiClient.getShiftAssignments(query);
      const assignments = extractItemsArray(response?.data, transformAssignmentFromAPI);
      return assignments;
    } catch (err: unknown) {
      throw new Error(err instanceof Error ? err.message : 'Failed to fetch shift assignments');
    }
  }
);

export const assignEmployeeToShift = createAsyncThunk(
  'shifts/assignEmployeeToShift',
  async (data: AssignEmployeeToShiftDto) => {
    try {
      const response = await apiClient.assignEmployeeToShift(data);
      if (response?.data) return transformAssignmentFromAPI(response.data);
      throw new Error('No data returned from assignEmployeeToShift');
    } catch (err: unknown) {
      throw new Error(err instanceof Error ? err.message : 'Failed to assign employee to shift');
    }
  }
);

export const updateShiftAssignment = createAsyncThunk(
  'shifts/updateShiftAssignment',
  async ({ id, data }: { id: number; data: UpdateAssignmentDto }) => {
    try {
      const response = await apiClient.updateShiftAssignment(id, data);
      if (response?.data) return transformAssignmentFromAPI(response.data);
      throw new Error('No data returned from updateShiftAssignment');
    } catch (err: unknown) {
      throw new Error(
        err instanceof Error ? err.message : 'Failed to update shift assignment'
      );
    }
  }
);

export const deleteShiftAssignment = createAsyncThunk(
  'shifts/deleteShiftAssignment',
  async (id: number) => {
    try {
      await apiClient.deleteShiftAssignment(id);
      return id;
    } catch (err: unknown) {
      throw new Error(
        err instanceof Error ? err.message : 'Failed to delete shift assignment'
      );
    }
  }
);

export const fetchShiftSchedules = createAsyncThunk(
  'shifts/fetchShiftSchedules',
  async (query?: { page?: number; limit?: number; employee_id?: number; shift_id?: number; date?: string }) => {
    try {
      const response = await apiClient.getShiftSchedules(query);
      const schedules = extractItemsArray(response?.data, transformScheduleFromAPI);
      return schedules;
    } catch (err: unknown) {
      throw new Error(err instanceof Error ? err.message : 'Failed to fetch shift schedules');
    }
  }
);

export const createShiftSchedule = createAsyncThunk(
  'shifts/createShiftSchedule',
  async (data: CreateShiftScheduleDto) => {
    try {
      const response = await apiClient.createShiftSchedule(data);
      if (response?.data) return transformScheduleFromAPI(response.data);
      throw new Error('No data returned from createShiftSchedule');
    } catch (err: unknown) {
      throw new Error(err instanceof Error ? err.message : 'Failed to create shift schedule');
    }
  }
);

export const updateShiftSchedule = createAsyncThunk(
  'shifts/updateShiftSchedule',
  async ({ id, data }: { id: number; data: UpdateShiftScheduleDto }) => {
    try {
      const response = await apiClient.updateShiftSchedule(id, data);
      if (response?.data) return transformScheduleFromAPI(response.data);
      throw new Error('No data returned from updateShiftSchedule');
    } catch (err: unknown) {
      throw new Error(err instanceof Error ? err.message : 'Failed to update shift schedule');
    }
  }
);

export const deleteShiftSchedule = createAsyncThunk(
  'shifts/deleteShiftSchedule',
  async (id: number) => {
    try {
      await apiClient.deleteShiftSchedule(id);
      return id;
    } catch (err: unknown) {
      throw new Error(err instanceof Error ? err.message : 'Failed to delete shift schedule');
    }
  }
);

// ─── Slice ────────────────────────────────────────────────────────────────────

const shiftsSlice = createSlice({
  name: 'shifts',
  initialState,
  reducers: {
    setSelectedShift: (state, action: PayloadAction<Shift | null>) => {
      state.selectedShift = action.payload;
    },
    setFilters: (state, action: PayloadAction<ShiftsFilters>) => {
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
      state.currentPage = 1;
    },
    addShiftOptimistic: (state, action: PayloadAction<Shift>) => {
      state.shifts.unshift(action.payload);
      state.totalCount += 1;
    },
    updateShiftOptimistic: (state, action: PayloadAction<Shift>) => {
      const index = state.shifts.findIndex((s) => s.id === action.payload.id);
      if (index !== -1) state.shifts[index] = action.payload;
    },
    removeShiftOptimistic: (state, action: PayloadAction<number>) => {
      state.shifts = state.shifts.filter((s) => s.id !== action.payload);
      state.totalCount = Math.max(0, state.totalCount - 1);
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // fetchShifts
    builder
      .addCase(fetchShifts.pending, (state, action) => {
        state.shiftsRequestId = action.meta.requestId;
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchShifts.fulfilled, (state, action) => {
        if (action.meta.requestId !== state.shiftsRequestId) return;
        state.isLoading = false;
        state.shifts = action.payload.shifts;
        state.totalCount = action.payload.totalCount;
      })
      .addCase(fetchShifts.rejected, (state, action) => {
        if (action.meta.requestId !== state.shiftsRequestId) return;
        state.isLoading = false;
        state.error = action.error.message ?? 'Failed to fetch shifts';
      });

    // fetchShiftById
    builder
      .addCase(fetchShiftById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchShiftById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.selectedShift = action.payload;
      })
      .addCase(fetchShiftById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message ?? 'Failed to fetch shift';
      });

    // createShift
    builder
      .addCase(createShift.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createShift.fulfilled, (state, action) => {
        state.isLoading = false;
        state.shifts.unshift(action.payload);
        state.totalCount += 1;
      })
      .addCase(createShift.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message ?? 'Failed to create shift';
      });

    // updateShift
    builder
      .addCase(updateShift.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateShift.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.shifts.findIndex((s) => s.id === action.payload.id);
        if (index !== -1) state.shifts[index] = action.payload;
        if (state.selectedShift?.id === action.payload.id) {
          state.selectedShift = action.payload;
        }
      })
      .addCase(updateShift.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message ?? 'Failed to update shift';
      });

    // deleteShift
    builder
      .addCase(deleteShift.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteShift.fulfilled, (state, action) => {
        state.isLoading = false;
        state.shifts = state.shifts.filter((s) => s.id !== action.payload);
        state.totalCount = Math.max(0, state.totalCount - 1);
        if (state.selectedShift?.id === action.payload) {
          state.selectedShift = null;
        }
      })
      .addCase(deleteShift.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message ?? 'Failed to delete shift';
      });

    // fetchShiftAssignments
    builder
      .addCase(fetchShiftAssignments.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchShiftAssignments.fulfilled, (state, action) => {
        state.isLoading = false;
        state.assignments = action.payload;
      })
      .addCase(fetchShiftAssignments.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message ?? 'Failed to fetch shift assignments';
      });

    // assignEmployeeToShift
    builder
      .addCase(assignEmployeeToShift.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(assignEmployeeToShift.fulfilled, (state, action) => {
        state.isLoading = false;
        state.assignments.unshift(action.payload);
      })
      .addCase(assignEmployeeToShift.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message ?? 'Failed to assign employee to shift';
      });

    // updateShiftAssignment
    builder
      .addCase(updateShiftAssignment.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateShiftAssignment.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.assignments.findIndex((a) => a.id === action.payload.id);
        if (index !== -1) state.assignments[index] = action.payload;
      })
      .addCase(updateShiftAssignment.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message ?? 'Failed to update shift assignment';
      });

    // deleteShiftAssignment
    builder
      .addCase(deleteShiftAssignment.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteShiftAssignment.fulfilled, (state, action) => {
        state.isLoading = false;
        state.assignments = state.assignments.filter((a) => a.id !== action.payload);
      })
      .addCase(deleteShiftAssignment.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message ?? 'Failed to delete shift assignment';
      });

    // fetchShiftSchedules
    builder
      .addCase(fetchShiftSchedules.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchShiftSchedules.fulfilled, (state, action) => {
        state.isLoading = false;
        state.schedules = action.payload;
      })
      .addCase(fetchShiftSchedules.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message ?? 'Failed to fetch shift schedules';
      });

    // createShiftSchedule
    builder
      .addCase(createShiftSchedule.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createShiftSchedule.fulfilled, (state, action) => {
        state.isLoading = false;
        state.schedules.unshift(action.payload);
      })
      .addCase(createShiftSchedule.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message ?? 'Failed to create shift schedule';
      });

    // updateShiftSchedule
    builder
      .addCase(updateShiftSchedule.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateShiftSchedule.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.schedules.findIndex((s) => s.id === action.payload.id);
        if (index !== -1) state.schedules[index] = action.payload;
      })
      .addCase(updateShiftSchedule.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message ?? 'Failed to update shift schedule';
      });

    // deleteShiftSchedule
    builder
      .addCase(deleteShiftSchedule.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteShiftSchedule.fulfilled, (state, action) => {
        state.isLoading = false;
        state.schedules = state.schedules.filter((s) => s.id !== action.payload);
      })
      .addCase(deleteShiftSchedule.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message ?? 'Failed to delete shift schedule';
      });
  },
});

export const {
  setSelectedShift,
  setFilters,
  clearFilters,
  setCurrentPage,
  setPageSize,
  addShiftOptimistic,
  updateShiftOptimistic,
  removeShiftOptimistic,
  clearError,
} = shiftsSlice.actions;

export default shiftsSlice.reducer;
