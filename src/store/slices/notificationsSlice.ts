import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { Notification } from '@/types/notification.types';
import { apiClient } from '@/lib/api';

// ─── State ───────────────────────────────────────────────────────────────────

export interface NotificationsState {
  items: Notification[];
  unreadCount: number;
  total: number;
  page: number;
  isLoading: boolean;
  error: string | null;
}

const initialState: NotificationsState = {
  items: [],
  unreadCount: 0,
  total: 0,
  page: 1,
  isLoading: false,
  error: null,
};

// ─── Thunks ──────────────────────────────────────────────────────────────────

export const fetchNotifications = createAsyncThunk(
  'notifications/fetchNotifications',
  async (params: { page?: number; limit?: number } = {}, { rejectWithValue }) => {
    try {
      const res = await apiClient.getNotifications(params);
      return res.data;
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to fetch notifications');
    }
  },
);

export const fetchUnreadCount = createAsyncThunk(
  'notifications/fetchUnreadCount',
  async (_, { rejectWithValue }) => {
    try {
      const res = await apiClient.getUnreadCount();
      return res.data?.count ?? 0;
    } catch {
      return rejectWithValue('Failed to fetch unread count');
    }
  },
);

export const markNotificationRead = createAsyncThunk(
  'notifications/markRead',
  async (id: number, { rejectWithValue }) => {
    try {
      await apiClient.markNotificationRead(id);
      return id;
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to mark read');
    }
  },
);

export const markAllNotificationsRead = createAsyncThunk(
  'notifications/markAllRead',
  async (_, { rejectWithValue }) => {
    try {
      await apiClient.markAllNotificationsRead();
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to mark all read');
    }
  },
);

// ─── Slice ───────────────────────────────────────────────────────────────────

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // fetchNotifications
      .addCase(fetchNotifications.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload) {
          state.items = (action.payload as any).items ?? [];
          state.total = (action.payload as any).pagination?.total ?? 0;
          state.page = (action.payload as any).pagination?.page ?? 1;
        }
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })

      // fetchUnreadCount
      .addCase(fetchUnreadCount.fulfilled, (state, action) => {
        state.unreadCount = action.payload as number;
      })

      // markNotificationRead
      .addCase(markNotificationRead.fulfilled, (state, action) => {
        const id = action.payload;
        const notif = state.items.find((n) => n.id === id);
        if (notif && !notif.read_at) {
          notif.read_at = new Date().toISOString();
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
      })

      // markAllNotificationsRead
      .addCase(markAllNotificationsRead.fulfilled, (state) => {
        const now = new Date().toISOString();
        state.items.forEach((n) => {
          if (!n.read_at) n.read_at = now;
        });
        state.unreadCount = 0;
      });
  },
});

export default notificationsSlice.reducer;
