import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import {
  Job,
  CreateJobDto,
  UpdateJobDto,
  JobQueryDto,
  JobPagination,
  Candidate,
  CandidateQueryDto,
} from '@/types/job.types';
import { apiClient } from '@/lib/api';

// ─── State ────────────────────────────────────────────────────────────────────

export interface JobsState {
  jobs: Job[];
  selectedJob: Job | null;
  pagination: JobPagination;
  candidates: Candidate[];
  candidatePagination: JobPagination;
  /** True while the job or candidate list loads. Saves do not set it. */
  isLoading: boolean;
  jobsError: string | null;
  candidatesError: string | null;
  /** requestId of the latest jobs fetch; older responses are ignored. */
  jobsRequestId: string | null;
  isUploadingResumes: boolean;
  error: string | null;
}

const EMPTY_PAGINATION: JobPagination = { total: 0, page: 1, limit: 10, totalPages: 0 };

const initialState: JobsState = {
  jobs: [],
  selectedJob: null,
  pagination: { ...EMPTY_PAGINATION },
  candidates: [],
  candidatePagination: { ...EMPTY_PAGINATION },
  isLoading: false,
  jobsError: null,
  candidatesError: null,
  jobsRequestId: null,
  isUploadingResumes: false,
  error: null,
};

// ─── Thunks ───────────────────────────────────────────────────────────────────

