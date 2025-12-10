import { useState, useEffect, useCallback } from "react";
import { apiClient } from "@/lib/api";
import {
  LeavePolicyWithType,
  CreateLeavePolicyDto,
  UpdateLeavePolicyDto,
} from "@/types/leave.types";

export function useLeavePolicies() {
  const [leavePolicies, setLeavePolicies] = useState<LeavePolicyWithType[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchLeavePolicies = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.getLeavePolicies();

      if (response && response.data) {
        setLeavePolicies(Array.isArray(response.data) ? response.data : []);
      } else {
        setLeavePolicies([]);
      }
    } catch (err) {
      console.error("Error fetching leave policies:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Failed to fetch leave policies"
      );
      setLeavePolicies([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeavePolicies();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const createLeavePolicy = useCallback(
    async (data: CreateLeavePolicyDto): Promise<LeavePolicyWithType> => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await apiClient.createLeavePolicy(data);

        if (response && response.data) {
          setLeavePolicies((prev) => [response.data!, ...prev]);
          return response.data;
        } else {
          throw new Error("Failed to create leave policy");
        }
      } catch (err) {
        console.error("Error creating leave policy:", err);
        const errorMessage =
          err instanceof Error
            ? err.message
            : "Failed to create leave policy";
        setError(errorMessage);
        throw new Error(errorMessage);
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const updateLeavePolicy = useCallback(
    async (
      id: number,
      data: UpdateLeavePolicyDto
    ): Promise<LeavePolicyWithType> => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await apiClient.updateLeavePolicy(id, data);

        if (response && response.data) {
          setLeavePolicies((prev) =>
            prev.map((lp) => (lp.id === id ? response.data! : lp))
          );
          return response.data;
        } else {
          throw new Error("Failed to update leave policy");
        }
      } catch (err) {
        console.error("Error updating leave policy:", err);
        const errorMessage =
          err instanceof Error
            ? err.message
            : "Failed to update leave policy";
        setError(errorMessage);
        throw new Error(errorMessage);
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const deleteLeavePolicy = useCallback(async (id: number): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);
      await apiClient.deleteLeavePolicy(id);
      setLeavePolicies((prev) => prev.filter((lp) => lp.id !== id));
    } catch (err) {
      console.error("Error deleting leave policy:", err);
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Failed to delete leave policy";
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    leavePolicies,
    isLoading,
    error,
    fetchLeavePolicies,
    createLeavePolicy,
    updateLeavePolicy,
    deleteLeavePolicy,
  };
}

