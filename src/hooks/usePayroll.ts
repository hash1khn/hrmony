import { useState, useEffect } from "react";
import { apiClient } from "@/lib/api";
import {
  Payroll,
  PayrollWithDetails,
  PayrollRun,
  CreatePayrollDto,
  UpdatePayrollDto,
  PayrollQueryDto,
  PayrollPagination,
  CreateRunDto,
  UpdateRunEmployeeDto,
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

export function usePayrollRuns() {
  const [runs, setRuns] = useState<PayrollRun[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedRun, setSelectedRun] = useState<PayrollRun | null>(null);
  const [selectedRunLoading, setSelectedRunLoading] = useState(false);

  const fetchRuns = async (query?: { page?: number; limit?: number; status?: string }) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.getPayrollRuns(query);
      if (response?.data) {
        const items = Array.isArray(response.data.items)
          ? response.data.items
          : Array.isArray(response.data)
          ? response.data
          : [];
        setRuns(items);
      } else {
        setRuns([]);
      }
    } catch (err) {
      console.error('Error fetching payroll runs:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch payroll runs');
      setRuns([]);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchRunById = async (id: number) => {
    try {
      setSelectedRunLoading(true);
      const response = await apiClient.getPayrollRunById(id);
      if (response?.data) {
        setSelectedRun(response.data);
      }
      return response?.data ?? null;
    } catch (err) {
      console.error('Error fetching payroll run:', err);
      return null;
    } finally {
      setSelectedRunLoading(false);
    }
  };

  const createRun = async (data: CreateRunDto): Promise<PayrollRun> => {
    try {
      setIsLoading(true);
      const response = await apiClient.createPayrollRun(data);
      if (response?.data) {
        setRuns((prev) => [response.data!, ...prev]);
        return response.data;
      }
      throw new Error('No data returned from createPayrollRun');
    } catch (err) {
      console.error('Error creating payroll run:', err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const _updateRunInList = (updated: PayrollRun) => {
    setRuns((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
    if (selectedRun?.id === updated.id) setSelectedRun(updated);
  };

  const submitForReview = async (id: number) => {
    const response = await apiClient.submitRunForReview(id);
    if (response?.data) _updateRunInList(response.data);
    return response;
  };

  const releasePayrollRun = async (id: number) => {
    const response = await apiClient.releaseRun(id);
    if (response?.data) _updateRunInList(response.data);
    return response;
  };

  const cancelPayrollRun = async (id: number) => {
    const response = await apiClient.cancelRun(id);
    if (response?.data) _updateRunInList(response.data);
    return response;
  };

  const markPaid = async (id: number) => {
    const response = await apiClient.markRunPaid(id);
    if (response?.data) _updateRunInList(response.data);
    return response;
  };

  useEffect(() => {
    fetchRuns();
  }, []);

  return {
    runs,
    isLoading,
    error,
    selectedRun,
    selectedRunLoading,
    fetchRuns,
    fetchRunById,
    createRun,
    submitForReview,
    releaseRun: releasePayrollRun,
    cancelRun: cancelPayrollRun,
    markPaid,
  };
}
