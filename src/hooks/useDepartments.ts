import { useState, useEffect } from "react";
import { apiClient } from "@/lib/api";
import {
  Department,
  CreateDepartmentDto,
  UpdateDepartmentDto,
  DepartmentQueryDto,
} from "@/types/department.types";

export function useDepartments(query?: DepartmentQueryDto) {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  const fetchDepartments = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.getDepartments(query);

      // Debug log to understand response structure
      // console.log("Department API Response:", response);

      // Based on backend SerializePaginatedResponse structure
      let departmentsData: Department[] = [];
      let paginationData = {
        page: query?.page || 1,
        limit: query?.limit || 10,
        total: 0,
        totalPages: 0,
      };

      // Handle the backend response structure
      if (response && response.data) {
        // If response.data is an array (direct array response)
        if (Array.isArray(response.data)) {
          departmentsData = response.data;
          paginationData.total = response.data.length;
        }
        // If response has pagination structure from SerializePaginatedResponse
        else if ((response as any).pagination) {
          departmentsData = response.data || [];
          paginationData = {
            page: (response as any).pagination.page || query?.page || 1,
            limit: (response as any).pagination.limit || query?.limit || 10,
            total: (response as any).pagination.total || 0,
            totalPages: (response as any).pagination.totalPages || 0,
          };
        }
        // If response.data has nested data structure
        else if (
          (response.data as any).data &&
          Array.isArray((response.data as any).data)
        ) {
          departmentsData = (response.data as any).data;
          paginationData.total =
            (response.data as any).total || (response.data as any).data.length;
        }
      }

      // Ensure departmentsData is always an array
      const safeDepartmentsData = Array.isArray(departmentsData)
        ? departmentsData
        : [];

      // console.log("Safe departments data:", safeDepartmentsData);
      setDepartments(safeDepartmentsData);
      setPagination({
        ...paginationData,
        totalPages: Math.ceil(paginationData.total / paginationData.limit),
      });
    } catch (err) {
      console.error("Error fetching departments:", err);
      setError(
        err instanceof Error ? err.message : "Failed to fetch departments"
      );
      setDepartments([]); // Ensure departments is always an array
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, [query?.page, query?.limit, query?.search]);

  const createDepartment = async (data: CreateDepartmentDto) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.createDepartment(data);

      if (response && response.data) {
        setDepartments((prev) => [response.data!, ...prev]);
      }
      return response;
    } catch (err) {
      console.error("Error creating department:", err);
      setError(
        err instanceof Error ? err.message : "Failed to create department"
      );
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const updateDepartment = async (id: number, data: UpdateDepartmentDto) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.updateDepartment(id, data);

      if (response && response.data) {
        setDepartments((prev) =>
          prev.map((dept) => (dept.id === id ? response.data! : dept))
        );
      }
      return response;
    } catch (err) {
      console.error("Error updating department:", err);
      setError(
        err instanceof Error ? err.message : "Failed to update department"
      );
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const deleteDepartment = async (id: number) => {
    try {
      setIsLoading(true);
      setError(null);
      await apiClient.deleteDepartment(id);
      setDepartments((prev) => prev.filter((dept) => dept.id !== id));
    } catch (err) {
      console.error("Error deleting department:", err);
      setError(
        err instanceof Error ? err.message : "Failed to delete department"
      );
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    departments,
    isLoading,
    error,
    pagination,
    fetchDepartments,
    createDepartment,
    updateDepartment,
    deleteDepartment,
  };
}

export function useDepartment(id: number) {
  const [department, setDepartment] = useState<Department | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDepartment = async () => {
    if (!id) return;

    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.getDepartmentById(id);

      if (response && response.data) {
        setDepartment(response.data);
      }
    } catch (err) {
      console.error("Error fetching department:", err);
      setError(
        err instanceof Error ? err.message : "Failed to fetch department"
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartment();
  }, [id]);

  return {
    department,
    isLoading,
    error,
    fetchDepartment,
  };
}
