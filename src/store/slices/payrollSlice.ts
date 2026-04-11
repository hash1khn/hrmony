import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiClient } from '@/lib/api';
import type {
  Payroll,
  PayrollWithDetails,
  PayrollRun,
  CreatePayrollDto,
  UpdatePayrollDto,
  PayrollQueryDto,
  PayrollPagination,
  CreateRunDto,
} from '@/types/payroll.types';

// ─── State ────────────────────────────────────────────────────────────────────

export interface PayrollState {
  payrolls: Payroll[];
  myPayrolls: Payroll[];
  runs: PayrollRun[];
  selectedRun: PayrollRun | null;
  selectedRunLoading: boolean;
  pagination: PayrollPagination | null;
  myPagination: PayrollPagination | null;
  isLoading: boolean;
  runsLoading: boolean;
  error: string | null;
}

const initialState: PayrollState = {
  payrolls: [],
  myPayrolls: [],
  runs: [],
  selectedRun: null,
  selectedRunLoading: false,
  pagination: null,
  myPagination: null,
  isLoading: false,
  runsLoading: false,
  error: null,
};

// ─── Payroll Thunks ───────────────────────────────────────────────────────────

export const fetchPayrolls = createAsyncThunk(
  'payroll/fetchPayrolls',
  async (query: PayrollQueryDto | undefined, { rejectWithValue }) => {
    try {
      const response = await apiClient.getPayrolls(query);
      if (response?.data) {
        const items = Array.isArray(response.data.items) ? response.data.items : [];
        const pagination = response.data.pagination ?? null;
        return { items, pagination };
      }
      return { items: [] as Payroll[], pagination: null };
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to fetch payrolls');
    }
  },
);

export const createPayroll = createAsyncThunk(
  'payroll/createPayroll',
  async (data: CreatePayrollDto, { rejectWithValue }) => {
    try {
      const response = await apiClient.createPayroll(data);
      return response?.data ?? null;
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to create payroll');
    }
  },
);

export const updatePayroll = createAsyncThunk(
  'payroll/updatePayroll',
  async ({ id, data }: { id: number; data: UpdatePayrollDto }, { rejectWithValue }) => {
    try {
      const response = await apiClient.updatePayroll(id, data);
      return response?.data ?? null;
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to update payroll');
    }
  },
);

export const deletePayroll = createAsyncThunk(
  'payroll/deletePayroll',
  async (id: number, { rejectWithValue }) => {
    try {
      await apiClient.deletePayroll(id);
      return id;
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to delete payroll');
    }
  },
);

// ─── My Payrolls (Employee view) ──────────────────────────────────────────────

export const fetchMyPayrolls = createAsyncThunk(
  'payroll/fetchMyPayrolls',
  async (query: PayrollQueryDto | undefined, { rejectWithValue }) => {
    try {
      const response = await apiClient.getMyPayrolls(query);
      if (response?.data) {
        const items = Array.isArray(response.data.items) ? response.data.items : [];
        const pagination = response.data.pagination ?? null;
        return { items, pagination };
      }
      return { items: [] as Payroll[], pagination: null };
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to fetch payrolls');
    }
  },
);

export const fetchMyPayrollById = createAsyncThunk(
  'payroll/fetchMyPayrollById',
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await apiClient.getMyPayrollById(id);
      return (response?.data as PayrollWithDetails) ?? null;
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to fetch payroll detail');
    }
  },
);

// ─── Payroll Run Thunks ───────────────────────────────────────────────────────

export const fetchPayrollRuns = createAsyncThunk(
  'payroll/fetchPayrollRuns',
  async (query: { page?: number; limit?: number; status?: string } | undefined, { rejectWithValue }) => {
    try {
      const response = await apiClient.getPayrollRuns(query);
      if (response?.data) {
        const items = Array.isArray(response.data.items)
          ? response.data.items
          : Array.isArray(response.data)
            ? response.data
            : [];
        return items as PayrollRun[];
      }
      return [] as PayrollRun[];
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to fetch payroll runs');
    }
  },
);

export const fetchPayrollRunById = createAsyncThunk(
  'payroll/fetchPayrollRunById',
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await apiClient.getPayrollRunById(id);
      return (response?.data as PayrollRun) ?? null;
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to fetch payroll run');
    }
  },
);

export const createPayrollRun = createAsyncThunk(
  'payroll/createPayrollRun',
  async (data: CreateRunDto, { rejectWithValue }) => {
    try {
      const response = await apiClient.createPayrollRun(data);
      if (response?.data) return response.data as PayrollRun;
      return rejectWithValue('No data returned from createPayrollRun');
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to create payroll run');
    }
  },
);

export const submitRunForReview = createAsyncThunk(
  'payroll/submitRunForReview',
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await apiClient.submitRunForReview(id);
      return (response?.data as PayrollRun) ?? null;
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to submit for review');
    }
  },
);

