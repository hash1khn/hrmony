"use client";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { LeaveHalfDaySession } from "@/lib/leaveHalfDay";

interface LeaveDurationSelectProps {
  id: string;
  value: LeaveHalfDaySession | "";
  onChange: (value: LeaveHalfDaySession | "") => void;
}

export function LeaveDurationSelect({ id, value, onChange }: LeaveDurationSelectProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>Duration</Label>
      <Select
        value={value || "full"}
        onValueChange={(v) => onChange(v === "full" ? "" : (v as LeaveHalfDaySession))}
      >
        <SelectTrigger id={id}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="full">Full day(s)</SelectItem>
          <SelectItem value="first_half">First half</SelectItem>
          <SelectItem value="second_half">Second half</SelectItem>
        </SelectContent>
      </Select>
      {value ? (
        <p id={`${id}-hint`} className="sr-only">
          The end date follows the start date for a half-day leave.
        </p>
      ) : null}
    </div>
  );
}
