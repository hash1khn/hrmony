import { useState, useEffect, useCallback, useMemo } from "react";
import { apiClient } from "@/lib/api";

export interface Shift {
  id: number;
  name: string;
  start_time: string;
  end_time: string;
  break_minutes?: number;
  grace_time?: number;
  effective_from?: string;
  effective_to?: string;
  department_id?: number | null;
  organization_id?: number;
  is_active?: boolean;
  created_at?: string;
  departments?: {
    id: number;
    name: string;
  };
}

export interface CreateShiftDto {
  name: string;
  start_time: string;
  end_time: string;
  break_minutes?: number;
  grace_time?: number;
  effective_from?: string;
  effective_to?: string;
  department_id?: number;
  organization_id?: number;
  is_active?: boolean;
}

export interface UpdateShiftDto {
  name?: string;
  start_time?: string;
  end_time?: string;
  break_minutes?: number;
  grace_time?: number;
  effective_from?: string;
  effective_to?: string;
  department_id?: number | null;
  organization_id?: number;
  is_active?: boolean;
}

export interface ShiftQueryDto {
  page?: number;
  limit?: number;
  search?: string;
  name?: string;
}

export function useShifts(query?: ShiftQueryDto) {
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  // Memoize query values to prevent unnecessary re-fetches
  const queryPage = query?.page;
  const queryLimit = query?.limit;
  const querySearch = query?.search;
  const queryName = query?.name;

  const fetchShifts = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.getShifts(query);

      // Debug log to understand response structure
      console.log("Shifts API Response:", response);
      console.log("Response type:", typeof response);
      console.log("Response.data:", response?.data);
      console.log("Is response.data an array?", Array.isArray(response?.data));

      // Based on backend SerializePaginatedResponse structure
      let shiftsData: Shift[] = [];
      let paginationData = {
        page: queryPage || 1,
        limit: queryLimit || 10,
        total: 0,
        totalPages: 0,
      };

      // Handle the backend response structure
      if (response) {
        // Case 1: If response has pagination structure from SerializePaginatedResponse (prioritize this)
        if ((response as any).pagination) {
          shiftsData = Array.isArray(response.data) ? response.data : [];
          paginationData = {
            page: (response as any).pagination.page || query?.page || 1,
            limit: (response as any).pagination.limit || query?.limit || 10,
            total: (response as any).pagination.total || 0,
            totalPages: (response as any).pagination.totalPages || 0,
          };
        }
        // Case 2: If response.data is an array (direct array response)
        else if (response.data && Array.isArray(response.data)) {
          shiftsData = response.data;
          paginationData.total = response.data.length;
        }
        // Case 3: If response.data has nested data structure (response.data.data)
        else if (
          response.data &&
          typeof response.data === 'object' &&
          !Array.isArray(response.data) &&
          (response.data as any).data &&
          Array.isArray((response.data as any).data)
        ) {
          shiftsData = (response.data as any).data;
          paginationData.total =
            (response.data as any).total || (response.data as any).data.length;
        }
        // Case 4: If response itself is an array (unlikely but possible)
        else if (Array.isArray(response)) {
          shiftsData = response;
          paginationData.total = response.length;
        }
        // Case 5: If response.data exists but is not an array, try to extract it
        else if (response.data && typeof response.data === 'object' && !Array.isArray(response.data)) {
          // Try to find an array property in response.data
          const dataObj = response.data as any;
          if (dataObj.shifts && Array.isArray(dataObj.shifts)) {
            shiftsData = dataObj.shifts;
            paginationData.total = dataObj.shifts.length;
          } else if (dataObj.items && Array.isArray(dataObj.items)) {
            shiftsData = dataObj.items;
            paginationData.total = dataObj.items.length;
          } else if (dataObj.results && Array.isArray(dataObj.results)) {
            shiftsData = dataObj.results;
            paginationData.total = dataObj.results.length;
          }
        }
      }

      // Ensure shiftsData is always an array
      const safeShiftsData = Array.isArray(shiftsData) ? shiftsData : [];

      console.log("Safe shifts data:", safeShiftsData);
      console.log("Shifts count:", safeShiftsData.length);
      setShifts(safeShiftsData);
      setPagination({
        ...paginationData,
        totalPages: Math.ceil(paginationData.total / paginationData.limit),
      });
    } catch (err) {
      console.error("Error fetching shifts:", err);
      setError(
        err instanceof Error ? err.message : "Failed to fetch shifts"
      );
      setShifts([]);
    } finally {
      setIsLoading(false);
    }
  }, [query, queryPage, queryLimit, querySearch, queryName]);

  useEffect(() => {
    fetchShifts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryPage, queryLimit, querySearch, queryName]);

  const createShift = async (data: CreateShiftDto) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.createShift(data);

      if (response && response.data) {
        setShifts((prev) => [response.data!, ...prev]);
      }
      return response;
    } catch (err) {
      console.error("Error creating shift:", err);
      setError(
        err instanceof Error ? err.message : "Failed to create shift"
      );
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const updateShift = async (id: number, data: UpdateShiftDto) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.updateShift(id, data);

      if (response && response.data) {
        setShifts((prev) =>
          prev.map((shift) => (shift.id === id ? response.data! : shift))
        );
      }
      return response;
    } catch (err) {
      console.error("Error updating shift:", err);
      setError(
        err instanceof Error ? err.message : "Failed to update shift"
      );
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const deleteShift = async (id: number) => {
    try {
      setIsLoading(true);
      setError(null);
      await apiClient.deleteShift(id);
      setShifts((prev) => prev.filter((shift) => shift.id !== id));
    } catch (err) {
      console.error("Error deleting shift:", err);
      setError(
        err instanceof Error ? err.message : "Failed to delete shift"
      );
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    shifts,
    isLoading,
    error,
    pagination,
    fetchShifts,
    createShift,
    updateShift,
    deleteShift,
  };
}

