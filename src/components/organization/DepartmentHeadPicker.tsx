"use client";

import React, { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiClient } from "@/lib/api";
import { personName } from "@/lib/approvals";
import { UserRole } from "@/types/auth.types";

const SEARCH_MIN = 2;
const SEARCH_DEBOUNCE_MS = 300;
const SEARCH_LIMIT = 50;
const BLOCKED_EMPLOYMENT_STATUSES = ["on_leave", "resigned", "terminated"];

interface DepartmentHeadPickerProps {
  id: string;
  selectedId: number | null;
  selectedName: string;
  onChange: (id: number | null, name: string) => void;
}

const choiceClass = "w-full rounded-md px-3 py-1.5 text-left text-sm hover:bg-muted";
const currentClass = "w-full rounded-md bg-muted px-3 py-1.5 text-left text-sm font-medium";

export function DepartmentHeadPicker({ id, selectedId, selectedName, onChange }: DepartmentHeadPickerProps) {
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<{ id: number; name: string }[]>([]);
  const [truncated, setTruncated] = useState(false);
  const [searchError, setSearchError] = useState(false);

  useEffect(() => {
    const term = search.trim();
    if (term.length < SEARCH_MIN) {
      setResults([]);
      setTruncated(false);
      setSearchError(false);
      return;
    }
    let cancelled = false;
    const timer = setTimeout(() => {
      apiClient
        .searchEmployees({ search: term, limit: SEARCH_LIMIT })
        .then((res) => {
          if (cancelled) return;
          const items = res.data?.items ?? [];
          const options = items
            .filter((e) => {
              const u = e.users_employees_user_idTousers;
              return (
                u?.account_status === "active" &&
                !BLOCKED_EMPLOYMENT_STATUSES.includes(e.employment_status) &&
                (e.ismanager === true || [UserRole.ADMIN, UserRole.HR_MANAGER].includes(u?.role))
              );
            })
            .map((e) => ({ id: Number(e.user_id), name: personName(e.users_employees_user_idTousers) }));
          setResults(options);
          setTruncated(items.length >= SEARCH_LIMIT);
          setSearchError(false);
        })
        .catch(() => {
          if (cancelled) return;
          setResults([]);
          setTruncated(false);
          setSearchError(true);
        });
    }, SEARCH_DEBOUNCE_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [search]);

  const shown = results.filter((o) => o.id !== selectedId);

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>Department head</Label>
      <Input
        id={id}
        placeholder="Search managers by name (at least 2 characters)"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      {searchError && (
        <p role="alert" className="text-sm text-destructive">Could not load department heads. Try searching again.</p>
      )}
      {truncated && <p className="text-sm text-muted-foreground">Keep typing to narrow the results</p>}
      <div role="group" aria-label="Department head choices" className="max-h-40 overflow-y-auto rounded-md border p-1">
        {selectedId === null ? (
          <p aria-current="true" className={currentClass}>No department head</p>
        ) : (
          <>
            <button type="button" className={choiceClass} onClick={() => onChange(null, "")}>
              No department head
            </button>
            <p aria-current="true" className={currentClass}>{selectedName}</p>
          </>
        )}
        {shown.map((o) => (
          <button key={o.id} type="button" className={choiceClass} onClick={() => onChange(o.id, o.name)}>
            {o.name}
          </button>
        ))}
      </div>
    </div>
  );
}