export const releaseRun = createAsyncThunk(
  'payroll/releaseRun',
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await apiClient.releaseRun(id);
      return (response?.data as PayrollRun) ?? null;
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to release run');
    }
  },
);

export const cancelRun = createAsyncThunk(
  'payroll/cancelRun',
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await apiClient.cancelRun(id);
      return (response?.data as PayrollRun) ?? null;
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to cancel run');
    }
  },
);

export const markRunPaid = createAsyncThunk(
  'payroll/markRunPaid',
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await apiClient.markRunPaid(id);
      return (response?.data as PayrollRun) ?? null;
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to mark run paid');
    }
  },
);

// ─── Helper ───────────────────────────────────────────────────────────────────

const updateRunInState = (state: PayrollState, updated: PayrollRun | null) => {
  if (!updated) return;
  state.runs = state.runs.map((r) => (r.id === updated.id ? updated : r));
  if (state.selectedRun?.id === updated.id) state.selectedRun = updated;
};

// ─── Slice ────────────────────────────────────────────────────────────────────

const payrollSlice = createSlice({
  name: 'payroll',
  initialState,
  reducers: {
    clearPayrollError(state) {
      state.error = null;
    },
    setSelectedRun(state, action) {
      state.selectedRun = action.payload;
    },
  },
  extraReducers: (builder) => {
    // ── Payrolls ─────────────────────────────────────────────────────────
    builder
      .addCase(fetchPayrolls.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchPayrolls.fulfilled, (state, action) => {
        state.isLoading = false;
        state.payrolls = action.payload.items;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchPayrolls.rejected, (state, action) => {
        state.isLoading = false;
        state.error = (action.payload as string) ?? 'Failed to fetch payrolls';
      })

      .addCase(createPayroll.fulfilled, (state, action) => {
        if (action.payload) state.payrolls.unshift(action.payload);
      })
      .addCase(createPayroll.rejected, (state, action) => {
        state.error = (action.payload as string) ?? 'Failed to create payroll';
      })

      .addCase(updatePayroll.fulfilled, (state, action) => {
        if (action.payload) {
          const idx = state.payrolls.findIndex((p) => p.id === action.payload!.id);
          if (idx !== -1) state.payrolls[idx] = action.payload;
        }
      })
      .addCase(updatePayroll.rejected, (state, action) => {
        state.error = (action.payload as string) ?? 'Failed to update payroll';
      })

      .addCase(deletePayroll.fulfilled, (state, action) => {
        state.payrolls = state.payrolls.filter((p) => p.id !== action.payload);
      })
      .addCase(deletePayroll.rejected, (state, action) => {
        state.error = (action.payload as string) ?? 'Failed to delete payroll';
      })

    // ── My Payrolls ──────────────────────────────────────────────────────
      .addCase(fetchMyPayrolls.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchMyPayrolls.fulfilled, (state, action) => {
        state.isLoading = false;
        state.myPayrolls = action.payload.items;
        state.myPagination = action.payload.pagination;
      })
      .addCase(fetchMyPayrolls.rejected, (state, action) => {
        state.isLoading = false;
        state.error = (action.payload as string) ?? 'Failed to fetch payrolls';
      })

    // ── Payroll Runs ─────────────────────────────────────────────────────
      .addCase(fetchPayrollRuns.pending, (state) => {
        state.runsLoading = true;
        state.error = null;
      })
      .addCase(fetchPayrollRuns.fulfilled, (state, action) => {
        state.runsLoading = false;
        state.runs = action.payload;
      })
      .addCase(fetchPayrollRuns.rejected, (state, action) => {
        state.runsLoading = false;
        state.error = (action.payload as string) ?? 'Failed to fetch payroll runs';
      })

      .addCase(fetchPayrollRunById.pending, (state) => {
        state.selectedRunLoading = true;
      })
      .addCase(fetchPayrollRunById.fulfilled, (state, action) => {
        state.selectedRunLoading = false;
        state.selectedRun = action.payload;
      })
      .addCase(fetchPayrollRunById.rejected, (state) => {
        state.selectedRunLoading = false;
      })

      .addCase(createPayrollRun.fulfilled, (state, action) => {
        if (action.payload) state.runs.unshift(action.payload);
      })
      .addCase(createPayrollRun.rejected, (state, action) => {
        state.error = (action.payload as string) ?? 'Failed to create payroll run';
      })

    // ── Run transitions ──────────────────────────────────────────────────
      .addCase(submitRunForReview.fulfilled, (state, action) => {
        updateRunInState(state, action.payload);
      })
      .addCase(releaseRun.fulfilled, (state, action) => {
        updateRunInState(state, action.payload);
      })
      .addCase(cancelRun.fulfilled, (state, action) => {
        updateRunInState(state, action.payload);
      })
      .addCase(markRunPaid.fulfilled, (state, action) => {
        updateRunInState(state, action.payload);
      });
  },
});

export const { clearPayrollError, setSelectedRun } = payrollSlice.actions;
export default payrollSlice.reducer;
