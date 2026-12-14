import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { apiClient } from '@/lib/api';
import { ReportResponse, ReportType } from '@/types/report.types';

export type ReportQuery = Record<string, string | number | undefined>;

interface ReportBucket {
  data: ReportResponse | null;
  loading: boolean;
  error: string | null;
}

const emptyBucket = (): ReportBucket => ({ data: null, loading: false, error: null });

export interface ReportsState {
  employees: ReportBucket;
  attendance: ReportBucket;
  leave: ReportBucket;
  payroll: ReportBucket;
  recruitment: ReportBucket;
  exporting: boolean;
  exportError: string | null;
}

const initialState: ReportsState = {
  employees: emptyBucket(),
  attendance: emptyBucket(),
  leave: emptyBucket(),
  payroll: emptyBucket(),
  recruitment: emptyBucket(),
  exporting: false,
  exportError: null,
};

const fetchers: Record<ReportType, (q?: ReportQuery) => Promise<any>> = {
  employees: (q) => apiClient.getEmployeeReport(q),
  attendance: (q) => apiClient.getAttendanceReport(q),
  leave: (q) => apiClient.getLeaveReportV2(q),
  payroll: (q) => apiClient.getPayrollReport(q),
  recruitment: (q) => apiClient.getRecruitmentReport(q),
};

export const fetchReport = createAsyncThunk(
  'reports/fetchReport',
  async ({ type, query }: { type: ReportType; query?: ReportQuery }, { rejectWithValue }) => {
    try {
      const res = await fetchers[type](query);
      return { type, data: (res?.data ?? null) as ReportResponse | null };
    } catch (err: unknown) {
      return rejectWithValue({ type, message: err instanceof Error ? err.message : 'Failed to fetch report' });
    }
  },
);

export const exportReport = createAsyncThunk(
  'reports/exportReport',
  async (
    { type, format, query }: { type: ReportType; format: 'csv' | 'xlsx'; query?: ReportQuery },
    { rejectWithValue },
  ) => {
    try {
      await apiClient.downloadReport(type, format, query);
      return { type, format };
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to export report');
    }
  },
);

const reportsSlice = createSlice({
  name: 'reports',
  initialState,
  reducers: {
    clearReport(state, action: { payload: ReportType }) {
      state[action.payload] = emptyBucket();
    },
    clearExportError(state) {
      state.exportError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchReport.pending, (state, action) => {
        const type = action.meta.arg.type;
        state[type].loading = true;
        state[type].error = null;
      })
      .addCase(fetchReport.fulfilled, (state, action) => {
        const { type, data } = action.payload as { type: ReportType; data: ReportResponse | null };
        state[type].loading = false;
        state[type].data = data;
        state[type].error = null;
      })
      .addCase(fetchReport.rejected, (state, action) => {
        const payload = action.payload as { type: ReportType; message: string } | undefined;
        const type = payload?.type ?? (action.meta.arg as any)?.type;
        if (type && state[type as ReportType]) {
          state[type as ReportType].loading = false;
          state[type as ReportType].error = payload?.message || action.error.message || 'Failed to fetch report';
        }
      })
      .addCase(exportReport.pending, (state) => {
        state.exporting = true;
        state.exportError = null;
      })
      .addCase(exportReport.fulfilled, (state) => {
        state.exporting = false;
      })
      .addCase(exportReport.rejected, (state, action) => {
        state.exporting = false;
        state.exportError = (action.payload as string) || action.error.message || 'Failed to export report';
      });
  },
});

export const { clearReport, clearExportError } = reportsSlice.actions;
export default reportsSlice.reducer;
