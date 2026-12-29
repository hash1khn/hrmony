"use client";

import React, { useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import {
  ChevronRight,
  Loader2,
  TicketCheck,
} from "lucide-react";
import Link from "next/link";
import WelcomeBanner from "@/components/WelcomeBanner";
import { StatTile } from "@/components/StatTile";
import CalendarCard from "@/components/CalendarCard";
import AnnouncementsCard from "@/components/AnnouncementsCard";
import { useFeature } from "@/lib/features";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchMyAttendance } from "@/store/slices/attendanceSlice";
import { fetchMyLeaves, fetchMyLeaveBalances } from "@/store/slices/leaveSlice";
import { fetchMyTickets } from "@/store/slices/ticketsSlice";
import { AttendanceViewType } from "@/types/attendance.types";
import { CATEGORY_LABELS, TICKET_STATUS } from "@/types/ticket.types";
import { leaveTotals, mergeLeaveTypesWithBalanceRecords } from "@/lib/leaveBalanceApi";
import { PriorityBadge, StatusBadge } from "@/components/StatusBadge";
import { XL_COLS } from "@/lib/grid";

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

  const daysPresent = mySummary?.days_present ?? null;

  const totalLeaveRemaining = useMemo(
    () => leaveTotals(mergeLeaveTypesWithBalanceRecords([], myLeaveBalances, new Date().getFullYear())).totalRemaining,
    [myLeaveBalances],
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
      {(attendanceOn || leaveOn || ticketsOn) && <div className={`stagger-in grid grid-cols-2 ${XL_COLS[Number(attendanceOn) + (leaveOn ? 2 : 0) + Number(ticketsOn)]} gap-3 sm:gap-6`}>
        {attendanceOn && (
          <StatTile
            label="Days Present"
            value={myAttendanceLoading ? "—" : (daysPresent !== null ? daysPresent : 0)}
            hint="This week"
            href="/employee/attendance"
          />
        )}
        {leaveOn && (
          <>
            <StatTile
              label="Leave Remaining"
              value={myLeaveBalances.length === 0 && myLeaveBalancesLoading ? "—" : totalLeaveRemaining}
              hint="Days available this year"
              href="/employee/leave-requests"
            />
            <StatTile
              label="Pending Leaves"
              value={myLeavesLoading && myLeaves.length === 0 ? "—" : pendingLeavesCount}
              hint="Awaiting approval"
              href="/employee/leave-requests"
            />
          </>
        )}
        {ticketsOn && (
          <StatTile
            label="Open Tickets"
            value={ticketsLoading && myTickets.length === 0 ? "—" : openTicketsCount}
            hint="Active support requests"
            href="/employee/tickets"
          />
        )}
      </div>}

      {/* Calendar and Announcements */}
      <div className={`grid grid-cols-1 ${announcementsOn ? "xl:grid-cols-2 " : ""}gap-8 items-stretch`}>
        <CalendarCard />
        {announcementsOn && <AnnouncementsCard />}
      </div>

      {ticketsOn && <div className="grid grid-cols-1 gap-8">
        {/* My Active Tickets */}
        <div className="bg-card rounded-xl p-8 shadow-sm border">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary rounded-xl">
                <TicketCheck className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-foreground">My Active Tickets</h2>
                <p className="text-sm text-muted-foreground mt-0.5">Open and in-progress requests</p>
              </div>
            </div>
            <Button asChild variant="ghost" size="sm" className="gap-1">
              <Link href="/employee/tickets">
                View all <ChevronRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </Button>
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
                  className="flex items-start justify-between gap-3 rounded-2xl border bg-muted/40 p-4 hover:bg-muted transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-foreground truncate">{ticket.title}</p>
                    <p className="text-xs text-muted-foreground capitalize mt-1">
                      {CATEGORY_LABELS[ticket.category] ?? ticket.category.replace(/_/g, " ")}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1 flex-shrink-0">
                    <StatusBadge status={ticket.status} />
                    <PriorityBadge priority={ticket.priority} />
                  </div>
                </div>
              ))}
              {myTickets.filter((t) => t.status !== TICKET_STATUS.CLOSED).length > 4 && (
                <Link href="/employee/tickets">
                  <p className="text-xs text-center text-primary py-2 hover:underline font-medium">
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
