import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { apiClient } from '@/lib/api';
import {
  Organization,
  UpdateOrganizationDto,
  Holiday,
  CreateHolidayDto,
  UpdateHolidayDto,
  CalendarFeedItem,
  OrgCalendarEvent,
} from '@/types/organization.types';
import {
  Department,
  CreateDepartmentDto,
  UpdateDepartmentDto,
  DepartmentQueryDto,
} from '@/types/department.types';

// ─── Penalty / Tax-slab types (moved from hooks) ─────────────────────────────

export interface Penalty {
  id: number;
  name: string;
  description?: string;
  penalty_type?: 'deduction' | 'warning' | 'suspension';
  amount?: number;
  is_active?: boolean;
  created_at?: string;
  organization_id?: number;
}

export interface CreatePenaltyDto {
  name: string;
  description?: string;
  penalty_type?: 'deduction' | 'warning' | 'suspension';
  amount?: number;
  is_active?: boolean;
}

export interface UpdatePenaltyDto {
  name?: string;
  description?: string;
  penalty_type?: 'deduction' | 'warning' | 'suspension';
  amount?: number;
  is_active?: boolean;
}

export interface TaxSlab {
  id: number;
  min_income: number;
  max_income?: number | null;
  tax_rate: number;
  fixed_amount?: number;
  created_at?: string;
  organization_id?: number;
}

export interface CreateTaxSlabDto {
  min_income: number;
  max_income?: number;
  tax_rate: number;
  fixed_amount?: number;
}

export interface UpdateTaxSlabDto {
  min_income?: number;
  max_income?: number | null;
  tax_rate?: number;
  fixed_amount?: number;
}

// ─── State ────────────────────────────────────────────────────────────────────

export interface OrganizationState {
  organization: Organization | null;
  departments: Department[];
  penalties: Penalty[];
  taxSlabs: TaxSlab[];
  holidays: Holiday[];
  holidaysLoading: boolean;
  holidaysTotal: number;
  holidaysRequestId: string | null;
  holidaysError: string | null;
  calendarFeed: CalendarFeedItem[];
  calendarFeedLoading: boolean;
  orgEvents: OrgCalendarEvent[];
  orgEventsLoading: boolean;
  isLoading: boolean;
  error: string | null;
}

const initialState: OrganizationState = {
  organization: null,
  departments: [],
  penalties: [],
  taxSlabs: [],
  holidays: [],
  holidaysLoading: false,
  holidaysTotal: 0,
  holidaysRequestId: null,
  holidaysError: null,
  calendarFeed: [],
  calendarFeedLoading: false,
  orgEvents: [],
  orgEventsLoading: false,
  isLoading: false,
  error: null,
};

// ─── Organization Thunks ──────────────────────────────────────────────────────

export const fetchOrganization = createAsyncThunk(
  'organization/fetchOrganization',
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiClient.getOrganization();
      return response?.data ?? null;
    } catch (err: unknown) {
      return rejectWithValue(
        err instanceof Error ? err.message : 'Failed to fetch organization',
      );
    }
  },
);

export const updateOrganization = createAsyncThunk(
  'organization/updateOrganization',
  async ({ id, data }: { id: number; data: UpdateOrganizationDto }, { rejectWithValue }) => {
    try {
      const response = await apiClient.updateOrganization(id, data);
      return response?.data ?? null;
    } catch (err: unknown) {
      return rejectWithValue(
        err instanceof Error ? err.message : 'Failed to update organization',
      );
    }
  },
);

// ─── Department Thunks ────────────────────────────────────────────────────────

export const fetchDepartments = createAsyncThunk(
  'organization/fetchDepartments',
  async (query: DepartmentQueryDto | undefined, { rejectWithValue }) => {
    try {
      const response = await apiClient.getDepartments(query);
      // Backend returns SerializePaginatedResponse: { data: { items: [], pagination: {} } }
      const items = (response?.data as any)?.items ?? response?.data ?? [];
      return Array.isArray(items) ? (items as Department[]) : [];
    } catch (err: unknown) {
      return rejectWithValue(
        err instanceof Error ? err.message : 'Failed to fetch departments',
      );
    }
  },
);

