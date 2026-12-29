"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Clock,
  CheckCircle,
  
  
  Download,
  LogIn,
  LogOut,
  MapPin,
  UserCheck,
  
  Info,
} from "lucide-react";
import { StatTile } from "@/components/StatTile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useShifts } from "@/hooks/useShifts";
import { useFeature } from "@/lib/features";
import { useToast } from "@/components/ui/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchMyAttendance, markAttendance } from "@/store/slices/attendanceSlice";
import { fetchLeaveTypes, fetchMyLeaveBalances } from "@/store/slices/leaveSlice";
import { mergeLeaveTypesWithBalanceRecords } from "@/lib/leaveBalanceApi";
import { localDateString } from "@/lib/dateUtils";
import { parseLocation } from "@/lib/utils";
import {
  AttendanceViewType,
  
  AttendanceAction,
  type Attendance,
} from "@/types/attendance.types";
import { apiClient } from "@/lib/api";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { StatusBadge } from "@/components/StatusBadge";

export type MyAttendanceSelfServiceProps = {
  /** When true, omit the top page title row (for HR embedded tab). */
  embedded?: boolean;
  /**
   * When set (e.g. on HR Attendance), replaces the "Today's Attendance" card in the Mark tab.
   * The "Today's Summary" card stays in the right column on large screens.
   */
  markTabLeftSlot?: React.ReactNode;
};

