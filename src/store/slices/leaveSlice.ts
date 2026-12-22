import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { apiClient } from '@/lib/api';
import { toErrorMessage } from '@/lib/utils';
import {
  LeaveType,
  CreateLeaveTypeDto,
  UpdateLeaveTypeDto,
  LeavePolicyWithType,
  CreateLeavePolicyDto,
  UpdateLeavePolicyDto,
} from '@/types/leave.types';
import { normalizeLeaveBalancesFromApi } from '@/lib/leaveBalanceApi';
import type { LeaveHalfDaySession } from '@/lib/leaveHalfDay';

// ─── State ────────────────────────────────────────────────────────────────────

export interface LeaveState {
  leaveTypes: LeaveType[];
  selectedLeaveType: LeaveType | null;
  leavePolicies: LeavePolicyWithType[];
  selectedLeavePolicy: LeavePolicyWithType | null;
  leaveBalances: any[];
  leaveBalancesLoading: boolean;
  leaveReport: any | null;
  leaveReportLoading: boolean;
  isLoading: boolean;
  error: string | null;
  // Employee own leaves
  myLeaves: any[];
  myLeavesLoading: boolean;
  myLeavesError: string | null;
  myLeavesRequestId: string | null;
  myLeavesPagination: { page: number; limit: number; total: number; pages: number };
  myLeaveBalances: any[];
  myLeaveBalancesLoading: boolean;
  myLeaveBalancesError: string | null;
  myLeaveBalancesRequestId: string | null;
}

const initialState: LeaveState = {
  leaveTypes: [],
  selectedLeaveType: null,
  leavePolicies: [],
  selectedLeavePolicy: null,
  leaveBalances: [],
  leaveBalancesLoading: false,
  leaveReport: null,
  leaveReportLoading: false,
  isLoading: false,
  error: null,
  myLeaves: [],
  myLeavesLoading: false,
  myLeavesError: null,
  myLeavesRequestId: null,
  myLeavesPagination: { page: 1, limit: 10, total: 0, pages: 0 },
  myLeaveBalances: [],
  myLeaveBalancesLoading: false,
  myLeaveBalancesError: null,
  myLeaveBalancesRequestId: null,
};

// ─── Leave Type Thunks ────────────────────────────────────────────────────────

export const fetchLeaveTypes = createAsyncThunk(
  'leave/fetchLeaveTypes',
  async () => {
    try {
      const response = await apiClient.getLeaveTypes();
      if (response?.data) {
        return Array.isArray(response.data) ? response.data : [];
      }
      return [];
    } catch (err: unknown) {
      throw new Error(err instanceof Error ? err.message : 'Failed to fetch leave types');
    }
  }
);

export const fetchLeaveTypeById = createAsyncThunk(
  'leave/fetchLeaveTypeById',
  async (id: number) => {
    try {
      const response = await apiClient.getLeaveTypeById(id);
      return response?.data ?? null;
    } catch (err: unknown) {
      throw new Error(err instanceof Error ? err.message : 'Failed to fetch leave type');
    }
  }
);

export const createLeaveType = createAsyncThunk(
  'leave/createLeaveType',
  async (data: CreateLeaveTypeDto) => {
    try {
      const response = await apiClient.createLeaveType(data);
      if (response?.data) return response.data;
      throw new Error('No data returned from createLeaveType');
    } catch (err: unknown) {
      throw new Error(err instanceof Error ? err.message : 'Failed to create leave type');
    }
  }
);

export const updateLeaveType = createAsyncThunk(
  'leave/updateLeaveType',
  async ({ id, data }: { id: number; data: UpdateLeaveTypeDto }) => {
    try {
      const response = await apiClient.updateLeaveType(id, data);
      if (response?.data) return response.data;
      throw new Error('No data returned from updateLeaveType');
    } catch (err: unknown) {
      throw new Error(err instanceof Error ? err.message : 'Failed to update leave type');
    }
  }
);

export const deleteLeaveType = createAsyncThunk(
  'leave/deleteLeaveType',
  async (id: number) => {
    try {
      await apiClient.deleteLeaveType(id);
      return id;
    } catch (err: unknown) {
      throw new Error(err instanceof Error ? err.message : 'Failed to delete leave type');
    }
  }
);

// ─── Leave Policy Thunks ──────────────────────────────────────────────────────

export const fetchLeavePolicies = createAsyncThunk(
  'leave/fetchLeavePolicies',
  async () => {
    try {
      const response = await apiClient.getLeavePolicies();
      if (response?.data) {
        return Array.isArray(response.data) ? response.data : [];
      }
      return [];
    } catch (err: unknown) {
      throw new Error(err instanceof Error ? err.message : 'Failed to fetch leave policies');
    }
  }
);

