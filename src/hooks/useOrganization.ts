import { useState, useEffect } from "react";
import { apiClient } from "@/lib/api";
import { Organization, UpdateOrganizationDto } from "@/types/organization.types";

export function useOrganization() {
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchOrganization = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.getOrganization();

      if (response && response.data) {
        setOrganization(response.data);
      }
    } catch (err) {
      console.error("Error fetching organization:", err);
      setError(
        err instanceof Error ? err.message : "Failed to fetch organization"
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrganization();
  }, []);

  const updateOrganization = async (
    id: number,
    data: UpdateOrganizationDto
  ) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiClient.updateOrganization(id, data);

      if (response && response.data) {
        setOrganization(response.data);
      }
      return response;
    } catch (err) {
      console.error("Error updating organization:", err);
      setError(
        err instanceof Error ? err.message : "Failed to update organization"
      );
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    organization,
    isLoading,
    error,
    fetchOrganization,
    updateOrganization,
  };
}

