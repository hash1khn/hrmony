import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { apiClient } from '@/lib/api';
import type {
  Payroll,
  PayrollWithDetails,
  PayrollRun,
  PayrollRunResult,
  RevertibleRunStatus,
  CreatePayrollDto,
  UpdatePayrollDto,
  PayrollQueryDto,
  PayrollPagination,
  PayrollRunsQuery,
  CreateRunDto,
  Bonus,
  CreateBonusDto,
  EmployeePackage,
  UpsertPackageDto,
  EmployeeAllowance,
  AssignAllowanceDto,
  CalculatePayrollDto,
} from '@/types/payroll.types';

// ─── State ────────────────────────────────────────────────────────────────────

export type PayrollRecordsPeriod = Pick<PayrollQueryDto, 'period_start' | 'period_end'>;

export interface PayrollState {
  payrolls: Payroll[];
  myPayrolls: Payroll[];
  runs: PayrollRun[];
  runsQuery: PayrollRunsQuery;
  runsPagination: PayrollPagination | null;
  runsError: string | null;
  runsRequestId: string | null;
  selectedRun: PayrollRun | null;
  selectedRunLoading: boolean;
  selectedRunRequestId: string | null;
  selectedRunError: { runId: number; message: string } | null;
  pagination: PayrollPagination | null;
  recordsPeriod: PayrollRecordsPeriod;
  recordsError: string | null;
  recordsRequestId: string | null;
  myPagination: PayrollPagination | null;
  isLoading: boolean;
  runsLoading: boolean;
  error: string | null;
  // Bonuses
  bonuses: Bonus[];
  bonusesLoading: boolean;
  // Employee Package
  employeePackage: EmployeePackage | null;
  packageLoading: boolean;
  // Employee Allowance Assignments
  employeeAllowances: EmployeeAllowance[];
  empAllowancesLoading: boolean;
}

export const DEFAULT_RUNS_QUERY: PayrollRunsQuery = { page: 1, limit: 10, sort_by: 'period', sort_order: 'desc' };

const initialState: PayrollState = {
  payrolls: [],
  myPayrolls: [],
  runs: [],
  runsQuery: DEFAULT_RUNS_QUERY,
  runsPagination: null,
  runsError: null,
  runsRequestId: null,
  selectedRun: null,
  selectedRunLoading: false,
  selectedRunRequestId: null,
  selectedRunError: null,
  pagination: null,
  recordsPeriod: {},
  recordsError: null,
  recordsRequestId: null,
  myPagination: null,
  isLoading: false,
  runsLoading: false,
  error: null,
  bonuses: [],
  bonusesLoading: false,
  employeePackage: null,
  packageLoading: false,
  employeeAllowances: [],
  empAllowancesLoading: false,
};

function toPage<T>(data: { items?: T[]; pagination?: PayrollPagination } | T[] | undefined | null) {
  if (Array.isArray(data)) return { items: data, pagination: null as PayrollPagination | null };
  return { items: Array.isArray(data?.items) ? data.items : [], pagination: data?.pagination ?? null };
}

// ─── Payroll Thunks ───────────────────────────────────────────────────────────

const PAYROLL_RECORDS_PAGE_SIZE = 100;