export const fetchLeavePolicyById = createAsyncThunk(
  'leave/fetchLeavePolicyById',
  async (id: number) => {
    try {
      const response = await apiClient.getLeavePolicyById(id);
      return response?.data ?? null;
    } catch (err: unknown) {
      throw new Error(err instanceof Error ? err.message : 'Failed to fetch leave policy');
    }
  }
);

export const createLeavePolicy = createAsyncThunk(
  'leave/createLeavePolicy',
  async (data: CreateLeavePolicyDto) => {
    try {
      const response = await apiClient.createLeavePolicy(data);
      if (response?.data) return response.data;
      throw new Error('No data returned from createLeavePolicy');
    } catch (err: unknown) {
      throw new Error(err instanceof Error ? err.message : 'Failed to create leave policy');
    }
  }
);

export const updateLeavePolicy = createAsyncThunk(
  'leave/updateLeavePolicy',
  async ({ id, data }: { id: number; data: UpdateLeavePolicyDto }) => {
    try {
      const response = await apiClient.updateLeavePolicy(id, data);
      if (response?.data) return response.data;
      throw new Error('No data returned from updateLeavePolicy');
    } catch (err: unknown) {
      throw new Error(err instanceof Error ? err.message : 'Failed to update leave policy');
    }
  }
);

export const deleteLeavePolicy = createAsyncThunk(
  'leave/deleteLeavePolicy',
  async (id: number) => {
    try {
      await apiClient.deleteLeavePolicy(id);
      return id;
    } catch (err: unknown) {
      throw new Error(err instanceof Error ? err.message : 'Failed to delete leave policy');
    }
  }
);
// ─── Leave Balance Thunks ─────────────────────────────────────────────────────────────────────
export const fetchLeaveBalances = createAsyncThunk(
  'leave/fetchLeaveBalances',
  async (
    query: { employee_id?: number; year?: number; leave_type_id?: number } | undefined,
    { rejectWithValue },
  ) => {
    try {
      const response = await apiClient.getLeaveBalances(query);
      return normalizeLeaveBalancesFromApi(response);
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to fetch leave balances');
    }
  },
);

export const updateLeaveBalance = createAsyncThunk(
  'leave/updateLeaveBalance',
  async (
    data: {
      leave_type_id: number;
      employee_id?: number;
      year?: number;
      total_allocated?: number;
      carried_forward?: number;
    },
    { rejectWithValue },
  ) => {
    try {
      const response = await apiClient.updateLeaveBalance(data);
      return response?.data ?? null;
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to update leave balance');
    }
  },
);

export const fetchLeaveReport = createAsyncThunk(
  'leave/fetchLeaveReport',
  async (
    query:
      | {
          year?: number;
          month?: number;
          department_id?: number;
          employee_id?: number;
          leave_type_id?: number;
          from?: string;
          to?: string;
        }
      | undefined,
    { rejectWithValue },
  ) => {
    try {
      const response = await apiClient.getLeaveReport(query);
      return response?.data ?? null;
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to fetch leave report');
    }
  },
);
// ─── Employee Leave Thunks ────────────────────────────────────────────────────

export const fetchMyLeaves = createAsyncThunk(
  'leave/fetchMyLeaves',
  async (
    params: { status?: string; from?: string; to?: string; page?: number; limit?: number } | undefined,
    { rejectWithValue },
  ) => {
    try {
      const response = await apiClient.getMyLeaves(params);
      const raw = response?.data as
        | { items?: unknown[]; pagination?: LeaveState['myLeavesPagination'] }
        | undefined;
      if (raw && Array.isArray(raw.items) && raw.pagination) {
        return { items: raw.items, pagination: raw.pagination };
      }
      return {
        items: [],
        pagination: { page: 1, limit: 10, total: 0, pages: 0 },
      };
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to fetch leaves');
    }
  },
);

export const submitLeaveRequest = createAsyncThunk(
  'leave/submitLeaveRequest',
  async (
    data: {
      leave_type_id: number;
      start_date: string;
      end_date: string;
      reason?: string;
      employee_id?: number;
      half_day_session?: LeaveHalfDaySession;
    },
    { rejectWithValue },
  ) => {
    try {
      const response = await apiClient.applyLeave(data);
      if (response?.data) return response.data;
      throw new Error('No data returned');
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to submit leave request');
    }
  },
);

