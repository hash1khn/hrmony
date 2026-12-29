import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import {
  Ticket,
  CreateTicketDto,
  UpdateTicketDto,
  TicketQueryDto,
  TICKET_STATUS,
} from '@/types/ticket.types';
import { apiClient } from '@/lib/api';

// ─── State Types ──────────────────────────────────────────────────────────────

export interface TicketPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface TicketsState {
  tickets: Ticket[];
  assignedTickets: Ticket[];
  myTickets: Ticket[];
  selectedTicket: Ticket | null;
  filters: TicketQueryDto;
  pagination: TicketPagination;
  assignedPagination: TicketPagination;
  /** requestId of the latest "My Assigned" fetch; older responses are ignored. */
  assignedRequestId: string | null;
  myPagination: TicketPagination;
  /** Same as assignedRequestId, for the organization list and the viewer's own list. */
  listRequestId: string | null;
  myRequestId: string | null;
  /** True while a list loads. Saves do not set it, so a save never blanks the list behind it. */
  isLoading: boolean;
  /** Set only when a list failed to load. */
  listError: string | null;
  /** Goes up after every saved change, so counts know when to reload. */
  changes: number;
  error: string | null;
  totalCount: number;
  currentPage: number;
  pageSize: number;
}

const EMPTY_PAGINATION: TicketPagination = {
  total: 0,
  page: 1,
  limit: 10,
  totalPages: 0,
};

// ─── Initial State ────────────────────────────────────────────────────────────

const initialState: TicketsState = {
  tickets: [],
  assignedTickets: [],
  myTickets: [],
  selectedTicket: null,
  filters: {},
  pagination: { ...EMPTY_PAGINATION },
  assignedPagination: { ...EMPTY_PAGINATION },
  assignedRequestId: null,
  myPagination: { ...EMPTY_PAGINATION },
  listRequestId: null,
  myRequestId: null,
  isLoading: false,
  listError: null,
  changes: 0,
  error: null,
  totalCount: 0,
  currentPage: 1,
  pageSize: 10,
};

// ─── Helper ───────────────────────────────────────────────────────────────────

const extractPaginated = (data: any): { items: Ticket[]; pagination: TicketPagination } => {
  const items: Ticket[] = Array.isArray(data?.items) ? data.items : [];
  // apiClient maps Nest `pagination` → `meta`; accept either shape if a caller passes raw API data.
  const meta = data?.meta ?? data?.pagination ?? {};
  return {
    items,
    pagination: {
      total: meta.total ?? 0,
      page: meta.page ?? 1,
      limit: meta.limit ?? 10,
      totalPages: meta.totalPages ?? meta.pages ?? 0,
    },
  };
};

// ─── Async Thunks ─────────────────────────────────────────────────────────────

export const fetchTickets = createAsyncThunk(
  'tickets/fetchTickets',
  async (query?: TicketQueryDto) => {
    try {
      const response = await apiClient.searchTickets(query);
      return extractPaginated(response?.data);
    } catch (err: unknown) {
      throw new Error(err instanceof Error ? err.message : 'Failed to fetch tickets');
    }
  }
);

export const fetchMyTickets = createAsyncThunk(
  'tickets/fetchMyTickets',
  async (query?: TicketQueryDto) => {
    try {
      const response = await apiClient.getMyTickets(query);
      return extractPaginated(response?.data);
    } catch (err: unknown) {
      throw new Error(err instanceof Error ? err.message : 'Failed to fetch your tickets');
    }
  }
);

export const fetchMyAssignedTickets = createAsyncThunk(
  'tickets/fetchMyAssignedTickets',
  async (query?: TicketQueryDto) => {
    try {
      const response = await apiClient.getMyAssignedTickets(query);
      return extractPaginated(response?.data);
    } catch (err: unknown) {
      throw new Error(err instanceof Error ? err.message : 'Failed to fetch assigned tickets');
    }
  }
);

export const fetchTicketById = createAsyncThunk(
  'tickets/fetchTicketById',
  async (id: number) => {
    try {
      const response = await apiClient.getTicketById(id);
      return response?.data ?? null;
    } catch (err: unknown) {
      throw new Error(err instanceof Error ? err.message : 'Failed to fetch ticket');
    }
  }
);

export const createTicket = createAsyncThunk(
  'tickets/createTicket',
  async (data: CreateTicketDto) => {
    try {
      const response = await apiClient.createTicket(data);
      return response?.data ?? null;
    } catch (err: unknown) {
      throw new Error(err instanceof Error ? err.message : 'Failed to create ticket');
    }
  }
);

