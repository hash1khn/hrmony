"use client";

import React, { useEffect } from "react";
import { Users, CalendarDays, Ticket } from "lucide-react";
import KPICard from "@/components/KPICard";
import WelcomeBanner from "@/components/WelcomeBanner";
import AttendanceOverview from "@/components/AttendanceOverview";
import LeaveManagement from "@/components/LeaveManagement";
import TicketManagement from "@/components/TicketManagement";
import RecruitmentOverview from "@/components/RecruitmentOverview";
import AnnouncementsCard from "@/components/AnnouncementsCard";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchAttendances } from "@/store/slices/attendanceSlice";
import { fetchTickets } from "@/store/slices/ticketsSlice";
import { useHrLeaves } from "@/hooks/useHrLeaves";
import { AttendanceStatus } from "@/types/attendance.types";
import { TICKET_STATUS } from "@/types/ticket.types";
import { localDateString } from "@/lib/dateUtils";

const HRManagerDashboard = () => {
  const dispatch = useAppDispatch();

  // Get today's date string using local timezone (avoids UTC-offset issue)
  const todayStr = localDateString();

  // Fetch today's attendance data
  const { attendances, listLoading: attendanceLoading } = useAppSelector((s) => s.attendance);
  useEffect(() => {
    dispatch(fetchAttendances({ from: todayStr, to: todayStr, limit: 100 }));
  }, [dispatch, todayStr]);

  // Fetch tickets
  const { tickets, isLoading: ticketsLoading } = useAppSelector((s) => s.tickets);
  useEffect(() => {
    dispatch(fetchTickets({ limit: 100 }));
  }, [dispatch]);

  // Fetch pending leave requests — use pagination.total for accurate count across all pages
  const { rows: leaveRows, pagination: leavePagination, isLoading: leavesLoading } = useHrLeaves({ status: "pending", limit: 100 });

  // Derive KPI values from real data
  const todayAbsent = attendances.filter((a) => a.status === AttendanceStatus.ABSENT).length;
  const todayLate = attendances.filter((a) => a.status === AttendanceStatus.LATE).length;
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
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-6">
          <KPICard
            title="Today Absent"
            value={attendanceLoading ? "—" : todayAbsent}
            description="Employees absent today"
            trend="Away status"
            interactiveImage="absent"
            animationDelay={0}
          />
          <KPICard
            title="Late Arrivals"
            value={attendanceLoading ? "—" : todayLate}
            description="Employees arrived late today"
            trend="Punctuality status"
            interactiveImage="late"
            animationDelay={200}
          />
          <KPICard
            title="Open Tickets"
            value={ticketsLoading ? "—" : openTickets}
            description="Pending resolution"
            trend="Active tickets"
            interactiveImage="tickets"
            animationDelay={400}
          />
          <KPICard
            title="Leave Requests"
            value={leavesLoading ? "—" : pendingLeaves}
            description="Pending approval"
            trend="Approval queue"
            interactiveImage="leave-requests"
            animationDelay={600}
          />
        </div>

        {/* Attendance Overview - Full Width */}
        <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-8 shadow-xl border border-white/20">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-accent))] rounded-xl">
              <Users className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Attendance Overview</h2>
          </div>
          <AttendanceOverview />
        </div>

        {/* Leave Management and Ticket Management - Side by Side */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {/* Leave Management - Left Side */}
          <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-8 shadow-xl border border-white/20">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-accent))] rounded-xl">
                <CalendarDays className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Leave Management</h2>
            </div>
            <LeaveManagement />
          </div>

          {/* Ticket Management - Right Side */}
          <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-8 shadow-xl border border-white/20">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-secondary))] rounded-xl">
                <Ticket className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Ticket Management</h2>
            </div>
            <TicketManagement />
          </div>
        </div>

        {/* Recruitment Overview and Announcements - Side by Side */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 items-stretch">
          <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-8 shadow-xl border border-white/20 h-full">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-accent))] rounded-xl">
                <Users className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Recruitment Overview</h2>
            </div>
            <RecruitmentOverview />
          </div>

          <AnnouncementsCard />
        </div>
    </div>
  );
};

export default HRManagerDashboard;