export const cancelMyLeave = createAsyncThunk(
  'leave/cancelMyLeave',
  async (id: number, { rejectWithValue }) => {
    try {
      await apiClient.cancelLeave(id);
      return id;
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to cancel leave');
    }
  }
);

export const fetchMyLeaveBalances = createAsyncThunk(
  'leave/fetchMyLeaveBalances',
  async (year: number | undefined, { rejectWithValue }) => {
    try {
      const response = await apiClient.getLeaveBalances({ year });
      return normalizeLeaveBalancesFromApi(response);
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to fetch leave balances');
    }
  }
);

// ─── HR Leave Approval Thunk ──────────────────────────────────────────────────

export const approveLeaveRequest = createAsyncThunk(
  'leave/approveLeaveRequest',
  async (
    {
      id,
      status,
      comments,
    }: { id: number; status: 'approved' | 'rejected'; comments?: string },
    { rejectWithValue },
  ) => {
    try {
      await apiClient.approveLeave(id, { status, comments });
      return { id, status };
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to update leave status');
    }
  },
);

// ─── Slice ────────────────────────────────────────────────────────────────────

const leaveSlice = createSlice({
  name: 'leave',
  initialState,
  reducers: {
    setSelectedLeaveType: (state, action: PayloadAction<LeaveType | null>) => {
      state.selectedLeaveType = action.payload;
    },
    setSelectedLeavePolicy: (state, action: PayloadAction<LeavePolicyWithType | null>) => {
      state.selectedLeavePolicy = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    clearOrgLeaveBalances: (state) => {
      state.leaveBalances = [];
    },
  },
  extraReducers: (builder) => {
    // fetchLeaveTypes
    builder
      .addCase(fetchLeaveTypes.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchLeaveTypes.fulfilled, (state, action) => {
        state.isLoading = false;
        state.leaveTypes = action.payload;
      })
      .addCase(fetchLeaveTypes.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message ?? 'Failed to fetch leave types';
      });

    // fetchLeaveTypeById
    builder
      .addCase(fetchLeaveTypeById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchLeaveTypeById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.selectedLeaveType = action.payload;
      })
      .addCase(fetchLeaveTypeById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message ?? 'Failed to fetch leave type';
      });

    // createLeaveType
    builder
      .addCase(createLeaveType.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createLeaveType.fulfilled, (state, action) => {
        state.isLoading = false;
        state.leaveTypes.unshift(action.payload);
      })
      .addCase(createLeaveType.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message ?? 'Failed to create leave type';
      });

    // updateLeaveType
    builder
      .addCase(updateLeaveType.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateLeaveType.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.leaveTypes.findIndex((lt) => lt.id === action.payload.id);
        if (index !== -1) state.leaveTypes[index] = action.payload;
      })
      .addCase(updateLeaveType.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message ?? 'Failed to update leave type';
      });

    // deleteLeaveType
    builder
      .addCase(deleteLeaveType.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteLeaveType.fulfilled, (state, action) => {
        state.isLoading = false;
        state.leaveTypes = state.leaveTypes.filter((lt) => lt.id !== action.payload);
      })
      .addCase(deleteLeaveType.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message ?? 'Failed to delete leave type';
      });

    // fetchLeavePolicies
    builder
      .addCase(fetchLeavePolicies.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchLeavePolicies.fulfilled, (state, action) => {
        state.isLoading = false;
        state.leavePolicies = action.payload;
      })
      .addCase(fetchLeavePolicies.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message ?? 'Failed to fetch leave policies';
      });

    // fetchLeavePolicyById
    builder
      .addCase(fetchLeavePolicyById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchLeavePolicyById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.selectedLeavePolicy = action.payload;
      })
      .addCase(fetchLeavePolicyById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message ?? 'Failed to fetch leave policy';
      });

    // createLeavePolicy
    builder
      .addCase(createLeavePolicy.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createLeavePolicy.fulfilled, (state, action) => {
        state.isLoading = false;
        state.leavePolicies.unshift(action.payload);
      })
      .addCase(createLeavePolicy.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message ?? 'Failed to create leave policy';
      });

    // updateLeavePolicy
    builder
      .addCase(updateLeavePolicy.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateLeavePolicy.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.leavePolicies.findIndex((lp) => lp.id === action.payload.id);
        if (index !== -1) state.leavePolicies[index] = action.payload;
      })
      .addCase(updateLeavePolicy.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message ?? 'Failed to update leave policy';
      });

    // deleteLeavePolicy
    builder
      .addCase(deleteLeavePolicy.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteLeavePolicy.fulfilled, (state, action) => {
        state.isLoading = false;
        state.leavePolicies = state.leavePolicies.filter((lp) => lp.id !== action.payload);
      })
      .addCase(deleteLeavePolicy.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message ?? 'Failed to delete leave policy';
      });

    // fetchLeaveBalances
    builder
      .addCase(fetchLeaveBalances.pending, (state) => { state.leaveBalancesLoading = true; })
      .addCase(fetchLeaveBalances.fulfilled, (state, action) => {
        state.leaveBalancesLoading = false;
        state.leaveBalances = action.payload;
      })
      .addCase(fetchLeaveBalances.rejected, (state) => { state.leaveBalancesLoading = false; });

    // updateLeaveBalance
    builder
      .addCase(updateLeaveBalance.fulfilled, (state, action) => {
        if (action.payload) {
          const p = action.payload as {
            employee_id?: number;
            leave_type_id?: number;
            year?: number;
          };
          const y = Number(p.year ?? new Date().getFullYear());
          const idx = state.leaveBalances.findIndex(
            (b) =>
              Number(b.employee_id) === Number(p.employee_id) &&
              Number(b.leave_type_id) === Number(p.leave_type_id) &&
              Number(b.year ?? 0) === y,
          );
          if (idx !== -1) state.leaveBalances[idx] = action.payload;
          else state.leaveBalances.unshift(action.payload);
        }
      });

    // fetchLeaveReport
    builder
      .addCase(fetchLeaveReport.pending, (state) => { state.leaveReportLoading = true; })
      .addCase(fetchLeaveReport.fulfilled, (state, action) => {
        state.leaveReportLoading = false;
        state.leaveReport = action.payload;
      })
      .addCase(fetchLeaveReport.rejected, (state) => { state.leaveReportLoading = false; });

    // fetchMyLeaves
    builder
      .addCase(fetchMyLeaves.pending, (state, action) => {
        state.myLeavesRequestId = action.meta.requestId;
        state.myLeavesLoading = true;
        state.myLeavesError = null;
      })
      .addCase(fetchMyLeaves.fulfilled, (state, action) => {
        if (action.meta.requestId !== state.myLeavesRequestId) return;
        state.myLeavesLoading = false;
        state.myLeavesError = null;
        state.myLeaves = action.payload.items ?? [];
        if (action.payload.pagination) {
          state.myLeavesPagination = action.payload.pagination;
        }
      })
      .addCase(fetchMyLeaves.rejected, (state, action) => {
        if (action.meta.requestId !== state.myLeavesRequestId) return;
        state.myLeavesLoading = false;
        state.myLeavesError = toErrorMessage(action.payload, 'Failed to fetch leaves');
      });

    // submitLeaveRequest
    builder
      .addCase(submitLeaveRequest.fulfilled, (state, action) => {
        const meta = action.meta.arg as { employee_id?: number } | undefined;
        if (!meta?.employee_id) {
          state.myLeaves.unshift(action.payload);
          state.myLeavesPagination.total += 1;
        }
      });

    // cancelMyLeave
    builder
      .addCase(cancelMyLeave.fulfilled, (state, action) => {
        state.myLeaves = state.myLeaves.filter(l => l.id !== action.payload);
      });

    // fetchMyLeaveBalances
    builder
      .addCase(fetchMyLeaveBalances.pending, (state, action) => {
        state.myLeaveBalancesRequestId = action.meta.requestId;
        state.myLeaveBalancesLoading = true;
        state.myLeaveBalancesError = null;
      })
      .addCase(fetchMyLeaveBalances.fulfilled, (state, action) => {
        if (action.meta.requestId !== state.myLeaveBalancesRequestId) return;
        state.myLeaveBalancesLoading = false;
        state.myLeaveBalancesError = null;
        state.myLeaveBalances = action.payload;
      })
      .addCase(fetchMyLeaveBalances.rejected, (state, action) => {
        if (action.meta.requestId !== state.myLeaveBalancesRequestId) return;
        state.myLeaveBalancesLoading = false;
        state.myLeaveBalancesError = toErrorMessage(action.payload, 'Failed to fetch leave balances');
      });

    // approveLeaveRequest — no state mutation needed; component refetches after dispatch
    builder
      .addCase(approveLeaveRequest.pending, (_state) => { /* handled by component */ })
      .addCase(approveLeaveRequest.fulfilled, (_state, _action) => { /* component refetches */ })
      .addCase(approveLeaveRequest.rejected, (_state, _action) => { /* component shows toast */ });
  },
});

export const {
  setSelectedLeaveType,
  setSelectedLeavePolicy,
  clearError,
  clearOrgLeaveBalances,
} = leaveSlice.actions;

export default leaveSlice.reducer;