/** Without a page, reloads the one on screen. Always keeps to the chosen pay period. */
export const fetchPayrolls = createAsyncThunk(
  'payroll/fetchPayrolls',
  async (query: PayrollQueryDto | undefined, { getState, rejectWithValue }) => {
    try {
      const { payroll } = getState() as { payroll: PayrollState };
      const response = await apiClient.getPayrolls({
        page: payroll.pagination?.page ?? 1,
        limit: PAYROLL_RECORDS_PAGE_SIZE,
        ...payroll.recordsPeriod,
        ...query,
      });
      return toPage<Payroll>(response?.data);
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
      return toPage<Payroll>(response?.data);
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
  async (query: Partial<PayrollRunsQuery> | undefined, { rejectWithValue, getState }) => {
    try {
      const effective = query ?? (getState() as { payroll: PayrollState }).payroll.runsQuery;
      const response = await apiClient.getPayrollRuns(effective);
      return toPage<PayrollRun>(response?.data);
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
      if (response?.data) return response.data as PayrollRunResult;
      return rejectWithValue('No data returned from createPayrollRun');
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to create payroll run');
    }
  },
);

export const retryFailedEmployees = createAsyncThunk(
  'payroll/retryFailedEmployees',
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await apiClient.retryFailedEmployees(id);
      if (response?.data) return response.data;
      return rejectWithValue('No data returned from retryFailedEmployees');
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to retry employees');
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

export const revertRun = createAsyncThunk(
  'payroll/revertRun',
  async ({ id, reason, fromStatus }: { id: number; reason: string; fromStatus: RevertibleRunStatus }, { rejectWithValue }) => {
    try {
      const response = await apiClient.revertRun(id, reason, fromStatus);
      return (response?.data as PayrollRun) ?? null;
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to revert run');
    }
  },
);
// ─── Calculate Payroll ────────────────────────────────────────────────────────────────────
export const calculatePayroll = createAsyncThunk(
  'payroll/calculatePayroll',
  async (data: CalculatePayrollDto, { rejectWithValue }) => {
    try {
      const response = await apiClient.calculatePayroll(data);
      return response?.data ?? null;
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to calculate payroll');
    }
  },
);

// ─── Bonus Thunks ──────────────────────────────────────────────────────────────────────────
export const fetchEmployeeBonuses = createAsyncThunk(
  'payroll/fetchEmployeeBonuses',
  async ({ employeeId, year, month }: { employeeId: number; year?: number; month?: number }, { rejectWithValue }) => {
    try {
      const response = await apiClient.getEmployeeBonuses(employeeId, year, month);
      return Array.isArray(response?.data) ? (response.data as Bonus[]) : [];
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to fetch bonuses');
    }
  },
);

export const createBonus = createAsyncThunk(
  'payroll/createBonus',
  async (data: CreateBonusDto, { rejectWithValue }) => {
    try {
      const response = await apiClient.createBonus(data);
      return (response?.data as Bonus) ?? null;
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to create bonus');
    }
  },
);

export const deleteBonus = createAsyncThunk(
  'payroll/deleteBonus',
  async (id: number, { rejectWithValue }) => {
    try {
      await apiClient.deleteBonus(id);
      return id;
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to delete bonus');
    }
  },
);

// ─── Employee Package Thunks ──────────────────────────────────────────────────────────────
export const fetchEmployeePackage = createAsyncThunk(
  'payroll/fetchEmployeePackage',
  async (employeeId: number, { rejectWithValue }) => {
    try {
      const response = await apiClient.getEmployeePackage(employeeId);
      return (response?.data as EmployeePackage) ?? null;
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to fetch employee package');
    }
  },
);

export const upsertEmployeePackage = createAsyncThunk(
  'payroll/upsertEmployeePackage',
  async ({ employeeId, data }: { employeeId: number; data: UpsertPackageDto }, { rejectWithValue }) => {
    try {
      const response = await apiClient.upsertEmployeePackage(employeeId, data as Record<string, number>);
      return (response?.data as EmployeePackage) ?? null;
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to save employee package');
    }
  },
);

// ─── Employee Allowance Assignment Thunks ─────────────────────────────────────────────
export const fetchEmployeeAllowances = createAsyncThunk(
  'payroll/fetchEmployeeAllowances',
  async (employeeId: number, { rejectWithValue }) => {
    try {
      const response = await apiClient.getEmployeeAllowances(employeeId);
      return Array.isArray(response?.data) ? (response.data as EmployeeAllowance[]) : [];
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to fetch employee allowances');
    }
  },
);

export const assignAllowanceToEmployee = createAsyncThunk(
  'payroll/assignAllowanceToEmployee',
  async (data: AssignAllowanceDto, { rejectWithValue }) => {
    try {
      const response = await apiClient.assignAllowance(data);
      return (response?.data as EmployeeAllowance) ?? null;
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to assign allowance');
    }
  },
);

export const revokeEmployeeAllowance = createAsyncThunk(
  'payroll/revokeEmployeeAllowance',
  async (assignmentId: number, { rejectWithValue }) => {
    try {
      await apiClient.revokeEmployeeAllowance(assignmentId);
      return assignmentId;
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to revoke allowance');
    }
  },
);
// ─── Helper ───────────────────────────────────────────────────────────────────

const updateRunInState = (state: PayrollState, updated: PayrollRun | null) => {
  if (!updated) return;
  state.runs = state.runs.map((r) => (r.id === updated.id ? { ...r, ...updated } : r));
  if (state.selectedRun?.id === updated.id) state.selectedRun = { ...state.selectedRun, ...updated };
};

// ─── Slice ────────────────────────────────────────────────────────────────────

const payrollSlice = createSlice({
  name: 'payroll',
  initialState,
  reducers: {
    clearPayrollError(state) {
      state.error = null;
    },
    setRecordsPeriod(state, action: PayloadAction<PayrollRecordsPeriod>) {
      state.recordsPeriod = action.payload;
    },
    setSelectedRun(state, action) {
      state.selectedRun = action.payload;
    },
    setRunsQuery(state, action: PayloadAction<Partial<PayrollRunsQuery>>) {
      const merged = { ...state.runsQuery, ...action.payload };
      state.runsQuery = Object.fromEntries(
        Object.entries(merged).filter(([, value]) => value !== undefined),
      ) as unknown as PayrollRunsQuery;
    },
    resetRunsQuery(state) {
      state.runsQuery = DEFAULT_RUNS_QUERY;
    },
    clearRunsList(state) {
      state.runs = [];
      state.runsPagination = null;
      state.runsError = null;
      state.runsRequestId = null;
      state.runsLoading = false;
    },
  },
  extraReducers: (builder) => {
    // ── Payrolls ─────────────────────────────────────────────────────────
    builder
      .addCase(fetchPayrolls.pending, (state, action) => {
        state.recordsRequestId = action.meta.requestId;
        state.recordsError = null;
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchPayrolls.fulfilled, (state, action) => {
        if (state.recordsRequestId !== action.meta.requestId) return;
        state.isLoading = false;
        state.payrolls = action.payload.items;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchPayrolls.rejected, (state, action) => {
        if (state.recordsRequestId !== action.meta.requestId) return;
        state.isLoading = false;
        state.recordsError = (action.payload as string) ?? 'Failed to fetch payrolls';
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
      .addCase(fetchPayrollRuns.pending, (state, action) => {
        if (action.meta.arg !== undefined) return;
        state.runsRequestId = action.meta.requestId;
        state.runsLoading = true;
        state.error = null;
      })
      .addCase(fetchPayrollRuns.fulfilled, (state, action) => {
        if (action.meta.arg !== undefined) return;
        if (action.meta.requestId !== state.runsRequestId) return;
        state.runsLoading = false;
        state.runs = action.payload.items;
        state.runsPagination = action.payload.pagination;
        state.runsError = null;
      })
      .addCase(fetchPayrollRuns.rejected, (state, action) => {
        if (action.meta.arg !== undefined) return;
        if (action.meta.requestId !== state.runsRequestId) return;
        state.runsLoading = false;
        state.runsError = (action.payload as string) ?? 'Failed to fetch payroll runs';
        state.error = (action.payload as string) ?? 'Failed to fetch payroll runs';
      })

      .addCase(fetchPayrollRunById.pending, (state, action) => {
        state.selectedRunLoading = true;
        state.selectedRunRequestId = action.meta.requestId;
        state.selectedRunError = null;
      })
      .addCase(fetchPayrollRunById.fulfilled, (state, action) => {
        if (action.meta.requestId !== state.selectedRunRequestId) return;
        state.selectedRunLoading = false;
        state.selectedRun = action.payload;
        if (!action.payload) state.selectedRunError = { runId: action.meta.arg, message: 'Payroll run not found' };
      })
      .addCase(fetchPayrollRunById.rejected, (state, action) => {
        if (action.meta.requestId !== state.selectedRunRequestId) return;
        state.selectedRunLoading = false;
        state.selectedRunError = { runId: action.meta.arg, message: (action.payload as string) ?? 'Failed to fetch payroll run' };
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
      .addCase(revertRun.fulfilled, (state, action) => {
        updateRunInState(state, action.payload);
      })

    // ── Bonuses ─────────────────────────────────────────────────────────────────────
      .addCase(fetchEmployeeBonuses.pending, (state) => { state.bonusesLoading = true; })
      .addCase(fetchEmployeeBonuses.fulfilled, (state, action) => {
        state.bonusesLoading = false;
        state.bonuses = action.payload;
      })
      .addCase(fetchEmployeeBonuses.rejected, (state) => { state.bonusesLoading = false; })

      .addCase(createBonus.fulfilled, (state, action) => {
        if (action.payload) state.bonuses.unshift(action.payload);
      })
      .addCase(createBonus.rejected, (state, action) => {
        state.error = (action.payload as string) ?? 'Failed to create bonus';
      })

      .addCase(deleteBonus.fulfilled, (state, action) => {
        state.bonuses = state.bonuses.filter((b) => b.id !== action.payload);
      })
      .addCase(deleteBonus.rejected, (state, action) => {
        state.error = (action.payload as string) ?? 'Failed to delete bonus';
      })

    // ── Employee Package ───────────────────────────────────────────────────────────
      .addCase(fetchEmployeePackage.pending, (state) => { state.packageLoading = true; })
      .addCase(fetchEmployeePackage.fulfilled, (state, action) => {
        state.packageLoading = false;
        state.employeePackage = action.payload;
      })
      .addCase(fetchEmployeePackage.rejected, (state) => { state.packageLoading = false; })

      .addCase(upsertEmployeePackage.fulfilled, (state, action) => {
        if (action.payload) state.employeePackage = action.payload;
      })
      .addCase(upsertEmployeePackage.rejected, (state, action) => {
        state.error = (action.payload as string) ?? 'Failed to save package';
      })

    // ── Employee Allowance Assignments ────────────────────────────────────────────
      .addCase(fetchEmployeeAllowances.pending, (state) => { state.empAllowancesLoading = true; })
      .addCase(fetchEmployeeAllowances.fulfilled, (state, action) => {
        state.empAllowancesLoading = false;
        state.employeeAllowances = action.payload;
      })
      .addCase(fetchEmployeeAllowances.rejected, (state) => { state.empAllowancesLoading = false; })

      .addCase(assignAllowanceToEmployee.fulfilled, (state, action) => {
        if (action.payload) state.employeeAllowances.unshift(action.payload);
      })
      .addCase(assignAllowanceToEmployee.rejected, (state, action) => {
        state.error = (action.payload as string) ?? 'Failed to assign allowance';
      })

      .addCase(revokeEmployeeAllowance.fulfilled, (state, action) => {
        state.employeeAllowances = state.employeeAllowances.filter((a) => a.id !== action.payload);
      })
      .addCase(revokeEmployeeAllowance.rejected, (state, action) => {
        state.error = (action.payload as string) ?? 'Failed to revoke allowance';
      });
  },
});

export const { clearPayrollError, setRecordsPeriod, setSelectedRun, setRunsQuery, resetRunsQuery, clearRunsList } = payrollSlice.actions;
export default payrollSlice.reducer;
