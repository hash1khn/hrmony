import { useState, useEffect } from "react";
import { apiClient } from "@/lib/api";
import {
  Payroll,
  PayrollWithDetails,
  CreatePayrollDto,
  UpdatePayrollDto,
  PayrollQueryDto,
  PayrollPagination,
} from "@/types/payroll.types";

export function usePayroll() {
  const [payrolls, setPayrolls] = useState<Payroll[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<PayrollPagination | null>(null);

  const fetchPayrolls = async (query?: PayrollQueryDto) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.getPayrolls(query);

      if (response && response.data) {
        const items = Array.isArray(response.data.items)
          ? response.data.items
          : [];
        setPayrolls(items);
        setPagination(response.data.pagination ?? null);
      } else {
        setPayrolls([]);
        setPagination(null);
      }
    } catch (err) {
      console.error("Error fetching payrolls:", err);
      setError(
        err instanceof Error ? err.message : "Failed to fetch payrolls"
      );
      setPayrolls([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPayrolls();
  }, []);

  const createPayroll = async (data: CreatePayrollDto) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.createPayroll(data);

      if (response && response.data) {
        setPayrolls((prev) => [response.data!, ...prev]);
      }
      return response;
    } catch (err) {
      console.error("Error creating payroll:", err);
      setError(
        err instanceof Error ? err.message : "Failed to create payroll"
      );
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const updatePayroll = async (id: number, data: UpdatePayrollDto) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.updatePayroll(id, data);

      if (response && response.data) {
        setPayrolls((prev) =>
          prev.map((p) => (p.id === id ? response.data! : p))
        );
      }
      return response;
    } catch (err) {
      console.error("Error updating payroll:", err);
      setError(
        err instanceof Error ? err.message : "Failed to update payroll"
      );
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const deletePayroll = async (id: number) => {
    try {
      setIsLoading(true);
      setError(null);
      await apiClient.deletePayroll(id);
      setPayrolls((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      console.error("Error deleting payroll:", err);
      setError(
        err instanceof Error ? err.message : "Failed to delete payroll"
      );
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    payrolls,
    isLoading,
    error,
    pagination,
    fetchPayrolls,
    createPayroll,
    updatePayroll,
    deletePayroll,
  };
}

export function useMyPayrolls(query?: PayrollQueryDto) {
  const [myPayrolls, setMyPayrolls] = useState<Payroll[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<PayrollPagination | null>(null);

  useEffect(() => {
    const fetch = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await apiClient.getMyPayrolls(query);

        if (response && response.data) {
          const items = Array.isArray(response.data.items)
            ? response.data.items
            : [];
          setMyPayrolls(items);
          setPagination(response.data.pagination ?? null);
        } else {
          setMyPayrolls([]);
          setPagination(null);
        }
      } catch (err) {
        console.error("Error fetching my payrolls:", err);
        setError(
          err instanceof Error ? err.message : "Failed to fetch payrolls"
        );
        setMyPayrolls([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    myPayrolls,
    isLoading,
    error,
    pagination,
    getMyPayrollById: async (id: number): Promise<PayrollWithDetails | null> => {
      try {
        const response = await apiClient.getMyPayrollById(id);
        return response?.data ?? null;
      } catch (err) {
        console.error('Error fetching payroll detail:', err);
        return null;
      }
    },
  };
}
