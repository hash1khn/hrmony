"use client";

import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { useAppDispatch } from "@/store/hooks";
import { markAttendance } from "@/store/slices/attendanceSlice";
import { AttendanceAction } from "@/types/attendance.types";
import { useTheme } from "@/hooks/useTheme";
import { useShifts } from "@/hooks/useShifts";
import { useFeature } from "@/lib/features";

export type MarkAttendanceUserOption = {
  id: number;
  name: string;
  email: string;
  role?: string;
};

export type MarkAttendanceForUserDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  employeeOptions: MarkAttendanceUserOption[];
  onSuccess: () => void;
  title?: string;
  description?: string;
};

export function MarkAttendanceForUserDialog({
  open,
  onOpenChange,
  employeeOptions,
  onSuccess,
  title = "Record attendance for someone else",
  description = "Choose who to record attendance for, then check in or out. The date and time you set are stored with the record.",
}: MarkAttendanceForUserDialogProps) {
  const { themeClasses } = useTheme();
  const { toast } = useToast();
  const dispatch = useAppDispatch();
  const shiftsOn = useFeature("shifts");
  const { shifts } = useShifts(undefined, shiftsOn);

  const [employeeId, setEmployeeId] = useState<string>("");
  const [action, setAction] = useState<AttendanceAction>(AttendanceAction.CHECK_IN);
  const [eventLocal, setEventLocal] = useState("");
  const [shiftId, setShiftId] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      const d = new Date();
      const pad = (n: number) => String(n).padStart(2, "0");
      const local = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
      setEventLocal(local);
      setShiftId("");
      setNotes("");
      setAction(AttendanceAction.CHECK_IN);
      setEmployeeId("");
    }
  }, [open]);

  const handleSubmit = async () => {
    const uid = employeeId ? parseInt(employeeId, 10) : NaN;
    if (!employeeId || Number.isNaN(uid)) {
      toast({
        title: "Select a person",
        description: "Choose an employee (user) to record attendance for.",
        variant: "destructive",
      });
      return;
    }
    if (!eventLocal) {
      toast({
        title: "Event time required",
        description: "Pick date and time for this attendance event.",
        variant: "destructive",
      });
      return;
    }
    const eventTime = new Date(eventLocal).toISOString();
    if (Number.isNaN(new Date(eventTime).getTime())) {
      toast({ title: "Invalid time", description: "Check the event date and time.", variant: "destructive" });
      return;
    }

    try {
      setSubmitting(true);
      const payload: {
        action: AttendanceAction;
        employeeId: number;
        eventTime: string;
        attendanceDate: string;
        shiftId?: number;
        notes?: string;
      } = {
        action,
        employeeId: uid,
        eventTime,
        attendanceDate: eventLocal.slice(0, 10),
      };
      const sid = shiftId ? parseInt(shiftId, 10) : NaN;
      if (shiftId && !Number.isNaN(sid)) payload.shiftId = sid;
      if (notes.trim()) payload.notes = notes.trim();

      const result = await dispatch(markAttendance(payload));
      if (markAttendance.rejected.match(result)) {
        const msg =
          (typeof result.payload === "string" && result.payload) ||
          result.error.message ||
          "Failed to record attendance";
        throw new Error(msg);
      }
      toast({
        title: "Attendance recorded",
        description:
          action === AttendanceAction.CHECK_IN ? "Check-in saved." : "Check-out saved.",
      });
      onSuccess();
      onOpenChange(false);
    } catch (e) {
      toast({
        title: "Could not record attendance",
        description: e instanceof Error ? e.message : "Request failed",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="mark-for-user">Person (user id)</Label>
            <select
              id="mark-for-user"
              className="w-full px-3 py-2 border border-input rounded-md bg-background"
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
            >
              <option value="">Select…</option>
              {employeeOptions.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} — {u.email}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="mark-action">Action</Label>
            <select
              id="mark-action"
              className="w-full px-3 py-2 border border-input rounded-md bg-background"
              value={action}
              onChange={(e) => setAction(e.target.value as AttendanceAction)}
            >
              <option value={AttendanceAction.CHECK_IN}>Check in</option>
              <option value={AttendanceAction.CHECK_OUT}>Check out</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="mark-event">Event date &amp; time</Label>
            <input
              id="mark-event"
              type="datetime-local"
              className="w-full px-3 py-2 border border-input rounded-md bg-background"
              value={eventLocal}
              onChange={(e) => setEventLocal(e.target.value)}
            />
          </div>
          {shiftsOn && (
            <div className="space-y-2">
              <Label htmlFor="mark-shift">Shift (optional)</Label>
              <select
                id="mark-shift"
                className="w-full px-3 py-2 border border-input rounded-md bg-background"
                value={shiftId}
                onChange={(e) => setShiftId(e.target.value)}
              >
                <option value="">Default / auto</option>
                {shifts.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="mark-notes">Notes (optional)</Label>
            <Textarea
              id="mark-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional note (e.g. remote, on-site)"
            />
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            type="button"
            className={themeClasses.primaryButton}
            disabled={submitting}
            onClick={handleSubmit}
          >
            {submitting ? "Saving…" : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
