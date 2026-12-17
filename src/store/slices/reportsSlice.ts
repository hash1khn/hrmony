import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { apiClient } from '@/lib/api';
import type { ApiResponse } from '@/types/auth.types';
import { ReportResponse, ReportType } from '@/types/report.types';

export type ReportQuery = Record<string, string | number | undefined>;

interface ReportBucket {
  data: ReportResponse | null;
  loading: boolean;
  error: string | null;
  /** The request whose response the bucket waits for; older responses are dropped. */
  requestId: string | null;
}

const emptyBucket = (): ReportBucket => ({ data: null, loading: false, error: null, requestId: null });

export type ReportsState = Record<ReportType, ReportBucket>;

const initialState: ReportsState = {
  employees: emptyBucket(),
  attendance: emptyBucket(),
  leave: emptyBucket(),
  payroll: emptyBucket(),
  recruitment: emptyBucket(),
};

const fetchers: Record<ReportType, (q?: ReportQuery) => Promise<ApiResponse<ReportResponse>>> = {
  employees: (q) => apiClient.getEmployeeReport(q),
  attendance: (q) => apiClient.getAttendanceReport(q),
  leave: (q) => apiClient.getLeaveReportV2(q),
  payroll: (q) => apiClient.getPayrollReport(q),
  recruitment: (q) => apiClient.getRecruitmentReport(q),
};

export const fetchReport = createAsyncThunk<
  { type: ReportType; data: ReportResponse | null },
  { type: ReportType; query?: ReportQuery },
  { rejectValue: string }
>('reports/fetchReport', async ({ type, query }, { rejectWithValue }) => {
  try {
    const res = await fetchers[type](query);
    return { type, data: res?.data ?? null };
  } catch (err: unknown) {
    return rejectWithValue(err instanceof Error ? err.message : 'Failed to fetch report');
  }
});

const reportsSlice = createSlice({
  name: 'reports',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchReport.pending, (state, action) => {
        const bucket = state[action.meta.arg.type];
        bucket.loading = true;
        bucket.error = null;
        bucket.requestId = action.meta.requestId;
      })
      .addCase(fetchReport.fulfilled, (state, action) => {
        const bucket = state[action.meta.arg.type];
        // A slower response for filters that have since changed must not win.
        if (bucket.requestId !== action.meta.requestId) return;
        bucket.loading = false;
        bucket.data = action.payload.data;
        bucket.error = null;
      })
      .addCase(fetchReport.rejected, (state, action) => {
        const bucket = state[action.meta.arg.type];
        if (bucket.requestId !== action.meta.requestId) return;
        bucket.loading = false;
        // Do not keep numbers from earlier filters next to the error.
        bucket.data = null;
        bucket.error = action.payload || action.error.message || 'Failed to fetch report';
      });
  },
});

export default reportsSlice.reducer;
