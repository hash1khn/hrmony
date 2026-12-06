"use client";

import React, { useEffect, useMemo } from "react";
import { Users, CalendarDays, Ticket } from "lucide-react";
import KPICard from "@/components/KPICard";
import WelcomeBanner from "@/components/WelcomeBanner";
import AttendanceOverview from "@/components/AttendanceOverview";
import LeaveManagement from "@/components/LeaveManagement";
import TicketManagement from "@/components/TicketManagement";
import RecruitmentOverview from "@/components/RecruitmentOverview";
import AnnouncementsCard from "@/components/AnnouncementsCard";
import SlotCalendarRow from "@/components/SlotCalendarRow";
import { useFeature } from "@/lib/features";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchTickets } from "@/store/slices/ticketsSlice";
import { useHrLeaves } from "@/hooks/useHrLeaves";
import { AttendanceStatus } from "@/types/attendance.types";
import { TICKET_STATUS } from "@/types/ticket.types";
import { localDateString, toLocalDateKey } from "@/lib/dateUtils";

const XL_COLS: Record<number, string> = { 1: "xl:grid-cols-1", 2: "xl:grid-cols-2", 3: "xl:grid-cols-3", 4: "xl:grid-cols-4" };

const HRManagerDashboard = () => {
  const dispatch = useAppDispatch();

  // Get today's date string using local timezone (avoids UTC-offset issue)
  const todayStr = localDateString();

  const { attendances, listLoading: attendanceLoading } = useAppSelector((s) => s.attendance);

  const todayAttendancesKpi = useMemo(
    () => attendances.filter((a) => toLocalDateKey(a.date) === todayStr),
    [attendances, todayStr]
  );

  const attendanceOn = useFeature("attendance");
  const leaveOn = useFeature("leave");
  const ticketsOn = useFeature("tickets");
  const recruitmentOn = useFeature("recruitment");
  const announcementsOn = useFeature("announcements");

  // Fetch tickets
  const { tickets, isLoading: ticketsLoading } = useAppSelector((s) => s.tickets);
  useEffect(() => {
    if (ticketsOn) dispatch(fetchTickets({ limit: 100 }));
  }, [dispatch, ticketsOn]);

  // Fetch pending leave requests — use pagination.total for accurate count across all pages
  const { rows: leaveRows, pagination: leavePagination, isLoading: leavesLoading } = useHrLeaves({ status: "pending", limit: 100 }, leaveOn);

  // Derive KPI values from real data
  const todayAbsent = todayAttendancesKpi.filter((a) => a.status === AttendanceStatus.ABSENT).length;
  const todayLate = todayAttendancesKpi.filter((a) => a.status === AttendanceStatus.LATE).length;
  const openTickets = tickets.filter((t) => t.status === TICKET_STATUS.OPEN || t.status === TICKET_STATUS.IN_PROGRESS).length;
  // Use pagination.total for the accurate server-side count; fall back to rows.length while loading
  const pendingLeaves = leavePagination?.total ?? leaveRows.length;

  const leaveAndTickets = (
    <div className="flex flex-col gap-6 min-w-0">
      {leaveOn && (
        <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-8 shadow-xl border border-white/20">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-accent))] rounded-xl">
              <CalendarDays className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Leave Management</h2>
          </div>
          <LeaveManagement />
        </div>
      )}
      {ticketsOn && (
        <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-8 shadow-xl border border-white/20">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-secondary))] rounded-xl">
              <Ticket className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Ticket Management</h2>
          </div>
          <TicketManagement />
        </div>
      )}
    </div>
  );

  const leaveAndTicketsSlot = leaveOn || ticketsOn ? leaveAndTickets : undefined;

  return (
    <div className="space-y-8">
        {/* Welcome Banner */}
        <div className="mb-8">
          <WelcomeBanner />
        </div>

        {/* KPI Cards */}
        {(attendanceOn || ticketsOn || leaveOn) && <div className={`grid grid-cols-2 ${XL_COLS[(attendanceOn ? 2 : 0) + Number(ticketsOn) + Number(leaveOn)]} gap-3 sm:gap-6`}>
          {attendanceOn && (
            <>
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
            </>
          )}
          {ticketsOn && (
            <KPICard
              title="Open Tickets"
              value={ticketsLoading ? "—" : openTickets}
              description="Pending resolution"
              trend="Active tickets"
              interactiveImage="tickets"
              animationDelay={400}
            />
          )}
          {leaveOn && (
            <KPICard
              title="Leave Requests"
              value={leavesLoading ? "—" : pendingLeaves}
              description="Pending approval"
              trend="Approval queue"
              interactiveImage="leave-requests"
              animationDelay={600}
            />
          )}
        </div>}

        {/* Attendance Overview - inner cards only (no outer wrapper) */}
        {attendanceOn ? (
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-accent))] rounded-xl">
                <Users className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Attendance Overview</h2>
            </div>
            <AttendanceOverview bottomLeftSlot={leaveAndTicketsSlot} />
          </div>
        ) : (
          <SlotCalendarRow slot={leaveAndTicketsSlot} />
        )}

        {/* Recruitment Overview and Announcements - Side by Side */}
        {(recruitmentOn || announcementsOn) && <div className={`grid grid-cols-1 ${recruitmentOn && announcementsOn ? "xl:grid-cols-2 " : ""}gap-8 items-stretch`}>
          {recruitmentOn && (
            <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-8 shadow-xl border border-white/20 h-full">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-gradient-to-br from-[hsl(var(--theme-primary))] to-[hsl(var(--theme-accent))] rounded-xl">
                  <Users className="w-5 h-5 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Recruitment Overview</h2>
              </div>
              <RecruitmentOverview />
            </div>
          )}

          {announcementsOn && <AnnouncementsCard />}
        </div>}
    </div>
  );
};

export default HRManagerDashboard;