export const fetchDepartmentById = createAsyncThunk(
  'organization/fetchDepartmentById',
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await apiClient.getDepartmentById(id);
      return response?.data ?? null;
    } catch (err: unknown) {
      return rejectWithValue(
        err instanceof Error ? err.message : 'Failed to fetch department',
      );
    }
  },
);

export const createDepartment = createAsyncThunk(
  'organization/createDepartment',
  async (data: CreateDepartmentDto, { rejectWithValue }) => {
    try {
      const response = await apiClient.createDepartment(data);
      return response?.data ?? null;
    } catch (err: unknown) {
      return rejectWithValue(
        err instanceof Error ? err.message : 'Failed to create department',
      );
    }
  },
);

export const updateDepartment = createAsyncThunk(
  'organization/updateDepartment',
  async ({ id, data }: { id: number; data: UpdateDepartmentDto }, { rejectWithValue }) => {
    try {
      const response = await apiClient.updateDepartment(id, data);
      return response?.data ?? null;
    } catch (err: unknown) {
      return rejectWithValue(
        err instanceof Error ? err.message : 'Failed to update department',
      );
    }
  },
);

export const deleteDepartment = createAsyncThunk(
  'organization/deleteDepartment',
  async (id: number, { rejectWithValue }) => {
    try {
      await apiClient.deleteDepartment(id);
      return id;
    } catch (err: unknown) {
      return rejectWithValue(
        err instanceof Error ? err.message : 'Failed to delete department',
      );
    }
  },
);

// ─── Penalty Thunks ──────────────────────────────────────────────────────────

export const fetchPenalties = createAsyncThunk(
  'organization/fetchPenalties',
  async (includeInactive: boolean | undefined, { rejectWithValue }) => {
    try {
      const response = await apiClient.getPenalties(includeInactive ?? false);
      if (response?.data) {
        return Array.isArray(response.data) ? response.data : [];
      }
      return [];
    } catch (err: unknown) {
      return rejectWithValue(
        err instanceof Error ? err.message : 'Failed to fetch penalties',
      );
    }
  },
);

export const createPenalty = createAsyncThunk(
  'organization/createPenalty',
  async (data: CreatePenaltyDto, { rejectWithValue }) => {
    try {
      const response = await apiClient.createPenalty(data);
      return response?.data ?? null;
    } catch (err: unknown) {
      return rejectWithValue(
        err instanceof Error ? err.message : 'Failed to create penalty',
      );
    }
  },
);

export const updatePenalty = createAsyncThunk(
  'organization/updatePenalty',
  async ({ id, data }: { id: number; data: UpdatePenaltyDto }, { rejectWithValue }) => {
    try {
      const response = await apiClient.updatePenalty(id, data);
      return response?.data ?? null;
    } catch (err: unknown) {
      return rejectWithValue(
        err instanceof Error ? err.message : 'Failed to update penalty',
      );
    }
  },
);

export const deletePenalty = createAsyncThunk(
  'organization/deletePenalty',
  async (id: number, { rejectWithValue }) => {
    try {
      await apiClient.deletePenalty(id);
      return id;
    } catch (err: unknown) {
      return rejectWithValue(
        err instanceof Error ? err.message : 'Failed to delete penalty',
      );
    }
  },
);

// ─── Tax Slab Thunks ─────────────────────────────────────────────────────────

export const fetchTaxSlabs = createAsyncThunk(
  'organization/fetchTaxSlabs',
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiClient.getTaxSlabs();
      if (response?.data) {
        return Array.isArray(response.data) ? response.data : [];
      }
      return [];
    } catch (err: unknown) {
      return rejectWithValue(
        err instanceof Error ? err.message : 'Failed to fetch tax slabs',
      );
    }
  },
);

export const createTaxSlab = createAsyncThunk(
  'organization/createTaxSlab',
  async (data: CreateTaxSlabDto, { rejectWithValue }) => {
    try {
      const response = await apiClient.createTaxSlab(data);
      return response?.data ?? null;
    } catch (err: unknown) {
      return rejectWithValue(
        err instanceof Error ? err.message : 'Failed to create tax slab',
      );
    }
  },
);

export const updateTaxSlab = createAsyncThunk(
  'organization/updateTaxSlab',
  async ({ id, data }: { id: number; data: UpdateTaxSlabDto }, { rejectWithValue }) => {
    try {
      const response = await apiClient.updateTaxSlab(id, data);
      return response?.data ?? null;
    } catch (err: unknown) {
      return rejectWithValue(
        err instanceof Error ? err.message : 'Failed to update tax slab',
      );
    }
  },
);