export const updateTicket = createAsyncThunk(
  'tickets/updateTicket',
  async ({ id, data }: { id: number; data: UpdateTicketDto }) => {
    try {
      const response = await apiClient.updateTicket(id, data);
      return response?.data ?? null;
    } catch (err: unknown) {
      throw new Error(err instanceof Error ? err.message : 'Failed to update ticket');
    }
  }
);

export const assignTicket = createAsyncThunk(
  'tickets/assignTicket',
  async ({ id, assignedTo }: { id: number; assignedTo: number }) => {
    try {
      const response = await apiClient.assignTicket(id, assignedTo);
      return response?.data ?? null;
    } catch (err: unknown) {
      throw new Error(err instanceof Error ? err.message : 'Failed to assign ticket');
    }
  }
);

export const updateTicketStatus = createAsyncThunk(
  'tickets/updateTicketStatus',
  async ({ id, status, note }: { id: number; status: TICKET_STATUS; note?: string }) => {
    try {
      const response = await apiClient.updateTicketStatus(id, status, note);
      return response?.data ?? null;
    } catch (err: unknown) {
      throw new Error(err instanceof Error ? err.message : 'Failed to update ticket status');
    }
  }
);

export const resolveTicket = createAsyncThunk(
  'tickets/resolveTicket',
  async ({ id, resolution }: { id: number; resolution: string }) => {
    try {
      const response = await apiClient.resolveTicket(id, resolution);
      return response?.data ?? null;
    } catch (err: unknown) {
      throw new Error(err instanceof Error ? err.message : 'Failed to resolve ticket');
    }
  }
);

export const deleteTicket = createAsyncThunk(
  'tickets/deleteTicket',
  async (id: number) => {
    try {
      await apiClient.deleteTicket(id);
      return id;
    } catch (err: unknown) {
      throw new Error(err instanceof Error ? err.message : 'Failed to delete ticket');
    }
  }
);

// ─── Slice ────────────────────────────────────────────────────────────────────

