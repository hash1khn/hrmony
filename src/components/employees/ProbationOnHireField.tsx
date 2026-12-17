"use client";

import { useEffect, useState } from "react";
import { Label } from "@/components/ui/label";
import { apiClient } from "@/lib/api";
import { PROBATION_MONTH_OPTIONS, formatMonths } from "@/constants/employee.constant";

export default function ProbationOnHireField({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const [orgDefault, setOrgDefault] = useState<number | null | undefined>(undefined);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    apiClient
      .getProbationDefault()
      .then((res) => active && setOrgDefault(res.data?.default_duration_months ?? null))
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, []);

  const defaultLabel = failed
    ? "Organization default (could not load)"
    : orgDefault === undefined
      ? "Organization default"
      : `Organization default (${orgDefault === null ? "none" : formatMonths(orgDefault)})`;

  return (
    <div className="space-y-2">
      <Label htmlFor="probation_on_hire">Probation</Label>
      <select
        id="probation_on_hire"
        className="w-full px-3 py-2 border border-input rounded-md bg-background"
        value={value}
        aria-describedby="probation_on_hire_help"
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">{defaultLabel}</option>
        <option value="0">No probation</option>
        {PROBATION_MONTH_OPTIONS.map((n) => (
          <option key={n} value={String(n)}>
            {formatMonths(n)}
          </option>
        ))}
      </select>
      {failed && (
        <p role="alert" className="text-xs text-destructive">
          Could not load the organization default.
        </p>
      )}
      <p id="probation_on_hire_help" className="text-xs text-muted-foreground">
        Starts on the hire date. The organization default is skipped if it would already be over by today. Extend or
        confirm it later from the employee&apos;s Probation card.
      </p>
    </div>
  );
}
