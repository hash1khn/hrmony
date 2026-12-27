"use client";

import React, { useMemo } from "react";
import { Users, CalendarDays, Ticket } from "lucide-react";
import { StatTile } from "@/components/StatTile";
import WelcomeBanner from "@/components/WelcomeBanner";
import AttendanceOverview from "@/components/AttendanceOverview";
import LeaveManagement from "@/components/LeaveManagement";
import TicketManagement from "@/components/TicketManagement";
import RecruitmentOverview from "@/components/RecruitmentOverview";
import AnnouncementsCard from "@/components/AnnouncementsCard";
import { useAppSelector } from "@/store/hooks";
import { useHrLeaves } from "@/hooks/useHrLeaves";
import { AttendanceStatus } from "@/types/attendance.types";
import { useTicketCounts } from "@/hooks/useTicketCounts";
import { localDateString, toLocalDateKey } from "@/lib/dateUtils";

const HRManagerDashboard = () => {
  // Get today's date string using local timezone (avoids UTC-offset issue)
  const todayStr = localDateString();

  const { attendances, listLoading: attendanceLoading } = useAppSelector((s) => s.attendance);

  const todayAttendancesKpi = useMemo(
    () => attendances.filter((a) => toLocalDateKey(a.date) === todayStr),
    [attendances, todayStr]
  );

  const ticketCounts = useTicketCounts("org");

  // Only the server's total is needed, so one row is enough.
  const { pagination: leavePagination } = useHrLeaves({ status: "pending", limit: 1 });

  // Derive KPI values from real data
  const todayAbsent = todayAttendancesKpi.filter((a) => a.status === AttendanceStatus.ABSENT).length;
  const todayLate = todayAttendancesKpi.filter((a) => a.status === AttendanceStatus.LATE).length;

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
            value={ticketCounts ? ticketCounts.open + ticketCounts.inProgress : "—"}
            hint="Pending resolution"
            href="/hr-manager/tickets"
          />
          <StatTile
            label="Leave Requests"
            value={leavePagination?.total ?? "—"}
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
                  <TicketManagement counts={ticketCounts} />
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
