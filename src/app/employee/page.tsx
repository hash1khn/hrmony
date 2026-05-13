"use client";

import React, { useEffect, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, Calendar, TicketCheck, CalendarClock, ChevronRight, AlertCircle, Loader2 } from "lucide-react";
import Link from "next/link";
import WelcomeBanner from "@/components/WelcomeBanner";
import CalendarCard from "@/components/CalendarCard";
import AnnouncementsCard from "@/components/AnnouncementsCard";
import { MyAttendanceSelfService } from "@/components/attendance/MyAttendanceSelfService";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchMyAttendance } from "@/store/slices/attendanceSlice";
import { fetchMyLeaves, fetchMyLeaveBalances } from "@/store/slices/leaveSlice";
import { fetchMyTickets } from "@/store/slices/ticketsSlice";
import { AttendanceViewType } from "@/types/attendance.types";
import { TICKET_STATUS } from "@/types/ticket.types";

// ── helpers ───────────────────────────────────────────────────────────────────

function priorityColor(p: string) {
  if (p === "urgent" || p === "high") return "border-red-400 text-red-700 bg-red-50";
  if (p === "medium") return "border-amber-400 text-amber-700 bg-amber-50";
  return "border-gray-300 text-gray-600 bg-gray-50";
}

function statusColor(s: TICKET_STATUS) {
  if (s === TICKET_STATUS.OPEN) return "border-blue-400 text-blue-700 bg-blue-50";
  if (s === TICKET_STATUS.IN_PROGRESS) return "border-violet-400 text-violet-700 bg-violet-50";
  return "border-green-400 text-green-700 bg-green-50";
}

// ── stat card ─────────────────────────────────────────────────────────────────

