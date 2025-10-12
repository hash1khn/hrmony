import React from "react";
import WelcomeBanner from "@/components/WelcomeBanner";
import KPIGrid from "@/components/KPIGrid";
import QuickActionBar from "@/components/QuickActionBar";
import DailyAttendanceBarChart from "@/components/DailyAttendanceBarChart";
import CalendarCard from "@/components/CalendarCard";
import AnnouncementsCard from "@/components/AnnouncementsCard";

export default function AdminDashboard() {
  return (
    <div className="bg-gradient-admin space-y-6 sm:space-y-8 px-4 sm:px-6 lg:px-8 min-h-screen min-w-0">
      {/* Welcome Banner */}
      <div className="mb-6 sm:mb-8 admin-section p-6">
        <WelcomeBanner />
      </div>

      {/* KPI Cards - Responsive Grid */}
      <div className="w-full admin-section p-6">
        <KPIGrid />
      </div>

      {/* Chart and Quick Action Row - Zoom Stable Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 sm:gap-8 items-start lg:items-stretch">
        {/* Daily Attendance Chart */}
        <div className="lg:col-span-3 w-full admin-section p-6">
          <DailyAttendanceBarChart />
        </div>

        {/* Quick Action Bar - Desktop Layout */}
        <div className="hidden lg:block w-full admin-section p-6">
          <QuickActionBar />
        </div>
      </div>

      {/* Mobile/Tablet Quick Action Bar */}
      <div className="block lg:hidden w-full admin-section p-6">
        <QuickActionBar />
      </div>

      {/* Calendar and Announcements Row - Aligned Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 items-stretch">
        {/* Announcements - Desktop Layout */}
        <div className="lg:col-span-2 w-full admin-section p-6">
          <AnnouncementsCard />
        </div>

        {/* Calendar - Desktop Layout */}
        <div className="w-full admin-section p-6">
          <CalendarCard />
        </div>
      </div>
    </div>
  );
}

