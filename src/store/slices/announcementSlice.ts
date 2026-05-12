import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import {
  Announcement,
  CreateAnnouncementDto,
  UpdateAnnouncementDto,
  AnnouncementQuery,
  AnnouncementPaginationMeta,
} from '@/types/announcement';
import { apiClient } from '@/lib/api';

// ─── State Types ──────────────────────────────────────────────────────────────

export interface AnnouncementState {
  list: Announcement[];
  selectedAnnouncement: Announcement | null;
  pagination: AnnouncementPaginationMeta;
  /** True only while the initial/replace fetch is in flight (shows skeleton). */
  loading: boolean;
  /** True during create / update / delete so the list doesn't flicker. */
  actionLoading: boolean;
  error: string | null;
}

const DEFAULT_PAGINATION: AnnouncementPaginationMeta = {
  page: 1,
  limit: 10,
  total: 0,
  pages: 0,
  hasNext: false,
  hasPrev: false,
};

// ─── Initial State ────────────────────────────────────────────────────────────

const initialState: AnnouncementState = {
  list: [],
  selectedAnnouncement: null,
  pagination: { ...DEFAULT_PAGINATION },
  loading: false,
  actionLoading: false,
  error: null,
};

// ─── Async Thunks ─────────────────────────────────────────────────────────────

/**
 * Fetch announcements.
 * When `append` is true the results are concatenated onto the existing list
 * (used by "Load more"). Otherwise the list is replaced (page 1 / filter change).
 */
export const fetchAnnouncements = createAsyncThunk(
  'announcements/fetchAnnouncements',
  async (params?: AnnouncementQuery & { append?: boolean }) => {
    try {
      const { append: _append, ...query } = params ?? {};
      const response = await apiClient.searchAnnouncements(query);
      const data = response?.data;
      return {
        items: Array.isArray(data?.items) ? data.items : [],
        pagination: data?.pagination ?? { ...DEFAULT_PAGINATION },
        append: _append ?? false,
      };
    } catch (err: unknown) {
      throw new Error(
        err instanceof Error ? err.message : 'Failed to fetch announcements'
      );
    }
  }
);

export const fetchAnnouncementById = createAsyncThunk(
  'announcements/fetchAnnouncementById',
  async (id: number) => {
    try {
      const response = await apiClient.getAnnouncementById(id);
      return response?.data ?? null;
    } catch (err: unknown) {
      throw new Error(
        err instanceof Error ? err.message : 'Failed to fetch announcement'
      );
    }
  }
);

export const createAnnouncement = createAsyncThunk(
  'announcements/createAnnouncement',
  async (data: CreateAnnouncementDto) => {
    try {
      const response = await apiClient.createAnnouncement(data);
      return response?.data ?? null;
    } catch (err: unknown) {
      throw new Error(
        err instanceof Error ? err.message : 'Failed to create announcement'
      );
    }
  }
);

export const updateAnnouncement = createAsyncThunk(
  'announcements/updateAnnouncement',
  async ({ id, data }: { id: number; data: UpdateAnnouncementDto }) => {
    try {
      const response = await apiClient.updateAnnouncement(id, data);
      return response?.data ?? null;
    } catch (err: unknown) {
      throw new Error(
        err instanceof Error ? err.message : 'Failed to update announcement'
      );
    }
  }
);

export const deleteAnnouncement = createAsyncThunk(
  'announcements/deleteAnnouncement',
  async (id: number) => {
    try {
      await apiClient.deleteAnnouncement(id);
      return id;
    } catch (err: unknown) {
      throw new Error(
        err instanceof Error ? err.message : 'Failed to delete announcement'
      );
    }
  }
);

// ─── Slice ────────────────────────────────────────────────────────────────────

const announcementSlice = createSlice({
  name: 'announcements',
  initialState,
  reducers: {
    setSelectedAnnouncement: (
      state,
      action: PayloadAction<Announcement | null>
    ) => {
      state.selectedAnnouncement = action.payload;
    },
    clearAnnouncementError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // fetchAnnouncements
    builder
      .addCase(fetchAnnouncements.pending, (state, action) => {
        // Only show full loading spinner on replace fetches (not "load more")
        if (!action.meta.arg?.append) {
          state.loading = true;
        }
        state.error = null;
      })
      .addCase(fetchAnnouncements.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload.append) {
          // Append without duplicates
          const existingIds = new Set(state.list.map((a) => a.id));
          const newItems = action.payload.items.filter(
            (a) => !existingIds.has(a.id)
          );
          state.list = [...state.list, ...newItems];
        } else {
          state.list = action.payload.items;
        }
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchAnnouncements.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? 'Failed to fetch announcements';
      });

    // fetchAnnouncementById
    builder
      .addCase(fetchAnnouncementById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAnnouncementById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedAnnouncement = action.payload;
      })
      .addCase(fetchAnnouncementById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? 'Failed to fetch announcement';
      });

    // createAnnouncement — use actionLoading so list doesn't flicker
    builder
      .addCase(createAnnouncement.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(createAnnouncement.fulfilled, (state, action) => {
        state.actionLoading = false;
        if (action.payload) {
          state.list.unshift(action.payload);
          state.pagination.total += 1;
        }
      })
      .addCase(createAnnouncement.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.error.message ?? 'Failed to create announcement';
      });

    // updateAnnouncement — use actionLoading, update in-place
    builder
      .addCase(updateAnnouncement.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(updateAnnouncement.fulfilled, (state, action) => {
        state.actionLoading = false;
        if (action.payload) {
          const a = action.payload;
          const idx = state.list.findIndex((x) => x.id === a.id);
          if (idx !== -1) state.list[idx] = a;
          if (state.selectedAnnouncement?.id === a.id) {
            state.selectedAnnouncement = a;
          }
        }
      })
      .addCase(updateAnnouncement.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.error.message ?? 'Failed to update announcement';
      });

    // deleteAnnouncement — use actionLoading, remove from list
    builder
      .addCase(deleteAnnouncement.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(deleteAnnouncement.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.list = state.list.filter((a) => a.id !== action.payload);
        state.pagination.total = Math.max(0, state.pagination.total - 1);
        if (state.selectedAnnouncement?.id === action.payload) {
          state.selectedAnnouncement = null;
        }
      })
      .addCase(deleteAnnouncement.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.error.message ?? 'Failed to delete announcement';
      });
  },
});

export const { setSelectedAnnouncement, clearAnnouncementError } =
  announcementSlice.actions;

export default announcementSlice.reducer;
