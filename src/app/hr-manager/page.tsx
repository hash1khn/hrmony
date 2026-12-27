"use client";

import React, { useEffect, useMemo } from "react";
import { Users, CalendarDays, Ticket } from "lucide-react";
import { StatTile } from "@/components/StatTile";
import WelcomeBanner from "@/components/WelcomeBanner";
import AttendanceOverview from "@/components/AttendanceOverview";
import LeaveManagement from "@/components/LeaveManagement";
import TicketManagement from "@/components/TicketManagement";
import RecruitmentOverview from "@/components/RecruitmentOverview";
import AnnouncementsCard from "@/components/AnnouncementsCard";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchTickets } from "@/store/slices/ticketsSlice";
import { useHrLeaves } from "@/hooks/useHrLeaves";
import { AttendanceStatus } from "@/types/attendance.types";
import { TICKET_STATUS } from "@/types/ticket.types";
import { localDateString, toLocalDateKey } from "@/lib/dateUtils";

const HRManagerDashboard = () => {
  const dispatch = useAppDispatch();

  // Get today's date string using local timezone (avoids UTC-offset issue)
  const todayStr = localDateString();

  const { attendances, listLoading: attendanceLoading } = useAppSelector((s) => s.attendance);

  const todayAttendancesKpi = useMemo(
    () => attendances.filter((a) => toLocalDateKey(a.date) === todayStr),
    [attendances, todayStr]
  );

  // Fetch tickets
  const { tickets, isLoading: ticketsLoading } = useAppSelector((s) => s.tickets);
  useEffect(() => {
    dispatch(fetchTickets({ limit: 100 }));
  }, [dispatch]);

  // Fetch pending leave requests — use pagination.total for accurate count across all pages
  const { rows: leaveRows, pagination: leavePagination, isLoading: leavesLoading } = useHrLeaves({ status: "pending", limit: 100 });

  // Derive KPI values from real data
  const todayAbsent = todayAttendancesKpi.filter((a) => a.status === AttendanceStatus.ABSENT).length;
  const todayLate = todayAttendancesKpi.filter((a) => a.status === AttendanceStatus.LATE).length;
  const openTickets = tickets.filter((t) => t.status === TICKET_STATUS.OPEN || t.status === TICKET_STATUS.IN_PROGRESS).length;
  // Use pagination.total for the accurate server-side count; fall back to rows.length while loading
  const pendingLeaves = leavePagination?.total ?? leaveRows.length;

  return (
    <div className="space-y-8">
        {/* Welcome Banner */}
        <div className="mb-8">
          <WelcomeBanner />
        </div>

        {/* KPI Cards */}
        <div className="stagger-in grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-6">
          <StatTile
            label="Today Absent"
            value={attendanceLoading ? "—" : todayAbsent}
            hint="Employees absent today"
  href="/hr-manager/attendance"
          />
          <StatTile
            label="Late Arrivals"
            value={attendanceLoading ? "—" : todayLate}
            hint="Employees arrived late today"
  href="/hr-manager/attendance"
          />
          <StatTile
            label="Open Tickets"
            value={ticketsLoading ? "—" : openTickets}
            hint="Pending resolution"
  href="/hr-manager/tickets"
          />
          <StatTile
            label="Leave Requests"
            value={leavesLoading ? "—" : pendingLeaves}
            hint="Pending approval"
  href="/hr-manager/leave-requests"
          />
        </div>

        {/* Attendance Overview - inner cards only (no outer wrapper) */}
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary rounded-xl">
              <Users className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-lg font-semibold text-foreground">Attendance Overview</h2>
          </div>
          <AttendanceOverview
            bottomLeftSlot={
              <div className="flex flex-col gap-6 min-w-0">
                <div className="bg-card rounded-xl p-8 shadow-sm border">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-primary rounded-xl">
                      <CalendarDays className="w-5 h-5 text-white" />
                    </div>
                    <h2 className="text-lg font-semibold text-foreground">Leave Management</h2>
                  </div>
                  <LeaveManagement />
                </div>
                <div className="bg-card rounded-xl p-8 shadow-sm border">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-primary rounded-xl">
                      <Ticket className="w-5 h-5 text-white" />
                    </div>
                    <h2 className="text-lg font-semibold text-foreground">Ticket Management</h2>
                  </div>
                  <TicketManagement />
                </div>
              </div>
            }
          />
        </div>

        {/* Recruitment Overview and Announcements - Side by Side */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 items-stretch">
          <div className="bg-card rounded-xl p-8 shadow-sm border h-full">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-primary rounded-xl">
                <Users className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-lg font-semibold text-foreground">Recruitment Overview</h2>
            </div>
            <RecruitmentOverview />
          </div>

          <AnnouncementsCard />
        </div>
    </div>
  );
};

export default HRManagerDashboard;