export function MyAttendanceSelfService({
  embedded = false,
  markTabLeftSlot,
}: MyAttendanceSelfServiceProps) {
  const shiftsOn = useFeature("shifts");
  const leaveOn = useFeature("leave");
  const { shifts } = useShifts(undefined, shiftsOn);
  const { toast } = useToast();
  const { user } = useAuth();
  const dispatch = useAppDispatch();

  const attendances = useAppSelector((state) => state.attendance.myAttendances) ?? [];
  const summary = useAppSelector((state) => state.attendance.mySummary) ?? null;
  const myAttendanceLoading = useAppSelector((state) => state.attendance.myAttendanceLoading);
  const mutationLoading = useAppSelector((state) => state.attendance.mutationLoading);
  const error = useAppSelector((state) => state.attendance.error) ?? null;
  const viewInfo = useAppSelector((state) => state.attendance.myViewInfo) ?? null;
  const myLeaveBalances = useAppSelector((state) => state.leave.myLeaveBalances) ?? [];
  const leaveTypes = useAppSelector((state) => state.leave.leaveTypes) ?? [];

  const [viewType, setViewType] = useState<AttendanceViewType>(AttendanceViewType.MONTHLY);
  const [selectedDate, setSelectedDate] = useState<string>(localDateString);
  const [chosenLocation, setChosenLocation] = useState<string | null>(null);
  const [shiftIdMark, setShiftIdMark] = useState<string>("");
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [todayRow, setTodayRow] = useState<Attendance | null>(null);

  const attendanceQuery = useMemo(
    () => ({
      view: viewType,
      date: selectedDate,
      limit: 100,
    }),
    [viewType, selectedDate],
  );

  useEffect(() => {
    dispatch(fetchMyAttendance(attendanceQuery));
  }, [dispatch, attendanceQuery]);

  useEffect(() => {
    if (!leaveOn) return;
    const y = new Date().getFullYear();
    dispatch(fetchLeaveTypes());
    dispatch(fetchMyLeaveBalances(y));
  }, [dispatch, leaveOn]);

  const balanceYear = new Date().getFullYear();
  const mergedLeaveBalances = useMemo(
    () =>
      mergeLeaveTypesWithBalanceRecords(
        leaveTypes,
        myLeaveBalances,
        balanceYear,
      ),
    [leaveTypes, myLeaveBalances, balanceYear],
  );

  // Self-marks are dated by the backend in the organization's time zone, so
  // "today" is the org's today, not the browser's. The browser date only
  // serves to re-create the callback after local midnight.
  const today = localDateString();
  const dayKey = (d: string | null | undefined) => {
    if (!d) return "";
    // Prisma @db.Date fields come back as "YYYY-MM-DDT00:00:00.000Z"; take the calendar portion.
    const s = String(d).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
    return s.slice(0, 10);
  };

  const refreshTodayRow = React.useCallback(async () => {
    try {
      // No date: the backend defaults to the org's today and returns it as dateFrom.
      const res = await apiClient.getMyAttendance({
        view: AttendanceViewType.DAILY,
        limit: 50,
      });
      const orgToday = res?.data?.dateFrom;
      const rows = res?.data?.attendances ?? [];
      const match = orgToday
        ? (rows.find((a: Attendance) => dayKey(a.date) === orgToday) ?? null)
        : null;
      setTodayRow(match ?? res?.data?.openOvernightAttendance ?? null);
    } catch {
      setTodayRow(null);
    }
  }, [today]);

  useEffect(() => {
    void refreshTodayRow();
  }, [refreshTodayRow]);

  const slot = todayRow;
  const recordedLocation = parseLocation(todayRow?.notes);
  const location = chosenLocation ?? recordedLocation ?? "Office";
  const dayComplete =
    Boolean(slot?.check_in_time) && Boolean(slot?.check_out_time);
  const isCheckedIn =
    Boolean(slot?.check_in_time) && slot?.check_out_time == null;
  const checkInTime = slot?.check_in_time
    ? new Date(slot.check_in_time).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      })
    : null;
  const checkOutTime = slot?.check_out_time
    ? new Date(slot.check_out_time).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      })
    : null;

  const presentDays = summary?.days_present ?? 0;
  const lateDays = summary?.late || 0;
  const attendanceRate = summary?.attendance_rate ?? 0;

  const totalHoursWorked = Number(
    attendances
      .filter((a) => a.check_in_time && a.check_out_time)
      .reduce((total, record) => {
        if (record.check_in_time && record.check_out_time) {
          const checkIn = new Date(record.check_in_time);
          const checkOut = new Date(record.check_out_time);
          const hours = (checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60);
          return total + hours;
        }
        return total;
      }, 0)
      .toFixed(2),
  );

  const getCurrentTime = () =>
    new Date().toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

  const handleCheckIn = async () => {
    if (dayComplete) {
      toast({
        title: "Already completed",
        description:
          "You have already checked in and checked out for today. Use Attendance History or ask an administrator if a correction is needed.",
        variant: "destructive",
      });
      return;
    }
    try {
      setIsActionLoading(true);
      const markPayload: {
        action: AttendanceAction;
        notes?: string;
        shiftId?: number;
        attendanceDate: string;
      } = {
        action: AttendanceAction.CHECK_IN,
        attendanceDate: localDateString(),
        // Keep a note someone already left on today's record, unless a location was picked
        notes: todayRow?.notes && !chosenLocation ? undefined : `Location: ${location}`,
      };
      const sid = shiftIdMark ? parseInt(shiftIdMark, 10) : NaN;
      if (shiftIdMark && !Number.isNaN(sid)) markPayload.shiftId = sid;

      const result = await dispatch(markAttendance(markPayload));
      if (markAttendance.rejected.match(result)) {
        const msg =
          (typeof result.payload === "string" && result.payload) ||
          result.error.message ||
          "Failed to check in";
        throw new Error(msg);
      }
      await refreshTodayRow();
      dispatch(fetchMyAttendance(attendanceQuery));
      toast({
        title: "Checked in",
        description: `You checked in at ${getCurrentTime()}`,
      });
    } catch (err) {
      toast({
        title: "Check In Failed",
        description: err instanceof Error ? err.message : "Failed to check in",
        variant: "destructive",
      });
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleCheckOut = async () => {
    try {
      setIsActionLoading(true);
      const markPayload: {
        action: AttendanceAction;
        notes?: string;
        shiftId?: number;
        attendanceDate: string;
      } = {
        action: AttendanceAction.CHECK_OUT,
        attendanceDate: localDateString(),
        // Only a changed location is sent, so checking out never overwrites what check-in recorded
        notes: chosenLocation && chosenLocation !== recordedLocation ? `Location: ${chosenLocation}` : undefined,
      };
      const sidOut = shiftIdMark ? parseInt(shiftIdMark, 10) : NaN;
      if (shiftIdMark && !Number.isNaN(sidOut)) markPayload.shiftId = sidOut;

      const result = await dispatch(markAttendance(markPayload));
      if (markAttendance.rejected.match(result)) {
        const msg =
          (typeof result.payload === "string" && result.payload) ||
          result.error.message ||
          "Failed to check out";
        throw new Error(msg);
      }
      await refreshTodayRow();
      dispatch(fetchMyAttendance(attendanceQuery));
      toast({
        title: "Checked out",
        description: `You checked out at ${getCurrentTime()}`,
      });
    } catch (err) {
      toast({
        title: "Check Out Failed",
        description: err instanceof Error ? err.message : "Failed to check out",
        variant: "destructive",
      });
    } finally {
      setIsActionLoading(false);
    }
  };

  const exportToCSV = () => {
    const headers = ["Date", "Check In", "Check Out", "Hours", "Status", "Late Minutes", "Notes"];
    const rows = attendances.map((record) => {
      const date = new Date(record.date).toLocaleDateString(undefined, { timeZone: 'UTC' });
      const ci = record.check_in_time
        ? new Date(record.check_in_time).toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
          })
        : "-";
      const co = record.check_out_time
        ? new Date(record.check_out_time).toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
          })
        : "-";
      const hours = calculateHours(record.check_in_time, record.check_out_time);
      return [date, ci, co, hours, record.status || "-", record.late_minutes ?? 0, record.notes || ""];
    });
    const csv = [headers, ...rows].map((row) => row.map((v) => `"${v}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `my_attendance_${viewType}_${selectedDate}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const formatTime = (timeString: string | null) => {
    if (!timeString) return "-";
    return new Date(timeString).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const calculateHours = (checkIn: string | null, checkOut: string | null) => {
    if (!checkIn || !checkOut) return "0h 0m";
    const checkInTime = new Date(checkIn);
    const checkOutTime = new Date(checkOut);
    const diffMs = checkOutTime.getTime() - checkInTime.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    return `${diffHours}h ${diffMinutes}m`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    });
  };

  const historyBusy = myAttendanceLoading;
  const actionBusy = isActionLoading || mutationLoading || historyBusy;

  return (
    <div className="space-y-6 sm:space-y-8">
      {!embedded && (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">My Attendance</h1>
            <p className="text-foreground/70 mt-2">
              Mark your attendance and view your attendance history
            </p>
          </div>
          <Button
            variant="outline"
            className="w-full sm:w-auto"
            onClick={exportToCSV}
          >
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
        </div>
      )}

      {embedded && (
        <div className="flex justify-end">
          <Button
            variant="outline"
            size="sm"
            className="rounded-xl bg-card shadow-sm"
            onClick={exportToCSV}
          >
            <Download className="w-4 h-4 mr-2" />
            Export my CSV
          </Button>
        </div>
      )}

      {!embedded && (
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-6">
          <StatTile
            label="Days Present"
            value={presentDays}
            hint="This period"
          />
          <StatTile
            label="Late Arrivals"
            value={lateDays}
            hint="This period"
          />
          <StatTile
            label="Total Hours"
            value={totalHoursWorked}
            hint="Hours worked this period"
          />
          <StatTile
            label="Attendance Rate"
            value={attendanceRate}
            hint="Presence percentage"
          />
        </div>
      )}

      <Tabs defaultValue="mark" className="space-y-6">
        <TabsList className="bg-card border grid h-auto w-full grid-cols-2 gap-1 rounded-2xl p-1.5 shadow-sm">
          <TabsTrigger
            value="mark"
            className="rounded-xl px-3 py-2.5 text-sm data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-md sm:px-4"
          >
            Mark Attendance
          </TabsTrigger>
          <TabsTrigger
            value="history"
            className="rounded-xl px-3 py-2.5 text-sm data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-md sm:px-4"
          >
            Attendance History
          </TabsTrigger>
        </TabsList>

        <TabsContent value="mark" className="space-y-6">
          <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2">
            <div className="min-w-0">
              {markTabLeftSlot ?? (
            <Card className="overflow-hidden rounded-2xl">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-xl">
                  <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                    <Clock className="w-4 h-4 text-white" />
                  </div>
                  Today&apos;s Attendance
                </CardTitle>
                <CardDescription className="text-sm text-foreground/60">
                  {new Date().toLocaleDateString("en-US", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {dayComplete && (
                  <Alert className="border-primary/20 bg-primary/5">
                    <Info className="h-4 w-4 text-primary" />
                    <AlertTitle>Day complete</AlertTitle>
                    <AlertDescription>
                      You have already checked in and out for today. Another check-in is not allowed for the same day.
                      If times need to be corrected, contact an administrator or HR.
                    </AlertDescription>
                  </Alert>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="p-4 bg-green-50 rounded-xl border border-green-200">
                    <div className="flex items-center gap-2 mb-2">
                      <LogIn className="w-4 h-4 text-green-600" />
                      <span className="text-sm font-medium text-green-800">Check In</span>
                    </div>
                    <div className="text-xl font-bold text-foreground">{checkInTime || "-"}</div>
                  </div>
                  <div className="p-4 bg-muted/40 rounded-xl border">
                    <div className="flex items-center gap-2 mb-2">
                      <LogOut className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm font-medium text-muted-foreground">Check Out</span>
                    </div>
                    <div className="text-xl font-bold text-foreground">{checkOutTime || "-"}</div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="location-self">Location</Label>
                  <select
                    id="location-self"
                    className="w-full px-3 py-2 border border-input rounded-md bg-background"
                    value={location}
                    onChange={(e) => setChosenLocation(e.target.value)}
                  >
                    <option value="Office">Office</option>
                    <option value="Remote">Remote</option>
                    <option value="On-site">On-site</option>
                  </select>
                </div>

                {shiftsOn && (
                  <div className="space-y-2">
                    <Label htmlFor="shift-self">Shift (optional)</Label>
                    <select
                      id="shift-self"
                      className="w-full px-3 py-2 border border-input rounded-md bg-background"
                      value={shiftIdMark}
                      onChange={(e) => setShiftIdMark(e.target.value)}
                    >
                      <option value="">Use default shift resolution</option>
                      {shifts.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="space-y-3">
                  {dayComplete ? (
                    <Button className="w-full" size="lg" disabled>
                      <LogIn className="w-5 h-5 mr-2" />
                      Check-in closed for today
                    </Button>
                  ) : !isCheckedIn ? (
                    <Button
                      className="w-full"
                      onClick={handleCheckIn}
                      size="lg"
                      disabled={actionBusy}
                    >
                      <LogIn className="w-5 h-5 mr-2" />
                      {isActionLoading || mutationLoading ? "Checking In..." : "Check In"}
                    </Button>
                  ) : (
                    <Button
                      className="w-full"
                      onClick={handleCheckOut}
                      size="lg"
                      disabled={actionBusy}
                    >
                      <LogOut className="w-5 h-5 mr-2" />
                      {isActionLoading || mutationLoading ? "Checking out..." : "Check out"}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
              )}
            </div>

            <div className="min-w-0">
            <Card className="overflow-hidden rounded-2xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-primary" />
                  Today&apos;s Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between rounded-xl border bg-muted/40 p-4">
                    <span className="text-sm font-medium text-foreground/80">Status</span>
                    {isCheckedIn ? (
                      <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Checked In
                      </Badge>
                    ) : checkInTime ? (
                      <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-100">
                        <Clock className="w-3 h-3 mr-1" />
                        Checked Out
                      </Badge>
                    ) : (
                      <Badge variant="secondary">Not Checked In</Badge>
                    )}
                  </div>

                  {/* Role */}
                  <div className="flex items-center justify-between rounded-xl border bg-muted/40 p-4">
                    <span className="text-sm font-medium text-foreground/80">Role</span>
                    <span className="text-sm font-medium capitalize">
                      {user?.role?.replace('_', ' ') ?? '—'}
                    </span>
                  </div>

                  {/* Leave balance summary */}
                  {leaveOn && (
                  <div className="flex items-center justify-between rounded-xl border bg-muted/40 p-4">
                    <span className="text-sm font-medium text-foreground/80">Leave Balance</span>
                    {mergedLeaveBalances.length === 0 ? (
                      <span className="text-sm text-muted-foreground">—</span>
                    ) : (
                      <div className="text-sm font-medium text-right">
                        {mergedLeaveBalances.map((b) => {
                          const name = b.leave_types?.name ?? "Leave";
                          const rem = Math.max(
                            0,
                            b.total_allocated + b.carried_forward - b.used,
                          );
                          return (
                            <div key={b.id}>
                              {name}: {rem} days left
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                  )}

                  {checkInTime && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between rounded-xl border bg-muted/40 p-4">
                        <span className="text-sm font-medium text-foreground/80">Check In Time</span>
                        <span className="font-mono text-sm font-bold">{checkInTime}</span>
                      </div>
                      {checkOutTime && (
                        <div className="flex items-center justify-between rounded-xl border bg-muted/40 p-4">
                          <span className="text-sm font-medium text-foreground/80">Check Out Time</span>
                          <span className="font-mono text-sm font-bold">{checkOutTime}</span>
                        </div>
                      )}
                      <div className="flex items-center justify-between rounded-xl border bg-muted/40 p-4">
                        <span className="text-sm font-medium text-foreground/80">Location</span>
                        <div className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-foreground/50" />
                          <span className="text-sm font-medium">{todayRow ? recordedLocation ?? "—" : location}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="history" className="space-y-6">
          <Card className="overflow-hidden rounded-2xl">
            <CardContent className="p-6">
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-3 sm:flex-row">
                  <select aria-label="View"
                    className="w-full rounded-xl border bg-card px-3 py-2 text-base md:text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/25 sm:w-auto"
                    value={viewType}
                    onChange={(e) => setViewType(e.target.value as AttendanceViewType)}
                  >
                    <option value={AttendanceViewType.DAILY}>Daily</option>
                    <option value={AttendanceViewType.WEEKLY}>Weekly</option>
                    <option value={AttendanceViewType.MONTHLY}>Monthly</option>
                  </select>
                  <Input aria-label="Date"
                    type="date"
                    className="w-full rounded-xl border bg-card shadow-sm focus-visible:ring-primary/25 sm:w-auto"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                  />
                </div>
                {viewInfo && (
                  <p className="text-sm text-muted-foreground">
                    Showing {attendances.length} records from{" "}
                    {new Date(viewInfo.dateFrom).toLocaleDateString(undefined, { timeZone: "UTC" })} to{" "}
                    {new Date(viewInfo.dateTo).toLocaleDateString(undefined, { timeZone: "UTC" })}
                  </p>
                )}
                {error && <p className="text-sm text-red-600">{error}</p>}
              </div>
            </CardContent>
          </Card>

          <Card className="overflow-hidden rounded-2xl">
            <CardContent className="p-0">
              <Table containerLabel="My attendance records table" className="md:min-w-[760px]">
                <TableHeader>
                  <TableRow className="border-b border-border/60 bg-primary/5 hover:bg-muted/40">
                    <TableHead className="text-primary font-semibold rounded-tl-lg">
                      Date
                    </TableHead>
                    <TableHead className="text-primary font-semibold">Check In</TableHead>
                    <TableHead className="text-primary font-semibold">Check Out</TableHead>
                    <TableHead className="text-primary font-semibold">Total Hours</TableHead>
                    <TableHead className="text-primary font-semibold">Status</TableHead>
                    <TableHead className="hidden rounded-tr-lg font-semibold text-primary md:table-cell">
                      Location
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {historyBusy ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8">
                        Loading attendance records...
                      </TableCell>
                    </TableRow>
                  ) : attendances.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        No attendance records found
                      </TableCell>
                    </TableRow>
                  ) : (
                    attendances.map((record) => {
                      const hours = calculateHours(record.check_in_time, record.check_out_time);
                      return (
                        <TableRow
                          key={record.id}
                          className="border-b border-border/40 transition-colors hover:bg-muted"
                        >
                          <TableCell>
                            <div className="font-medium">{formatDate(record.date)}</div>
                            {parseLocation(record.notes) && (
                              <p className="mt-1 text-sm text-muted-foreground md:hidden">{parseLocation(record.notes)}</p>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-sm">{formatTime(record.check_in_time)}</span>
                              {record.late_minutes > 0 && (
                                <Badge variant="destructive" className="text-xs">
                                  +{record.late_minutes}m
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className="font-mono text-sm">{formatTime(record.check_out_time)}</span>
                          </TableCell>
                          <TableCell>
                            <span className="font-mono text-sm">{hours}</span>
                          </TableCell>
                          <TableCell><StatusBadge status={record.status} /></TableCell>
                          <TableCell className="hidden md:table-cell">
                            <div className="flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-foreground/50" />
                              <span className="text-sm">{parseLocation(record.notes) ?? "—"}</span>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
