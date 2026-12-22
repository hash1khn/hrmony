import { useEffect, useRef, useState } from "react";
import { apiClient } from "@/lib/api";

export function useEmployeeSearch<Row>({ search, enabled, limit, delayMs }: { search: string; enabled: boolean; limit: number; delayMs: number }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const requestRef = useRef(0);

  useEffect(() => {
    if (!enabled) return;
    const request = ++requestRef.current;
    const timer = setTimeout(async () => {
      setLoading(true);
      setFailed(false);
      try {
        const response = await apiClient.searchEmployees({ page: 1, limit, search: search || undefined });
        if (request !== requestRef.current) return;
        setRows((response.data?.items ?? []) as Row[]);
      } catch {
        if (request !== requestRef.current) return;
        setRows([]);
        setFailed(true);
      } finally {
        if (request === requestRef.current) setLoading(false);
      }
    }, delayMs);
    return () => clearTimeout(timer);
  }, [enabled, search, limit, delayMs]);

  return { rows, loading, failed };
}