const ticketsSlice = createSlice({
  name: 'tickets',
  initialState,
  reducers: {
    setSelectedTicket: (state, action: PayloadAction<Ticket | null>) => {
      state.selectedTicket = action.payload;
    },
    setFilters: (state, action: PayloadAction<TicketQueryDto>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = {};
    },
    setCurrentPage: (state, action: PayloadAction<number>) => {
      state.currentPage = action.payload;
    },
    setPageSize: (state, action: PayloadAction<number>) => {
      state.pageSize = action.payload;
      state.currentPage = 1;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // fetchTickets
    builder
      .addCase(fetchTickets.pending, (state, action) => {
        state.listRequestId = action.meta.requestId;
        state.isLoading = true;
        state.error = null;
        state.listError = null;
      })
      .addCase(fetchTickets.fulfilled, (state, action) => {
        if (action.meta.requestId !== state.listRequestId) return;
        state.isLoading = false;
        state.tickets = action.payload.items;
        state.pagination = action.payload.pagination;
        state.totalCount = action.payload.pagination.total;
      })
      .addCase(fetchTickets.rejected, (state, action) => {
        if (action.meta.requestId !== state.listRequestId) return;
        state.isLoading = false;
        state.listError = action.error.message ?? 'Failed to fetch tickets';
        state.error = state.listError;
      });

    // fetchMyTickets
    builder
      .addCase(fetchMyTickets.pending, (state, action) => {
        state.myRequestId = action.meta.requestId;
        state.isLoading = true;
        state.error = null;
        state.listError = null;
      })
      .addCase(fetchMyTickets.fulfilled, (state, action) => {
        if (action.meta.requestId !== state.myRequestId) return;
        state.isLoading = false;
        state.myTickets = action.payload.items;
        state.myPagination = action.payload.pagination;
        state.totalCount = action.payload.pagination.total;
      })
      .addCase(fetchMyTickets.rejected, (state, action) => {
        if (action.meta.requestId !== state.myRequestId) return;
        state.isLoading = false;
        state.listError = action.error.message ?? 'Failed to fetch your tickets';
        state.error = state.listError;
      });

    // fetchMyAssignedTickets
    builder
      .addCase(fetchMyAssignedTickets.pending, (state, action) => {
        state.isLoading = true;
        state.error = null;
        state.listError = null;
        state.assignedRequestId = action.meta.requestId;
      })
      .addCase(fetchMyAssignedTickets.fulfilled, (state, action) => {
        // A filter change can fire two fetches (old page, then page 1); keep only the latest.
        if (action.meta.requestId !== state.assignedRequestId) return;
        state.isLoading = false;
        state.assignedTickets = action.payload.items;
        state.assignedPagination = action.payload.pagination;
      })
      .addCase(fetchMyAssignedTickets.rejected, (state, action) => {
        if (action.meta.requestId !== state.assignedRequestId) return;
        state.isLoading = false;
        state.listError = action.error.message ?? 'Failed to fetch assigned tickets';
        state.error = state.listError;
      });

    // fetchTicketById
    builder
      .addCase(fetchTicketById.pending, (state) => {
        state.error = null;
      })
      .addCase(fetchTicketById.fulfilled, (state, action) => {
        state.selectedTicket = action.payload;
      })
      .addCase(fetchTicketById.rejected, (state, action) => {
        state.error = action.error.message ?? 'Failed to fetch ticket';
      });

    // createTicket
    builder
      .addCase(createTicket.pending, (state) => {
        state.error = null;
      })
      .addCase(createTicket.fulfilled, (state, action) => {
        state.changes += 1;
        if (action.payload) {
          state.tickets.unshift(action.payload);
          state.myTickets.unshift(action.payload);
          state.totalCount += 1;
        }
      })
      .addCase(createTicket.rejected, (state, action) => {
        state.error = action.error.message ?? 'Failed to create ticket';
      });

    // updateTicket
    builder
      .addCase(updateTicket.pending, (state) => {
        state.error = null;
      })
      .addCase(updateTicket.fulfilled, (state, action) => {
        state.changes += 1;
        if (action.payload) {
          const t = action.payload;
          const idx = state.tickets.findIndex(x => x.id === t.id);
          if (idx !== -1) state.tickets[idx] = t;
          const myIdx = state.myTickets.findIndex(x => x.id === t.id);
          if (myIdx !== -1) state.myTickets[myIdx] = t;
          if (state.selectedTicket?.id === t.id) state.selectedTicket = t;
        }
      })
      .addCase(updateTicket.rejected, (state, action) => {
        state.error = action.error.message ?? 'Failed to update ticket';
      });

    // assignTicket
    builder
      .addCase(assignTicket.pending, (state) => {
        state.error = null;
      })
      .addCase(assignTicket.fulfilled, (state, action) => {
        state.changes += 1;
        if (action.payload) {
          const t = action.payload;
          const idx = state.tickets.findIndex(x => x.id === t.id);
          if (idx !== -1) state.tickets[idx] = t;
          if (state.selectedTicket?.id === t.id) state.selectedTicket = t;
        }
      })
      .addCase(assignTicket.rejected, (state, action) => {
        state.error = action.error.message ?? 'Failed to assign ticket';
      });

    // updateTicketStatus
    builder
      .addCase(updateTicketStatus.pending, (state) => {
        state.error = null;
      })
      .addCase(updateTicketStatus.fulfilled, (state, action) => {
        state.changes += 1;
        if (action.payload) {
          const t = action.payload;
          const idx = state.tickets.findIndex(x => x.id === t.id);
          if (idx !== -1) state.tickets[idx] = t;
          const aIdx = state.assignedTickets.findIndex(x => x.id === t.id);
          if (aIdx !== -1) state.assignedTickets[aIdx] = t;
          if (state.selectedTicket?.id === t.id) state.selectedTicket = t;
        }
      })
      .addCase(updateTicketStatus.rejected, (state, action) => {
        state.error = action.error.message ?? 'Failed to update ticket status';
      });

    // resolveTicket
    builder
      .addCase(resolveTicket.pending, (state) => {
        state.error = null;
      })
      .addCase(resolveTicket.fulfilled, (state, action) => {
        state.changes += 1;
        if (action.payload) {
          const t = action.payload;
          const idx = state.tickets.findIndex(x => x.id === t.id);
          if (idx !== -1) state.tickets[idx] = t;
          const aIdx = state.assignedTickets.findIndex(x => x.id === t.id);
          if (aIdx !== -1) state.assignedTickets[aIdx] = t;
          if (state.selectedTicket?.id === t.id) state.selectedTicket = t;
        }
      })
      .addCase(resolveTicket.rejected, (state, action) => {
        state.error = action.error.message ?? 'Failed to resolve ticket';
      });

    // deleteTicket
    builder
      .addCase(deleteTicket.pending, (state) => {
        state.error = null;
      })
      .addCase(deleteTicket.fulfilled, (state, action) => {
        state.changes += 1;
        state.tickets = state.tickets.filter(t => t.id !== action.payload);
        state.myTickets = state.myTickets.filter(t => t.id !== action.payload);
        state.totalCount = Math.max(0, state.totalCount - 1);
        if (state.selectedTicket?.id === action.payload) {
          state.selectedTicket = null;
        }
      })
      .addCase(deleteTicket.rejected, (state, action) => {
        state.error = action.error.message ?? 'Failed to delete ticket';
      });
  },
});

export const {
  setSelectedTicket,
  setFilters,
  clearFilters,
  setCurrentPage,
  setPageSize,
  clearError,
} = ticketsSlice.actions;

export default ticketsSlice.reducer;
