import { useState, useEffect } from "react";
import { apiClient } from "@/lib/api";

export interface TaxSlab {
  id: number;
  min_income: number;
  max_income?: number | null;
  tax_rate: number;
  created_at?: string;
  organization_id?: number;
}

export interface CreateTaxSlabDto {
  min_income: number;
  max_income?: number;
  tax_rate: number;
}

export interface UpdateTaxSlabDto {
  min_income?: number;
  max_income?: number | null;
  tax_rate?: number;
}

export function useTaxSlabs() {
  const [taxSlabs, setTaxSlabs] = useState<TaxSlab[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTaxSlabs = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.getTaxSlabs();

      if (response && response.data) {
        const taxSlabsData = Array.isArray(response.data) ? response.data : [];
        setTaxSlabs(taxSlabsData);
      } else {
        setTaxSlabs([]);
      }
    } catch (err) {
      console.error("Error fetching tax slabs:", err);
      setError(
        err instanceof Error ? err.message : "Failed to fetch tax slabs"
      );
      setTaxSlabs([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTaxSlabs();
  }, []);

  const createTaxSlab = async (data: CreateTaxSlabDto) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.createTaxSlab(data);

      if (response && response.data) {
        setTaxSlabs((prev) => [response.data!, ...prev]);
      }
      return response;
    } catch (err) {
      console.error("Error creating tax slab:", err);
      setError(
        err instanceof Error ? err.message : "Failed to create tax slab"
      );
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const updateTaxSlab = async (id: number, data: UpdateTaxSlabDto) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.updateTaxSlab(id, data);

      if (response && response.data) {
        setTaxSlabs((prev) =>
          prev.map((slab) => (slab.id === id ? response.data! : slab))
        );
      }
      return response;
    } catch (err) {
      console.error("Error updating tax slab:", err);
      setError(
        err instanceof Error ? err.message : "Failed to update tax slab"
      );
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const deleteTaxSlab = async (id: number) => {
    try {
      setIsLoading(true);
      setError(null);
      await apiClient.deleteTaxSlab(id);
      setTaxSlabs((prev) => prev.filter((slab) => slab.id !== id));
    } catch (err) {
      console.error("Error deleting tax slab:", err);
      setError(
        err instanceof Error ? err.message : "Failed to delete tax slab"
      );
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    taxSlabs,
    isLoading,
    error,
    fetchTaxSlabs,
    createTaxSlab,
    updateTaxSlab,
    deleteTaxSlab,
  };
}