export const deleteTaxSlab = createAsyncThunk(
  'organization/deleteTaxSlab',
  async (id: number, { rejectWithValue }) => {
    try {
      await apiClient.deleteTaxSlab(id);
      return id;
    } catch (err: unknown) {
      return rejectWithValue(
        err instanceof Error ? err.message : 'Failed to delete tax slab',
      );
    }
  },
);
// ─── Holiday Thunks ──────────────────────────────────────────────────────────────────────
export const fetchHolidays = createAsyncThunk(
  'organization/fetchHolidays',
  async (query: { year?: number; page?: number; limit?: number } | undefined, { rejectWithValue }) => {
    try {
      const response = await apiClient.getHolidays(query);
      const raw = response?.data?.items ?? response?.data ?? [];
      const items = Array.isArray(raw) ? (raw as Holiday[]) : [];
      const total: number = response?.data?.pagination?.total ?? items.length;
      return { items, total };
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to fetch holidays');
    }
  },
);

export const createHoliday = createAsyncThunk(
  'organization/createHoliday',
  async (data: CreateHolidayDto, { rejectWithValue }) => {
    try {
      const response = await apiClient.createHoliday(data);
      return (response?.data as Holiday) ?? null;
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to create holiday');
    }
  },
);

export const updateHoliday = createAsyncThunk(
  'organization/updateHoliday',
  async ({ id, data }: { id: number; data: UpdateHolidayDto }, { rejectWithValue }) => {
    try {
      const response = await apiClient.updateHoliday(id, data);
      return (response?.data as Holiday) ?? null;
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to update holiday');
    }
  },
);

export const deleteHoliday = createAsyncThunk(
  'organization/deleteHoliday',
  async (id: number, { rejectWithValue }) => {
    try {
      await apiClient.deleteHoliday(id);
      return id;
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to delete holiday');
    }
  },
);

export const excludeGlobalHoliday = createAsyncThunk(
  'organization/excludeGlobalHoliday',
  async (id: number, { rejectWithValue }) => {
    try {
      await apiClient.excludeGlobalHoliday(id);
      return id;
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to exclude holiday');
    }
  },
);

export const includeGlobalHoliday = createAsyncThunk(
  'organization/includeGlobalHoliday',
  async (id: number, { rejectWithValue }) => {
    try {
      await apiClient.includeGlobalHoliday(id);
      return id;
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to include holiday');
    }
  },
);
// ─── Calendar Feed Thunks ──────────────────────────────────────────────────────

export const fetchCalendarFeed = createAsyncThunk(
  'organization/fetchCalendarFeed',
  async (params: { from: string; to: string; include?: Array<'holidays' | 'events' | 'birthdays'> }, { rejectWithValue }) => {
    try {
      const response = await apiClient.getCalendarFeed(params);
      return (response?.data as CalendarFeedItem[]) ?? [];
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to fetch calendar feed');
    }
  },
);

export const fetchOrgEvents = createAsyncThunk(
  'organization/fetchOrgEvents',
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiClient.getOrgEvents();
      return (response?.data as OrgCalendarEvent[]) ?? [];
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to fetch org events');
    }
  },
);

export const createOrgEvent = createAsyncThunk(
  'organization/createOrgEvent',
  async (data: { title: string; description?: string; start_date: string; end_date?: string; all_day?: boolean }, { rejectWithValue }) => {
    try {
      const response = await apiClient.createOrgEvent(data);
      return (response?.data as OrgCalendarEvent) ?? null;
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to create org event');
    }
  },
);

export const updateOrgEvent = createAsyncThunk(
  'organization/updateOrgEvent',
  async ({ id, data }: { id: number; data: Partial<OrgCalendarEvent> }, { rejectWithValue }) => {
    try {
      const response = await apiClient.updateOrgEvent(id, data as any);
      return (response?.data as OrgCalendarEvent) ?? null;
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to update org event');
    }
  },
);

export const deleteOrgEvent = createAsyncThunk(
  'organization/deleteOrgEvent',
  async (id: number, { rejectWithValue }) => {
    try {
      await apiClient.deleteOrgEvent(id);
      return id;
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to delete org event');
    }
  },
);