export const fetchJobs = createAsyncThunk(
  'jobs/fetchJobs',
  async (query: JobQueryDto | undefined, { rejectWithValue }) => {
    try {
      const res = await apiClient.getJobs(query);
      return res;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchJobById = createAsyncThunk(
  'jobs/fetchJobById',
  async (id: number, { rejectWithValue }) => {
    try {
      const res = await apiClient.getJobById(id);
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

export const createJob = createAsyncThunk(
  'jobs/createJob',
  async (data: CreateJobDto, { rejectWithValue }) => {
    try {
      const res = await apiClient.createJob(data);
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

export const updateJob = createAsyncThunk(
  'jobs/updateJob',
  async ({ id, data }: { id: number; data: UpdateJobDto }, { rejectWithValue }) => {
    try {
      const res = await apiClient.updateJob(id, data);
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

export const deleteJob = createAsyncThunk(
  'jobs/deleteJob',
  async (id: number, { rejectWithValue }) => {
    try {
      await apiClient.deleteJob(id);
      return id;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

export const uploadResumes = createAsyncThunk(
  'jobs/uploadResumes',
  async ({ jobId, files }: { jobId: number; files: File[] }, { rejectWithValue }) => {
    try {
      const res = await apiClient.uploadResumes(jobId, files);
      return res;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchCandidates = createAsyncThunk(
  'jobs/fetchCandidates',
  async ({ jobId, query }: { jobId: number; query?: CandidateQueryDto }, { rejectWithValue }) => {
    try {
      const res = await apiClient.getCandidates(jobId, query);
      return res;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

export const updateCandidateStatus = createAsyncThunk(
  'jobs/updateCandidateStatus',
  async (
    { jobId, applicationId, status }: { jobId: number; applicationId: number; status: string },
    { rejectWithValue }
  ) => {
    try {
      const res = await apiClient.updateCandidateStatus(jobId, applicationId, status);
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

export const retryScreening = createAsyncThunk(
  'jobs/retryScreening',
  async ({ jobId, applicationIds }: { jobId: number; applicationIds: number[] }, { rejectWithValue }) => {
    try {
      const res = await apiClient.retryScreening(jobId, applicationIds);
      return res;
    } catch (err: any) {
      return rejectWithValue(err.message);
    }
  }
);

// ─── Slice ────────────────────────────────────────────────────────────────────

const jobsSlice = createSlice({
  name: 'jobs',
  initialState,
  reducers: {
    setSelectedJob(state, action: PayloadAction<Job | null>) {
      state.selectedJob = action.payload;
    },
    clearCandidates(state) {
      state.candidates = [];
      state.candidatePagination = { ...EMPTY_PAGINATION };
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // fetchJobs
    builder
      .addCase(fetchJobs.pending, (state, action) => {
        state.jobsRequestId = action.meta.requestId;
        state.isLoading = true;
        state.jobsError = null;
      })
      .addCase(fetchJobs.fulfilled, (state, action) => {
        if (action.meta.requestId !== state.jobsRequestId) return;
        state.isLoading = false;
        const res = action.payload as any;
        const inner = res?.data ?? res;
        state.jobs = Array.isArray(inner?.items) ? inner.items : (Array.isArray(inner) ? inner : []);
        const pg = inner?.pagination;
        state.pagination = pg
          ? { total: pg.total ?? 0, page: pg.page ?? 1, limit: pg.limit ?? 10, totalPages: pg.pages ?? pg.totalPages ?? 0 }
          : { ...EMPTY_PAGINATION };
      })
      .addCase(fetchJobs.rejected, (state, action) => {
        if (action.meta.requestId !== state.jobsRequestId) return;
        state.isLoading = false;
        state.jobsError = (action.payload as string) ?? 'Failed to load';
      });

    // fetchJobById
    builder
      .addCase(fetchJobById.pending, (state) => { state.isLoading = true; })
      .addCase(fetchJobById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.selectedJob = action.payload ?? null;
      })
      .addCase(fetchJobById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // createJob
    builder
      .addCase(createJob.pending, (state) => { state.error = null; })
      .addCase(createJob.fulfilled, (state, action) => {
        if (action.payload) state.jobs.unshift(action.payload);
      })
      .addCase(createJob.rejected, (state, action) => {
        state.error = action.payload as string;
      });

    // updateJob
    builder
      .addCase(updateJob.pending, (state) => { state.error = null; })
      .addCase(updateJob.fulfilled, (state, action) => {
        if (action.payload) {
          const idx = state.jobs.findIndex((j) => j.id === action.payload!.id);
          if (idx !== -1) state.jobs[idx] = action.payload;
          if (state.selectedJob?.id === action.payload.id) state.selectedJob = action.payload;
        }
      })
      .addCase(updateJob.rejected, (state, action) => {
        state.error = action.payload as string;
      });

    // deleteJob
    builder
      .addCase(deleteJob.fulfilled, (state, action) => {
        state.jobs = state.jobs.filter((j) => j.id !== action.payload);
        if (state.selectedJob?.id === action.payload) {
          state.selectedJob = null;
          state.candidates = [];
          state.candidatePagination = { ...EMPTY_PAGINATION };
        }
      })
      .addCase(deleteJob.rejected, (state, action) => {
        state.error = action.payload as string;
      });

    // uploadResumes
    builder
      .addCase(uploadResumes.pending, (state) => { state.isUploadingResumes = true; state.error = null; })
      .addCase(uploadResumes.fulfilled, (state) => { state.isUploadingResumes = false; })
      .addCase(uploadResumes.rejected, (state, action) => {
        state.isUploadingResumes = false;
        state.error = action.payload as string;
      });

    // fetchCandidates
    builder
      .addCase(fetchCandidates.pending, (state) => { state.isLoading = true; state.candidatesError = null; })
      .addCase(fetchCandidates.fulfilled, (state, action) => {
        state.isLoading = false;
        const res = action.payload as any;
        const inner = res?.data ?? res;
        state.candidates = Array.isArray(inner?.items) ? inner.items : (Array.isArray(inner) ? inner : []);
        const pg = inner?.pagination;
        state.candidatePagination = pg
          ? { total: pg.total ?? 0, page: pg.page ?? 1, limit: pg.limit ?? 10, totalPages: pg.pages ?? pg.totalPages ?? 0 }
          : { ...EMPTY_PAGINATION };
      })
      .addCase(fetchCandidates.rejected, (state, action) => {
        state.isLoading = false;
        state.candidatesError = (action.payload as string) ?? 'Failed to load';
      });

    // updateCandidateStatus
    builder
      .addCase(updateCandidateStatus.fulfilled, (state, action) => {
        if (action.payload) {
          const idx = state.candidates.findIndex((c) => c.id === action.payload.id);
          if (idx !== -1) state.candidates[idx] = action.payload;
        }
      });

    // retryScreening — just track loading via isUploadingResumes reuse
    builder
      .addCase(retryScreening.pending, (state) => { state.isUploadingResumes = true; state.error = null; })
      .addCase(retryScreening.fulfilled, (state) => { state.isUploadingResumes = false; })
      .addCase(retryScreening.rejected, (state, action) => {
        state.isUploadingResumes = false;
        state.error = action.payload as string;
      });
  },
});

export const { setSelectedJob, clearCandidates, clearError } = jobsSlice.actions;
export default jobsSlice.reducer;
