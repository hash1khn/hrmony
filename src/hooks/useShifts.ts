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
  effective_from?: string | null;
  effective_to?: string | null;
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

export function useShifts(query: ShiftQueryDto | undefined, enabled: boolean) {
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
      // Backend returns SerializePaginatedResponse: { data: { items: [], pagination: {} }, status, message }
      if (response) {
        const dataObj = (response as any)?.data;
        if (dataObj?.items && Array.isArray(dataObj.items)) {
          shiftsData = dataObj.items;
          paginationData = {
            page: dataObj.pagination?.page || queryPage || 1,
            limit: dataObj.pagination?.limit || queryLimit || 10,
            total: dataObj.pagination?.total || dataObj.items.length,
            totalPages: dataObj.pagination?.pages || Math.ceil(dataObj.items.length / (queryLimit || 10)),
          };
        } else if (Array.isArray(response.data)) {
          shiftsData = response.data;
          paginationData.total = response.data.length;
        } else if (Array.isArray(response)) {
          shiftsData = response as unknown as Shift[];
          paginationData.total = (response as unknown as Shift[]).length;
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
    if (enabled) fetchShifts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, queryPage, queryLimit, querySearch, queryName]);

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

