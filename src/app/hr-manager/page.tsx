"use client";

import React, { useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Users, Clock, UserX, Ticket, CalendarDays } from "lucide-react";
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
  const { attendances, isLoading: attendanceLoading } = useAppSelector((s) => s.attendance);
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

        {/* KPI Cards - Modern Grid Layout */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-6">
          <Card className="group relative overflow-hidden bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-2xl transition-all duration-500 rounded-3xl p-3 sm:p-6 hover:scale-[1.02]">
            <div className="absolute inset-0 bg-gradient-to-br from-[hsl(var(--theme-primary))]/10 via-transparent to-[hsl(var(--theme-accent))]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-2 sm:mb-4">
                <div className="p-2 sm:p-3 bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-accent))] rounded-xl sm:rounded-2xl shadow-lg">
                  <UserX className="w-4 h-4 sm:w-6 sm:h-6 text-white" />
                </div>
                <div className="text-right">
                  <div className="text-2xl sm:text-3xl font-bold text-gray-900">
                    {attendanceLoading ? "—" : todayAbsent}
                  </div>
                  <div className="text-xs sm:text-sm text-[hsl(var(--theme-primary))] font-medium">Today</div>
                </div>
              </div>
              <h3 className="text-sm sm:text-lg font-semibold text-gray-800 mb-1">Today Absent</h3>
              <p className="text-xs sm:text-sm text-gray-600">Employees absent today</p>
            </div>
          </Card>

          <Card className="group relative overflow-hidden bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-2xl transition-all duration-500 rounded-3xl p-3 sm:p-6 hover:scale-[1.02]">
            <div className="absolute inset-0 bg-gradient-to-br from-[hsl(var(--theme-primary))]/10 via-transparent to-[hsl(var(--theme-accent))]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-2 sm:mb-4">
                <div className="p-2 sm:p-3 bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-secondary))] rounded-xl sm:rounded-2xl shadow-lg">
                  <Clock className="w-4 h-4 sm:w-6 sm:h-6 text-white" />
                </div>
                <div className="text-right">
                  <div className="text-2xl sm:text-3xl font-bold text-gray-900">
                    {attendanceLoading ? "—" : todayLate}
                  </div>
                  <div className="text-xs sm:text-sm text-[hsl(var(--theme-primary))] font-medium">Today</div>
                </div>
              </div>
              <h3 className="text-sm sm:text-lg font-semibold text-gray-800 mb-1">Late Arrivals</h3>
              <p className="text-xs sm:text-sm text-gray-600">Employees arrived late today</p>
            </div>
          </Card>

          <Card className="group relative overflow-hidden bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-2xl transition-all duration-500 rounded-3xl p-3 sm:p-6 hover:scale-[1.02]">
            <div className="absolute inset-0 bg-gradient-to-br from-[hsl(var(--theme-primary))]/10 via-transparent to-[hsl(var(--theme-accent))]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-2 sm:mb-4">
                <div className="p-2 sm:p-3 bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-accent))] rounded-xl sm:rounded-2xl shadow-lg">
                  <Ticket className="w-4 h-4 sm:w-6 sm:h-6 text-white" />
                </div>
                <div className="text-right">
                  <div className="text-2xl sm:text-3xl font-bold text-gray-900">
                    {ticketsLoading ? "—" : openTickets}
                  </div>
                  <div className="text-xs sm:text-sm text-[hsl(var(--theme-primary))] font-medium">Pending resolution</div>
                </div>
              </div>
              <h3 className="text-sm sm:text-lg font-semibold text-gray-800 mb-1">Open Tickets</h3>
              <p className="text-xs sm:text-sm text-gray-600">Pending resolution</p>
            </div>
          </Card>

          <Card className="group relative overflow-hidden bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-2xl transition-all duration-500 rounded-3xl p-3 sm:p-6 hover:scale-[1.02]">
            <div className="absolute inset-0 bg-gradient-to-br from-[hsl(var(--theme-primary))]/10 via-transparent to-[hsl(var(--theme-accent))]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-2 sm:mb-4">
                <div className="p-2 sm:p-3 bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-secondary))] rounded-xl sm:rounded-2xl shadow-lg">
                  <CalendarDays className="w-4 h-4 sm:w-6 sm:h-6 text-white" />
                </div>
                <div className="text-right">
                  <div className="text-2xl sm:text-3xl font-bold text-gray-900">
                    {leavesLoading ? "—" : pendingLeaves}
                  </div>
                  <div className="text-xs sm:text-sm text-[hsl(var(--theme-primary))] font-medium">Pending approval</div>
                </div>
              </div>
              <h3 className="text-sm sm:text-lg font-semibold text-gray-800 mb-1">Leave Requests</h3>
              <p className="text-xs sm:text-sm text-gray-600">Pending approval</p>
            </div>
          </Card>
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

        {/* Recruitment Overview - Full Width */}
        <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-8 shadow-xl border border-white/20">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-accent))] rounded-xl">
              <Users className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Recruitment Overview</h2>
          </div>
          <RecruitmentOverview />
        </div>

        {/* Announcements */}
        <AnnouncementsCard />
    </div>
  );
};

export default HRManagerDashboard;
