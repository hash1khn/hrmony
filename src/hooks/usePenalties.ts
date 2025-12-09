import { useState, useEffect } from "react";
import { apiClient } from "@/lib/api";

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

export function usePenalties(includeInactive: boolean = false) {
  const [penalties, setPenalties] = useState<Penalty[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPenalties = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.getPenalties(includeInactive);

      if (response && response.data) {
        const penaltiesData = Array.isArray(response.data) ? response.data : [];
        setPenalties(penaltiesData);
      } else {
        setPenalties([]);
      }
    } catch (err) {
      console.error("Error fetching penalties:", err);
      setError(
        err instanceof Error ? err.message : "Failed to fetch penalties"
      );
      setPenalties([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPenalties();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [includeInactive]);

  const createPenalty = async (data: CreatePenaltyDto) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.createPenalty(data);

      if (response && response.data) {
        setPenalties((prev) => [response.data!, ...prev]);
      }
      return response;
    } catch (err) {
      console.error("Error creating penalty:", err);
      setError(
        err instanceof Error ? err.message : "Failed to create penalty"
      );
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const updatePenalty = async (id: number, data: UpdatePenaltyDto) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.updatePenalty(id, data);

      if (response && response.data) {
        setPenalties((prev) =>
          prev.map((penalty) => (penalty.id === id ? response.data! : penalty))
        );
      }
      return response;
    } catch (err) {
      console.error("Error updating penalty:", err);
      setError(
        err instanceof Error ? err.message : "Failed to update penalty"
      );
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const deletePenalty = async (id: number) => {
    try {
      setIsLoading(true);
      setError(null);
      await apiClient.deletePenalty(id);
      setPenalties((prev) => prev.filter((penalty) => penalty.id !== id));
    } catch (err) {
      console.error("Error deleting penalty:", err);
      setError(
        err instanceof Error ? err.message : "Failed to delete penalty"
      );
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    penalties,
    isLoading,
    error,
    fetchPenalties,
    createPenalty,
    updatePenalty,
    deletePenalty,
  };
}

