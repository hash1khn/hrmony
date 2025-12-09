import { useState, useEffect, useCallback } from "react";
import { apiClient } from "@/lib/api";
import {
  LeaveType,
  CreateLeaveTypeDto,
  UpdateLeaveTypeDto,
} from "@/types/leave.types";

export function useLeaveTypes() {
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchLeaveTypes = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.getLeaveTypes();

      if (response && response.data) {
        setLeaveTypes(Array.isArray(response.data) ? response.data : []);
      } else {
        setLeaveTypes([]);
      }
    } catch (err) {
      console.error("Error fetching leave types:", err);
      setError(
        err instanceof Error ? err.message : "Failed to fetch leave types"
      );
      setLeaveTypes([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeaveTypes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const createLeaveType = useCallback(
    async (data: CreateLeaveTypeDto): Promise<LeaveType> => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await apiClient.createLeaveType(data);

        if (response && response.data) {
          setLeaveTypes((prev) => [response.data!, ...prev]);
          return response.data;
        } else {
          throw new Error("Failed to create leave type");
        }
      } catch (err) {
        console.error("Error creating leave type:", err);
        const errorMessage =
          err instanceof Error ? err.message : "Failed to create leave type";
        setError(errorMessage);
        throw new Error(errorMessage);
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const updateLeaveType = useCallback(
    async (id: number, data: UpdateLeaveTypeDto): Promise<LeaveType> => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await apiClient.updateLeaveType(id, data);

        if (response && response.data) {
          setLeaveTypes((prev) =>
            prev.map((lt) => (lt.id === id ? response.data! : lt))
          );
          return response.data;
        } else {
          throw new Error("Failed to update leave type");
        }
      } catch (err) {
        console.error("Error updating leave type:", err);
        const errorMessage =
          err instanceof Error ? err.message : "Failed to update leave type";
        setError(errorMessage);
        throw new Error(errorMessage);
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const deleteLeaveType = useCallback(async (id: number): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);
      await apiClient.deleteLeaveType(id);
      setLeaveTypes((prev) => prev.filter((lt) => lt.id !== id));
    } catch (err) {
      console.error("Error deleting leave type:", err);
      const errorMessage =
        err instanceof Error ? err.message : "Failed to delete leave type";
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    leaveTypes,
    isLoading,
    error,
    fetchLeaveTypes,
    createLeaveType,
    updateLeaveType,
    deleteLeaveType,
  };
}

