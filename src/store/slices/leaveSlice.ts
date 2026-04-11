import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { apiClient } from '@/lib/api';
import {
  LeaveType,
  CreateLeaveTypeDto,
  UpdateLeaveTypeDto,
  LeavePolicyWithType,
  CreateLeavePolicyDto,
  UpdateLeavePolicyDto,
} from '@/types/leave.types';

// ─── State ────────────────────────────────────────────────────────────────────

export interface LeaveState {
  leaveTypes: LeaveType[];
  selectedLeaveType: LeaveType | null;
  leavePolicies: LeavePolicyWithType[];
  selectedLeavePolicy: LeavePolicyWithType | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: LeaveState = {
  leaveTypes: [],
  selectedLeaveType: null,
  leavePolicies: [],
  selectedLeavePolicy: null,
  isLoading: false,
  error: null,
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
  },
});

export const {
  setSelectedLeaveType,
  setSelectedLeavePolicy,
  clearError,
} = leaveSlice.actions;

export default leaveSlice.reducer;