function StatCard({
  title,
  value,
  sub,
  icon: Icon,
  loading,
  href,
}: {
  title: string;
  value: React.ReactNode;
  sub: string;
  icon: React.ComponentType<{ className?: string }>;
  loading?: boolean;
  href?: string;
}) {
  const inner = (
    <Card className="frosted-glass hover:shadow-md transition-shadow cursor-pointer">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-3 sm:px-6 pt-3 sm:pt-6">
        <CardTitle className="text-xs sm:text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground flex-shrink-0" />
      </CardHeader>
      <CardContent className="px-3 sm:px-6 pb-3 sm:pb-6">
        <div className="text-xl sm:text-2xl font-bold">
          {loading ? <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /> : value}
        </div>
        <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>
      </CardContent>
    </Card>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}

// ── main ──────────────────────────────────────────────────────────────────────

const EmployeeDashboard = () => {
  const dispatch = useAppDispatch();

  const { mySummary, myAttendanceLoading } = useAppSelector((s) => s.attendance);
  const myLeaveBalances = useAppSelector((s) => s.leave.myLeaveBalances) ?? [];
  const myLeaves = useAppSelector((s) => s.leave.myLeaves) ?? [];
  const myLeavesLoading = useAppSelector((s) => s.leave.myLeavesLoading);
  const myTickets = useAppSelector((s) => s.tickets.myTickets) ?? [];
  const ticketsLoading = useAppSelector((s) => s.tickets.isLoading);

  useEffect(() => {
    dispatch(fetchMyAttendance({ view: AttendanceViewType.WEEKLY }));
    dispatch(fetchMyLeaves(undefined));
    dispatch(fetchMyLeaveBalances(new Date().getFullYear()));
    dispatch(fetchMyTickets({ page: 1, limit: 20 }));
  }, [dispatch]);

  // Stat derivations
  const daysPresent = mySummary?.present ?? null;

  const totalLeaveRemaining = useMemo(() =>
    myLeaveBalances.reduce((sum: number, b: any) => {
      const allocated = (Number(b.total_allocated) || 0) + (Number(b.carried_forward) || 0);
      const used = Number(b.used) || 0;
      return sum + Math.max(0, allocated - used);
    }, 0),
  [myLeaveBalances]);

  const pendingLeavesCount = useMemo(() =>
    (myLeaves as any[]).filter((l) => l.status === "pending").length,
  [myLeaves]);

  const openTicketsCount = useMemo(() =>
    myTickets.filter((t) => t.status === TICKET_STATUS.OPEN || t.status === TICKET_STATUS.IN_PROGRESS).length,
  [myTickets]);

  // Recent open/in-progress tickets for the panel
  const activeTickets = useMemo(() =>
    myTickets
      .filter((t) => t.status !== TICKET_STATUS.CLOSED)
      .slice(0, 4),
  [myTickets]);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="mb-2">
        <WelcomeBanner />
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          title="Days Present"
          value={daysPresent !== null ? daysPresent : "—"}
          sub="This week"
          icon={Clock}
          loading={myAttendanceLoading}
          href="/employee/attendance"
        />
        <StatCard
          title="Leave Remaining"
          value={myLeaveBalances.length > 0 ? totalLeaveRemaining : "—"}
          sub="Days available this year"
          icon={CalendarClock}
          loading={myAttendanceLoading && myLeaveBalances.length === 0}
          href="/employee/leave-requests"
        />
        <StatCard
          title="Pending Leaves"
          value={myLeavesLoading && myLeaves.length === 0 ? "—" : pendingLeavesCount}
          sub="Awaiting approval"
          icon={Calendar}
          loading={myLeavesLoading && myLeaves.length === 0}
          href="/employee/leave-requests"
        />
        <StatCard
          title="Open Tickets"
          value={ticketsLoading && myTickets.length === 0 ? "—" : openTicketsCount}
          sub="Active support requests"
          icon={TicketCheck}
          loading={ticketsLoading && myTickets.length === 0}
          href="/employee/tickets"
        />
      </div>

      {/* Calendar and Announcements Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CalendarCard />
        <AnnouncementsCard />
      </div>

      {/* Attendance Self-Service + My Tickets */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Attendance check-in/out */}
        <MyAttendanceSelfService embedded />

        {/* My Active Tickets */}
        <Card className="frosted-glass">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <TicketCheck className="h-4 w-4" />
                My Active Tickets
              </CardTitle>
              <CardDescription className="mt-0.5">
                Open and in-progress support requests
              </CardDescription>
            </div>
            <Link href="/employee/tickets">
              <Button variant="ghost" size="sm" className="text-xs gap-1 text-[hsl(var(--employee-primary))]">
                View all <ChevronRight className="h-3 w-3" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {ticketsLoading && activeTickets.length === 0 ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : activeTickets.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-muted-foreground gap-2">
                <TicketCheck className="h-10 w-10 opacity-30" />
                <p className="text-sm">No active tickets</p>
              </div>
            ) : (
              <div className="space-y-2">
                {activeTickets.map((ticket) => (
                  <div
                    key={ticket.id}
                    className="flex items-start justify-between gap-2 rounded-lg border p-3 hover:bg-muted/40 transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-foreground truncate">{ticket.title}</p>
                      <p className="text-xs text-muted-foreground capitalize mt-0.5">
                        {ticket.category.replace(/_/g, " ")}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1 flex-shrink-0">
                      <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${statusColor(ticket.status)}`}>
                        {ticket.status.replace(/_/g, " ")}
                      </Badge>
                      <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${priorityColor(ticket.priority)}`}>
                        {ticket.priority}
                      </Badge>
                    </div>
                  </div>
                ))}
                {myTickets.filter((t) => t.status !== TICKET_STATUS.CLOSED).length > 4 && (
                  <Link href="/employee/tickets">
                    <p className="text-xs text-center text-[hsl(var(--employee-primary))] py-1 hover:underline">
                      + {myTickets.filter((t) => t.status !== TICKET_STATUS.CLOSED).length - 4} more tickets
                    </p>
                  </Link>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default EmployeeDashboard;
