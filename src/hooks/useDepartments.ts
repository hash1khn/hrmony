import { useState, useEffect, useCallback } from "react";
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

  // Memoize query values to prevent unnecessary re-fetches
  const queryPage = query?.page;
  const queryLimit = query?.limit;
  const querySearch = query?.search;

  const fetchDepartments = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.getDepartments(query);

      // Debug log to understand response structure
      console.log("Department API Response:", response);
      console.log("Response type:", typeof response);
      console.log("Response.data:", response?.data);
      console.log("Is response.data an array?", Array.isArray(response?.data));

      // Based on backend SerializePaginatedResponse structure
      let departmentsData: Department[] = [];
      let paginationData = {
        page: queryPage || 1,
        limit: queryLimit || 10,
        total: 0,
        totalPages: 0,
      };

      // Handle the backend response structure
      if (response) {
        // Case 1: If response.data is an array (most common case - direct array response)
        if (response.data && Array.isArray(response.data)) {
          departmentsData = response.data;
          paginationData.total = response.data.length;
        }
        // Case 2: If response has pagination structure from SerializePaginatedResponse
        else if ((response as any).pagination) {
          departmentsData = Array.isArray(response.data) ? response.data : [];
          paginationData = {
            page: (response as any).pagination.page || query?.page || 1,
            limit: (response as any).pagination.limit || query?.limit || 10,
            total: (response as any).pagination.total || 0,
            totalPages: (response as any).pagination.totalPages || 0,
          };
        }
        // Case 3: If response.data has nested data structure (response.data.data)
        else if (
          response.data &&
          typeof response.data === 'object' &&
          !Array.isArray(response.data) &&
          (response.data as any).data &&
          Array.isArray((response.data as any).data)
        ) {
          departmentsData = (response.data as any).data;
          paginationData.total =
            (response.data as any).total || (response.data as any).data.length;
        }
        // Case 4: If response itself is an array (unlikely but possible)
        else if (Array.isArray(response)) {
          departmentsData = response;
          paginationData.total = response.length;
        }
        // Case 5: If response.data exists but is not an array, try to extract it
        else if (response.data && typeof response.data === 'object' && !Array.isArray(response.data)) {
          // Try to find an array property in response.data
          const dataObj = response.data as any;
          if (dataObj.departments && Array.isArray(dataObj.departments)) {
            departmentsData = dataObj.departments;
            paginationData.total = dataObj.departments.length;
          } else if (dataObj.items && Array.isArray(dataObj.items)) {
            departmentsData = dataObj.items;
            paginationData.total = dataObj.items.length;
          } else if (dataObj.results && Array.isArray(dataObj.results)) {
            departmentsData = dataObj.results;
            paginationData.total = dataObj.results.length;
          }
        }
      }

      // Ensure departmentsData is always an array
      const safeDepartmentsData = Array.isArray(departmentsData)
        ? departmentsData
        : [];

      console.log("Safe departments data:", safeDepartmentsData);
      console.log("Departments count:", safeDepartmentsData.length);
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
  }, [query, queryPage, queryLimit, querySearch]);

  useEffect(() => {
    fetchDepartments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryPage, queryLimit, querySearch]);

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
