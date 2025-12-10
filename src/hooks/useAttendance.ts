import { useState, useEffect, useCallback, useMemo } from "react";
import { apiClient } from "@/lib/api";
import {
  Attendance,
  MarkAttendanceDto,
  UpdateAttendanceDto,
  MyAttendanceQueryDto,
  AttendanceQueryDto,
  MyAttendanceResponse,
  PaginatedAttendanceResponse,
  AttendanceAction,
} from "@/types/attendance.types";

// Hook for employee self-view attendance
export function useMyAttendance(query?: MyAttendanceQueryDto) {
  const [attendances, setAttendances] = useState<Attendance[]>([]);
  const [summary, setSummary] = useState<MyAttendanceResponse["summary"] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [viewInfo, setViewInfo] = useState<{
    view: string;
    dateFrom: string;
    dateTo: string;
  } | null>(null);

  // Memoize query object to prevent unnecessary re-fetches
  const memoizedQuery = useMemo(() => query, [
    query?.view,
    query?.date,
    query?.page,
    query?.limit,
  ]);

  const fetchMyAttendance = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.getMyAttendance(memoizedQuery);

      if (response && response.data) {
        setAttendances(response.data.attendances || []);
        setSummary(response.data.summary);
        setViewInfo({
          view: response.data.view,
          dateFrom: response.data.dateFrom,
          dateTo: response.data.dateTo,
        });
      }
    } catch (err) {
      console.error("Error fetching my attendance:", err);
      setError(
        err instanceof Error ? err.message : "Failed to fetch attendance"
      );
      setAttendances([]);
      setSummary(null);
    } finally {
      setIsLoading(false);
    }
  }, [memoizedQuery]);

  useEffect(() => {
    fetchMyAttendance();
  }, [fetchMyAttendance]);

  const markAttendance = async (data: MarkAttendanceDto) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.markAttendance(data);
      
      // Refresh attendance after marking
      await fetchMyAttendance();
      
      return response;
    } catch (err) {
      console.error("Error marking attendance:", err);
      setError(
        err instanceof Error ? err.message : "Failed to mark attendance"
      );
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    attendances,
    summary,
    isLoading,
    error,
    viewInfo,
    fetchMyAttendance,
    markAttendance,
  };
}

// Hook for admin/HR manager attendance query
export function useAttendances(query?: AttendanceQueryDto) {
  const [attendances, setAttendances] = useState<Attendance[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
    hasNext: false,
    hasPrev: false,
  });

  // Memoize query object to prevent unnecessary re-fetches
  const memoizedQuery = useMemo(() => query, [
    query?.employee_id,
    query?.department_id,
    query?.shift_id,
    query?.status,
    query?.from,
    query?.to,
    query?.page,
    query?.limit,
  ]);

  const fetchAttendances = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.getAttendances(memoizedQuery);

      if (response && response.data) {
        setAttendances(response.data.data || []);
        if (response.data.pagination) {
          setPagination({
            page: response.data.pagination.page,
            limit: response.data.pagination.limit,
            total: response.data.pagination.total,
            pages: response.data.pagination.pages,
            hasNext: response.data.pagination.hasNext,
            hasPrev: response.data.pagination.hasPrev,
          });
        }
      }
    } catch (err) {
      console.error("Error fetching attendances:", err);
      setError(
        err instanceof Error ? err.message : "Failed to fetch attendances"
      );
      setAttendances([]);
    } finally {
      setIsLoading(false);
    }
  }, [memoizedQuery]);

  useEffect(() => {
    fetchAttendances();
  }, [fetchAttendances]);

  const markAttendance = async (data: MarkAttendanceDto) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.markAttendance(data);
      
      // Refresh attendances after marking
      await fetchAttendances();
      
      return response;
    } catch (err) {
      console.error("Error marking attendance:", err);
      setError(
        err instanceof Error ? err.message : "Failed to mark attendance"
      );
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const updateAttendance = async (id: number, data: UpdateAttendanceDto) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.updateAttendance(id, data);
      
      // Refresh attendances after updating
      await fetchAttendances();
      
      return response;
    } catch (err) {
      console.error("Error updating attendance:", err);
      setError(
        err instanceof Error ? err.message : "Failed to update attendance"
      );
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    attendances,
    isLoading,
    error,
    pagination,
    fetchAttendances,
    markAttendance,
    updateAttendance,
  };
}

// Helper hook for check-in/check-out actions
export function useAttendanceActions() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkIn = async (data?: Partial<MarkAttendanceDto>) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.markAttendance({
        action: AttendanceAction.CHECK_IN,
        ...data,
      });
      return response;
    } catch (err) {
      console.error("Error checking in:", err);
      setError(
        err instanceof Error ? err.message : "Failed to check in"
      );
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const checkOut = async (data?: Partial<MarkAttendanceDto>) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.markAttendance({
        action: AttendanceAction.CHECK_OUT,
        ...data,
      });
      return response;
    } catch (err) {
      console.error("Error checking out:", err);
      setError(
        err instanceof Error ? err.message : "Failed to check out"
      );
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    checkIn,
    checkOut,
    isLoading,
    error,
  };
}

