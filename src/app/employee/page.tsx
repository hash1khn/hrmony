"use client";

import React, { useEffect, useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ChevronRight,
  Loader2,
  TicketCheck,
} from "lucide-react";
import Link from "next/link";
import WelcomeBanner from "@/components/WelcomeBanner";
import KPICard from "@/components/KPICard";
import CalendarCard from "@/components/CalendarCard";
import AnnouncementsCard from "@/components/AnnouncementsCard";
import { useFeature } from "@/lib/features";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchMyAttendance } from "@/store/slices/attendanceSlice";
import { fetchMyLeaves, fetchMyLeaveBalances } from "@/store/slices/leaveSlice";
import { fetchMyTickets } from "@/store/slices/ticketsSlice";
import { AttendanceViewType } from "@/types/attendance.types";
import { TICKET_STATUS } from "@/types/ticket.types";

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

const XL_COLS: Record<number, string> = { 1: "xl:grid-cols-1", 2: "xl:grid-cols-2", 3: "xl:grid-cols-3", 4: "xl:grid-cols-4" };

const EmployeeDashboard = () => {
  const dispatch = useAppDispatch();

  const { mySummary, myAttendanceLoading } = useAppSelector((s) => s.attendance);
  const myLeaveBalances = useAppSelector((s) => s.leave.myLeaveBalances) ?? [];
  const myLeaves = useAppSelector((s) => s.leave.myLeaves) ?? [];
  const myLeavesLoading = useAppSelector((s) => s.leave.myLeavesLoading);
  const myLeaveBalancesLoading = useAppSelector((s) => s.leave.myLeaveBalancesLoading);
  const myTickets = useAppSelector((s) => s.tickets.myTickets) ?? [];
  const ticketsLoading = useAppSelector((s) => s.tickets.isLoading);

  const attendanceOn = useFeature("attendance");
  const leaveOn = useFeature("leave");
  const ticketsOn = useFeature("tickets");
  const announcementsOn = useFeature("announcements");

  useEffect(() => {
    if (attendanceOn) dispatch(fetchMyAttendance({ view: AttendanceViewType.WEEKLY }));
  }, [dispatch, attendanceOn]);

  useEffect(() => {
    if (!leaveOn) return;
    dispatch(fetchMyLeaves(undefined));
    dispatch(fetchMyLeaveBalances(new Date().getFullYear()));
  }, [dispatch, leaveOn]);

  useEffect(() => {
    if (ticketsOn) dispatch(fetchMyTickets({ page: 1, limit: 20 }));
  }, [dispatch, ticketsOn]);

  const daysPresent = mySummary?.present ?? null;

  const totalLeaveRemaining = useMemo(
    () =>
      myLeaveBalances.reduce((sum: number, b: any) => {
        const allocated = (Number(b.total_allocated) || 0) + (Number(b.carried_forward) || 0);
        const used = Number(b.used) || 0;
        return sum + Math.max(0, allocated - used);
      }, 0),
    [myLeaveBalances]
  );

  const pendingLeavesCount = useMemo(
    () => (myLeaves as any[]).filter((l) => l.status === "pending").length,
    [myLeaves]
  );

  const openTicketsCount = useMemo(
    () => myTickets.filter((t) => t.status === TICKET_STATUS.OPEN || t.status === TICKET_STATUS.IN_PROGRESS).length,
    [myTickets]
  );

  const activeTickets = useMemo(
    () => myTickets.filter((t) => t.status !== TICKET_STATUS.CLOSED).slice(0, 4),
    [myTickets]
  );

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="mb-8">
        <WelcomeBanner />
      </div>

      {/* KPI Cards */}
      <div className={`grid grid-cols-2 ${XL_COLS[Number(attendanceOn) + (leaveOn ? 2 : 0) + Number(ticketsOn)]} gap-3 sm:gap-6`}>
        {attendanceOn && (
          <KPICard
            title="Days Present"
            value={myAttendanceLoading ? "—" : (daysPresent !== null ? daysPresent : 0)}
            description="This week"
            trend="Weekly attendance"
            interactiveImage="present"
            animationDelay={0}
          />
        )}
        {leaveOn && (
          <>
            <KPICard
              title="Leave Remaining"
              value={myLeaveBalances.length === 0 && myLeaveBalancesLoading ? "—" : totalLeaveRemaining}
              description="Days available this year"
              trend="Balance"
              interactiveImage="leave-requests"
              animationDelay={200}
            />
            <KPICard
              title="Pending Leaves"
              value={myLeavesLoading && myLeaves.length === 0 ? "—" : pendingLeavesCount}
              description="Awaiting approval"
              trend="Approval queue"
              interactiveImage="calendar"
              animationDelay={400}
            />
          </>
        )}
        {ticketsOn && (
          <KPICard
            title="Open Tickets"
            value={ticketsLoading && myTickets.length === 0 ? "—" : openTicketsCount}
            description="Active support requests"
            trend="Support queue"
            interactiveImage="tickets"
            animationDelay={600}
          />
        )}
      </div>

      {/* Calendar and Announcements */}
      <div className={`grid grid-cols-1 ${announcementsOn ? "xl:grid-cols-2 " : ""}gap-8 items-stretch`}>
        <CalendarCard />
        {announcementsOn && <AnnouncementsCard />}
      </div>

      {/* Attendance check-in / Today's Summary live on /employee/attendance — was duplicated here */}
      {ticketsOn && <div className="grid grid-cols-1 gap-8">
        {/*
        <div className="bg-white/60 backdrop-blur-sm rounded-3xl shadow-xl border border-white/20 overflow-hidden">
          <MyAttendanceSelfService embedded />
        </div>
        */}

        {/* My Active Tickets */}
        <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-8 shadow-xl border border-white/20">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-[hsl(var(--theme-accent))] to-[hsl(var(--theme-primary))] rounded-xl">
                <TicketCheck className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">My Active Tickets</h2>
                <p className="text-sm text-muted-foreground mt-0.5">Open and in-progress requests</p>
              </div>
            </div>
            <Link href="/employee/tickets">
              <Button variant="ghost" size="sm" className="gap-1 text-[hsl(var(--theme-primary))]">
                View all <ChevronRight className="h-3 w-3" />
              </Button>
            </Link>
          </div>

          {ticketsLoading && activeTickets.length === 0 ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : activeTickets.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground gap-3">
              <TicketCheck className="h-12 w-12 opacity-20" />
              <p className="text-sm font-medium">No active tickets</p>
            </div>
          ) : (
            <div className="space-y-3">
              {activeTickets.map((ticket) => (
                <div
                  key={ticket.id}
                  className="flex items-start justify-between gap-3 rounded-2xl border border-white/40 bg-white/40 p-4 hover:bg-white/60 transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-foreground truncate">{ticket.title}</p>
                    <p className="text-xs text-muted-foreground capitalize mt-1">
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
                  <p className="text-xs text-center text-[hsl(var(--theme-primary))] py-2 hover:underline font-medium">
                    + {myTickets.filter((t) => t.status !== TICKET_STATUS.CLOSED).length - 4} more tickets
                  </p>
                </Link>
              )}
            </div>
          )}
        </div>
      </div>}
    </div>
  );
};

export default EmployeeDashboard;
