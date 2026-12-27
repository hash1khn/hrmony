"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { LeaveDurationSelect } from "@/components/leave/LeaveDurationSelect";
import { useSubmitLock } from "@/hooks/useSubmitLock";
import { halfDayEndDate } from "@/lib/leaveHalfDay";
import { approvalRequiredLeaveTypes } from "@/lib/leave/leaveTypeFilter";
import {
  EMPTY_ON_BEHALF_FORM,
  ON_BEHALF_REASON_MAX,
  validateOnBehalfForm,
  type OnBehalfForm,
} from "@/lib/leave/onBehalfForm";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchLeaveTypes, submitLeaveRequest } from "@/store/slices/leaveSlice";

interface ApplyLeaveOnBehalfDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  employees: { id: number; name: string }[];
  employeesLoading?: boolean;
  employeesError?: string | null;
  employeesTruncated?: boolean;
  hideNoApprovalTypes?: boolean;
  emptyMessage?: string;
  onRetry?: () => void;
  onSubmitted: () => void | Promise<void>;
}

export function ApplyLeaveOnBehalfDialog({
  open,
  onOpenChange,
  employees,
  employeesLoading = false,
  employeesError = null,
  employeesTruncated = false,
  hideNoApprovalTypes = false,
  emptyMessage = "No employees available to apply for.",
  onRetry,
  onSubmitted,
}: ApplyLeaveOnBehalfDialogProps) {
  const dispatch = useAppDispatch();
  const { toast } = useToast();
  const allLeaveTypes = useAppSelector((s) => s.leave.leaveTypes) ?? [];
  const leaveTypesLoading = useAppSelector((s) => s.leave.isLoading);
  const leaveTypesError = useAppSelector((s) => s.leave.error);
  const leaveTypes = hideNoApprovalTypes ? approvalRequiredLeaveTypes(allLeaveTypes) : allLeaveTypes;
  const [form, setForm] = useState<OnBehalfForm>(EMPTY_ON_BEHALF_FORM);
  const lock = useSubmitLock();
  const busy = lock.pending;
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open && allLeaveTypes.length === 0) void dispatch(fetchLeaveTypes());
  }, [open, allLeaveTypes.length, dispatch]);

  const patch = (changes: Partial<OnBehalfForm>) => setForm((f) => ({ ...f, ...changes }));

  const handleOpenChange = (next: boolean) => {
    if (busy) return;
    if (!next) {
      setForm(EMPTY_ON_BEHALF_FORM);
      setError(null);
    }
    onOpenChange(next);
  };

  const submit = async (): Promise<boolean> => {
    const problem = validateOnBehalfForm(form);
    if (problem) {
      setError(problem);
      return false;
    }
    setError(null);
    const result = await dispatch(
      submitLeaveRequest({
        leave_type_id: Number(form.leave_type_id),
        start_date: form.start_date,
        end_date: form.end_date,
        reason: form.reason.trim() || undefined,
        employee_id: Number(form.employee_id),
        ...(form.half_day_session ? { half_day_session: form.half_day_session } : {}),
      }),
    );
    if (submitLeaveRequest.rejected.match(result)) {
      setError((result.payload as string) || "Could not apply leave.");
      return false;
    }
    toast({ title: "Leave submitted", description: "Leave was submitted for the selected employee." });
    setForm(EMPTY_ON_BEHALF_FORM);
    onOpenChange(false);
    return true;
  };

  const handleSubmit = async () => {
    let submitted = false;
    await lock.run(async () => {
      submitted = await submit();
    });
    if (submitted) await onSubmitted();
  };

  const noEmployees = !employeesLoading && !employeesError && employees.length === 0;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Apply leave on behalf</DialogTitle>
          <DialogDescription>
            Submit a leave request for an employee. It follows the normal approval flow.
          </DialogDescription>
        </DialogHeader>
        {employeesError ? (
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm text-destructive" role="alert">
              {employeesError}
            </p>
            {onRetry ? (
              <Button type="button" variant="outline" size="sm" onClick={onRetry}>
                Retry
              </Button>
            ) : null}
          </div>
        ) : null}
        {employeesTruncated ? (
          <p className="text-sm text-muted-foreground">Showing the first {employees.length} employees</p>
        ) : null}
        {noEmployees ? (
          <p className="text-sm text-muted-foreground">{emptyMessage}</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="on-behalf-employee">Employee</Label>
              <Select
                value={form.employee_id || (employeesLoading ? "loading" : "none")}
                onValueChange={(v) => patch({ employee_id: v === "none" || v === "loading" ? "" : v })}
                disabled={employeesLoading}
              >
                <SelectTrigger id="on-behalf-employee">
                  <SelectValue placeholder="Select employee" />
                </SelectTrigger>
                <SelectContent>
                  {employeesLoading ? (
                    <SelectItem value="loading" disabled>
                      Loading employees…
                    </SelectItem>
                  ) : null}
                  <SelectItem value="none">Select…</SelectItem>
                  {employees.map((emp) => (
                    <SelectItem key={emp.id} value={String(emp.id)}>
                      {emp.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="on-behalf-leave-type">Leave type</Label>
              <Select
                value={form.leave_type_id || "none"}
                onValueChange={(v) => patch({ leave_type_id: v === "none" ? "" : v })}
              >
                <SelectTrigger id="on-behalf-leave-type">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">
                    {leaveTypes.length === 0
                      ? leaveTypesLoading
                        ? "Loading…"
                        : "No leave types available"
                      : "Select…"}
                  </SelectItem>
                  {leaveTypes.map((lt) => (
                    <SelectItem key={lt.id} value={String(lt.id)}>
                      {lt.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {leaveTypesLoading ? (
                <p className="text-sm text-muted-foreground">Loading leave types…</p>
              ) : leaveTypesError && allLeaveTypes.length === 0 ? (
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm text-destructive" role="alert">
                    Could not load leave types.
                  </p>
                  <Button type="button" variant="outline" size="sm" onClick={() => void dispatch(fetchLeaveTypes())}>
                    Retry
                  </Button>
                </div>
              ) : null}
            </div>
            <LeaveDurationSelect
              id="on-behalf-duration"
              value={form.half_day_session}
              onChange={(half_day_session) =>
                patch({
                  half_day_session,
                  end_date: halfDayEndDate(half_day_session, form.start_date, form.end_date),
                })
              }
            />
            <div className="space-y-2">
              <Label htmlFor="on-behalf-start">Start date</Label>
              <Input
                id="on-behalf-start"
                type="date"
                value={form.start_date}
                onChange={(e) =>
                  patch({
                    start_date: e.target.value,
                    end_date: halfDayEndDate(form.half_day_session, e.target.value, form.end_date),
                  })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="on-behalf-end">End date</Label>
              <Input
                id="on-behalf-end"
                type="date"
                disabled={Boolean(form.half_day_session)}
                aria-describedby={form.half_day_session ? "on-behalf-duration-hint" : undefined}
                value={form.end_date}
                onChange={(e) => patch({ end_date: e.target.value })}
              />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="on-behalf-reason">Reason</Label>
              <Textarea
                id="on-behalf-reason"
                rows={3}
                maxLength={ON_BEHALF_REASON_MAX}
                placeholder="Optional"
                value={form.reason}
                onChange={(e) => patch({ reason: e.target.value })}
              />
            </div>
          </div>
        )}
        {error ? (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        ) : null}
        <DialogFooter>
          <Button variant="outline" disabled={busy} onClick={() => handleOpenChange(false)}>
            Cancel
          </Button>
          <Button disabled={busy || employeesLoading || noEmployees} onClick={() => void handleSubmit()}>
            {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Submit application
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
