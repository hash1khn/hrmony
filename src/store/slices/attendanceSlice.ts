import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { apiClient } from '@/lib/api';
import {
  Attendance,
  MarkAttendanceDto,
  UpdateAttendanceDto,
  MyAttendanceQueryDto,
  AttendanceQueryDto,
  AttendanceSummary,
} from '@/types/attendance.types';

// ─── State ────────────────────────────────────────────────────────────────────

export interface AttendanceState {
  attendances: Attendance[];
  myAttendances: Attendance[];
  mySummary: AttendanceSummary | null;
  myViewInfo: { view: string; dateFrom: string; dateTo: string } | null;
  selectedAttendance: Attendance | null;
  /** Org / team attendance list fetch */
  listLoading: boolean;
  /** Current user’s attendance (self-service) fetch */
  myAttendanceLoading: boolean;
  /** Mark or update attendance (in flight) */
  mutationLoading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

const initialState: AttendanceState = {
  attendances: [],
  myAttendances: [],
  mySummary: null,
  myViewInfo: null,
  selectedAttendance: null,
  listLoading: false,
  myAttendanceLoading: false,
  mutationLoading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
    hasNext: false,
    hasPrev: false,
  },
};

// ─── Async Thunks ─────────────────────────────────────────────────────────────

export type FetchAttendancesArg = AttendanceQueryDto & {
  /**
   * Client-only flag (not sent to the API): merge this page into the existing
   * `attendances` by row `id` instead of replacing the list. Used to top up a
   * capped multi-day fetch with a full today-only page.
   */
  mergeIntoState?: boolean;
};

export const fetchAttendances = createAsyncThunk(
  'attendance/fetchAttendances',
  async (arg?: FetchAttendancesArg) => {
    try {
      let mergeIntoState = false;
      let apiQuery: AttendanceQueryDto | undefined;
      if (arg) {
        const { mergeIntoState: mergeFlag, ...rest } = arg;
        mergeIntoState = mergeFlag === true;
        apiQuery = rest;
      }
      const response = await apiClient.getAttendances(apiQuery);
      const payload = response?.data as
        | { items?: Attendance[]; data?: Attendance[]; pagination?: AttendanceState['pagination'] }
        | undefined;
      if (payload) {
        const list =
          (Array.isArray(payload.items) && payload.items) ||
          (Array.isArray(payload.data) && payload.data) ||
          [];
        return {
          attendances: list,
          pagination: payload.pagination ?? {
            page: 1,
            limit: 10,
            total: 0,
            pages: 0,
            hasNext: false,
            hasPrev: false,
          },
          mergeIntoState,
        };
      }
      return { attendances: [], pagination: initialState.pagination, mergeIntoState };
    } catch (err: unknown) {
      throw new Error(err instanceof Error ? err.message : 'Failed to fetch attendances');
    }
  }
);

export const fetchMyAttendance = createAsyncThunk(
  'attendance/fetchMyAttendance',
  async (query?: MyAttendanceQueryDto) => {
    try {
      const response = await apiClient.getMyAttendance(query);
      if (response && response.data) {
        return {
          attendances: response.data.attendances ?? [],
          summary: response.data.summary ?? null,
          viewInfo: {
            view: response.data.view,
            dateFrom: response.data.dateFrom,
            dateTo: response.data.dateTo,
          },
        };
      }
      return { attendances: [], summary: null, viewInfo: null };
    } catch (err: unknown) {
      throw new Error(err instanceof Error ? err.message : 'Failed to fetch my attendance');
    }
  }
);

export const markAttendance = createAsyncThunk(
  'attendance/markAttendance',
  async (data: MarkAttendanceDto, { rejectWithValue }) => {
    try {
      const response = await apiClient.markAttendance(data);
      if (response?.data) return response.data;
      return rejectWithValue('No data returned from markAttendance');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to mark attendance';
      return rejectWithValue(msg);
    }
  }
);

export const updateAttendance = createAsyncThunk(
  'attendance/updateAttendance',
  async (
    { id, data }: { id: number; data: UpdateAttendanceDto },
    { rejectWithValue },
  ) => {
    try {
      const response = await apiClient.updateAttendance(id, data);
      if (response?.data) return response.data;
      return rejectWithValue('No data returned from updateAttendance');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update attendance';
      return rejectWithValue(msg);
    }
  }
);

// ─── Slice ────────────────────────────────────────────────────────────────────

const attendanceSlice = createSlice({
  name: 'attendance',
  initialState,
  reducers: {
    setSelectedAttendance: (state, action: PayloadAction<Attendance | null>) => {
      state.selectedAttendance = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAttendances.pending, (state) => {
        state.listLoading = true;
        state.error = null;
      })
      .addCase(fetchAttendances.fulfilled, (state, action) => {
        state.listLoading = false;
        if (action.payload.mergeIntoState) {
          const byId = new Map(state.attendances.map((a) => [a.id, a]));
          for (const row of action.payload.attendances) {
            byId.set(row.id, row);
          }
          state.attendances = Array.from(byId.values());
        } else {
          state.attendances = action.payload.attendances;
          state.pagination = action.payload.pagination;
        }
      })
      .addCase(fetchAttendances.rejected, (state, action) => {
        state.listLoading = false;
        state.error = action.error.message ?? 'Failed to fetch attendances';
      });

    builder
      .addCase(fetchMyAttendance.pending, (state) => {
        state.myAttendanceLoading = true;
        state.error = null;
      })
      .addCase(fetchMyAttendance.fulfilled, (state, action) => {
        state.myAttendanceLoading = false;
        state.myAttendances = action.payload.attendances;
        state.mySummary = action.payload.summary;
        state.myViewInfo = action.payload.viewInfo;
      })
      .addCase(fetchMyAttendance.rejected, (state, action) => {
        state.myAttendanceLoading = false;
        state.error = action.error.message ?? 'Failed to fetch my attendance';
      });

    builder
      .addCase(markAttendance.pending, (state) => {
        state.mutationLoading = true;
        state.error = null;
      })
      .addCase(markAttendance.fulfilled, (state) => {
        state.mutationLoading = false;
      })
      .addCase(markAttendance.rejected, (state, action) => {
        state.mutationLoading = false;
        state.error =
          (typeof action.payload === 'string' && action.payload) ||
          action.error.message ||
          'Failed to mark attendance';
      });

    builder
      .addCase(updateAttendance.pending, (state) => {
        state.mutationLoading = true;
        state.error = null;
      })
      .addCase(updateAttendance.fulfilled, (state, action) => {
        state.mutationLoading = false;
        const index = state.attendances.findIndex((a) => a.id === action.payload.id);
        if (index !== -1) state.attendances[index] = action.payload;
      })
      .addCase(updateAttendance.rejected, (state, action) => {
        state.mutationLoading = false;
        state.error =
          (typeof action.payload === 'string' && action.payload) ||
          action.error.message ||
          'Failed to update attendance';
      });
  },
});

export const { setSelectedAttendance, clearError } = attendanceSlice.actions;

export default attendanceSlice.reducer;