// ─── Slice ────────────────────────────────────────────────────────────────────

const organizationSlice = createSlice({
  name: 'organization',
  initialState,
  reducers: {
    clearOrganizationError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // ── Organization ──────────────────────────────────────────────────────
    builder
      .addCase(fetchOrganization.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchOrganization.fulfilled, (state, action) => {
        state.isLoading = false;
        state.organization = action.payload;
      })
      .addCase(fetchOrganization.rejected, (state, action) => {
        state.isLoading = false;
        state.error = (action.payload as string) ?? 'Failed to fetch organization';
      })

      .addCase(updateOrganization.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateOrganization.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload) state.organization = action.payload;
      })
      .addCase(updateOrganization.rejected, (state, action) => {
        state.isLoading = false;
        state.error = (action.payload as string) ?? 'Failed to update organization';
      })

    // ── Departments ───────────────────────────────────────────────────────
      .addCase(fetchDepartments.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchDepartments.fulfilled, (state, action) => {
        state.isLoading = false;
        state.departments = action.payload;
      })
      .addCase(fetchDepartments.rejected, (state, action) => {
        state.isLoading = false;
        state.error = (action.payload as string) ?? 'Failed to fetch departments';
      })

      .addCase(createDepartment.fulfilled, (state, action) => {
        if (action.payload) state.departments.unshift(action.payload);
      })
      .addCase(createDepartment.rejected, (state, action) => {
        state.error = (action.payload as string) ?? 'Failed to create department';
      })

      .addCase(updateDepartment.fulfilled, (state, action) => {
        if (action.payload) {
          const idx = state.departments.findIndex((d) => d.id === action.payload!.id);
          if (idx !== -1) state.departments[idx] = action.payload;
        }
      })
      .addCase(updateDepartment.rejected, (state, action) => {
        state.error = (action.payload as string) ?? 'Failed to update department';
      })

      .addCase(deleteDepartment.fulfilled, (state, action) => {
        state.departments = state.departments.filter((d) => d.id !== action.payload);
      })
      .addCase(deleteDepartment.rejected, (state, action) => {
        state.error = (action.payload as string) ?? 'Failed to delete department';
      })

    // ── Penalties ─────────────────────────────────────────────────────────
      .addCase(fetchPenalties.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchPenalties.fulfilled, (state, action) => {
        state.isLoading = false;
        state.penalties = action.payload;
      })
      .addCase(fetchPenalties.rejected, (state, action) => {
        state.isLoading = false;
        state.error = (action.payload as string) ?? 'Failed to fetch penalties';
      })

      .addCase(createPenalty.fulfilled, (state, action) => {
        if (action.payload) state.penalties.unshift(action.payload);
      })
      .addCase(createPenalty.rejected, (state, action) => {
        state.error = (action.payload as string) ?? 'Failed to create penalty';
      })

      .addCase(updatePenalty.fulfilled, (state, action) => {
        if (action.payload) {
          const idx = state.penalties.findIndex((p) => p.id === action.payload!.id);
          if (idx !== -1) state.penalties[idx] = action.payload;
        }
      })
      .addCase(updatePenalty.rejected, (state, action) => {
        state.error = (action.payload as string) ?? 'Failed to update penalty';
      })

      .addCase(deletePenalty.fulfilled, (state, action) => {
        state.penalties = state.penalties.filter((p) => p.id !== action.payload);
      })
      .addCase(deletePenalty.rejected, (state, action) => {
        state.error = (action.payload as string) ?? 'Failed to delete penalty';
      })

    // ── Tax Slabs ─────────────────────────────────────────────────────────
      .addCase(fetchTaxSlabs.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTaxSlabs.fulfilled, (state, action) => {
        state.isLoading = false;
        state.taxSlabs = action.payload;
      })
      .addCase(fetchTaxSlabs.rejected, (state, action) => {
        state.isLoading = false;
        state.error = (action.payload as string) ?? 'Failed to fetch tax slabs';
      })

      .addCase(createTaxSlab.fulfilled, (state, action) => {
        if (action.payload) state.taxSlabs.unshift(action.payload);
      })
      .addCase(createTaxSlab.rejected, (state, action) => {
        state.error = (action.payload as string) ?? 'Failed to create tax slab';
      })

      .addCase(updateTaxSlab.fulfilled, (state, action) => {
        if (action.payload) {
          const idx = state.taxSlabs.findIndex((s) => s.id === action.payload!.id);
          if (idx !== -1) state.taxSlabs[idx] = action.payload;
        }
      })
      .addCase(updateTaxSlab.rejected, (state, action) => {
        state.error = (action.payload as string) ?? 'Failed to update tax slab';
      })

      .addCase(deleteTaxSlab.fulfilled, (state, action) => {
        state.taxSlabs = state.taxSlabs.filter((s) => s.id !== action.payload);
      })
      .addCase(deleteTaxSlab.rejected, (state, action) => {
        state.error = (action.payload as string) ?? 'Failed to delete tax slab';
      })

    // ── Holidays ──────────────────────────────────────────────────────────────────
      .addCase(fetchHolidays.pending, (state, action) => {
        state.holidaysLoading = true;
        state.holidaysRequestId = action.meta.requestId;
        state.holidaysError = null;
      })
      .addCase(fetchHolidays.fulfilled, (state, action) => {
        if (action.meta.requestId !== state.holidaysRequestId) return;
        state.holidaysLoading = false;
        state.holidays = action.payload.items;
        state.holidaysTotal = action.payload.total;
      })
      .addCase(fetchHolidays.rejected, (state, action) => {
        if (action.meta.requestId !== state.holidaysRequestId) return;
        state.holidaysLoading = false;
        state.holidaysError = (action.payload as string) ?? 'Failed to fetch holidays';
      })

      .addCase(createHoliday.fulfilled, (state, action) => {
        if (action.payload) state.holidays.unshift(action.payload);
      })
      .addCase(createHoliday.rejected, (state, action) => {
        state.error = (action.payload as string) ?? 'Failed to create holiday';
      })

      .addCase(updateHoliday.fulfilled, (state, action) => {
        if (action.payload) {
          const idx = state.holidays.findIndex((h) => h.id === action.payload!.id);
          if (idx !== -1) state.holidays[idx] = action.payload;
        }
      })
      .addCase(updateHoliday.rejected, (state, action) => {
        state.error = (action.payload as string) ?? 'Failed to update holiday';
      })

      .addCase(deleteHoliday.fulfilled, (state, action) => {
        state.holidays = state.holidays.filter((h) => h.id !== action.payload);
      })
      .addCase(deleteHoliday.rejected, (state, action) => {
        state.error = (action.payload as string) ?? 'Failed to delete holiday';
      })

      .addCase(excludeGlobalHoliday.fulfilled, (state, action) => {
        const holiday = state.holidays.find((h) => h.id === action.payload);
        if (holiday) holiday.excluded = true;
      })
      .addCase(includeGlobalHoliday.fulfilled, (state, action) => {
        const holiday = state.holidays.find((h) => h.id === action.payload);
        if (holiday) holiday.excluded = false;
      })

      // Calendar Feed
      .addCase(fetchCalendarFeed.pending, (state) => {
        state.calendarFeedLoading = true;
      })
      .addCase(fetchCalendarFeed.fulfilled, (state, action) => {
        state.calendarFeedLoading = false;
        state.calendarFeed = action.payload;
      })
      .addCase(fetchCalendarFeed.rejected, (state) => {
        state.calendarFeedLoading = false;
      })

      // Org Events
      .addCase(fetchOrgEvents.pending, (state) => { state.orgEventsLoading = true; })
      .addCase(fetchOrgEvents.fulfilled, (state, action) => {
        state.orgEventsLoading = false;
        state.orgEvents = action.payload;
      })
      .addCase(fetchOrgEvents.rejected, (state) => { state.orgEventsLoading = false; })

      .addCase(createOrgEvent.fulfilled, (state, action) => {
        if (action.payload) state.orgEvents.push(action.payload);
      })
      .addCase(updateOrgEvent.fulfilled, (state, action) => {
        if (action.payload) {
          const idx = state.orgEvents.findIndex((e) => e.id === action.payload!.id);
          if (idx !== -1) state.orgEvents[idx] = action.payload;
        }
      })
      .addCase(deleteOrgEvent.fulfilled, (state, action) => {
        state.orgEvents = state.orgEvents.filter((e) => e.id !== action.payload);
      });
  },
});

export const { clearOrganizationError } = organizationSlice.actions;
export default organizationSlice.reducer;
