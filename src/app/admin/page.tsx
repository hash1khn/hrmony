"use client";

import React from "react";
import WelcomeBanner from "@/components/WelcomeBanner";
import KPIGrid from "@/components/KPIGrid";
import QuickActionBar from "@/components/QuickActionBar";
import DailyAttendanceBarChart from "@/components/DailyAttendanceBarChart";
import CalendarCard from "@/components/CalendarCard";
import AnnouncementsCard from "@/components/AnnouncementsCard";
import { useFeature } from "@/lib/features";

export default function AdminDashboard() {
  const attendanceOn = useFeature("attendance");
  const announcementsOn = useFeature("announcements");

  return (
    <div className="space-y-6 sm:space-y-8 min-h-screen min-w-0">
      {/* Welcome Banner */}
      <div className="mb-6 sm:mb-8">
        <WelcomeBanner />
      </div>

      {/* KPI Cards - Responsive Grid */}
      <div className="w-full">
        <KPIGrid />
      </div>

      {/* Chart and Quick Action Row */}
      <div className={`grid grid-cols-1 lg:grid-cols-4 gap-6 sm:gap-8 items-start${attendanceOn ? "" : " hidden lg:grid"}`}>
        {/* Daily Attendance Chart */}
        {attendanceOn && (
          <div className="lg:col-span-3 w-full">
            <DailyAttendanceBarChart />
          </div>
        )}

        {/* Quick Action Bar - Desktop Layout */}
        <div className={`hidden lg:block w-full h-full lg:sticky lg:top-24${attendanceOn ? "" : " lg:col-span-4"}`}>
          <QuickActionBar />
        </div>
      </div>

      {/* Quick Action Bar - Mobile/Tablet */}
      <div className="block lg:hidden w-full">
        <QuickActionBar />
      </div>

      {/* Calendar + Announcements Row */}
      <div className={`grid grid-cols-1 ${announcementsOn ? "lg:grid-cols-2 " : ""}gap-6 sm:gap-8 items-stretch`}>
        {/* Announcements */}
        {announcementsOn && (
          <div className="w-full h-full">
            <AnnouncementsCard />
          </div>
        )}

        {/* Calendar */}
        <div className="w-full h-full">
          <CalendarCard />
        </div>
      </div>
    </div>
  );
}
