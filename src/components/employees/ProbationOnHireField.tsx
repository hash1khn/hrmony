"use client";

import { useEffect, useState } from "react";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiClient } from "@/lib/api";
import { PROBATION_MONTH_OPTIONS, formatMonths } from "@/constants/employee.constant";

const ORG_DEFAULT = "org-default";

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
      <Select value={value === "" ? ORG_DEFAULT : value} onValueChange={(v) => onChange(v === ORG_DEFAULT ? "" : v)}>
        <SelectTrigger id="probation_on_hire" aria-describedby="probation_on_hire_help">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ORG_DEFAULT}>{defaultLabel}</SelectItem>
          <SelectItem value="0">No probation</SelectItem>
          {PROBATION_MONTH_OPTIONS.map((n) => (
            <SelectItem key={n} value={String(n)}>
              {formatMonths(n)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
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
