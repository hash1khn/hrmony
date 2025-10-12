import React from "react";
import WelcomeBanner from "@/components/WelcomeBanner";
import KPIGrid from "@/components/KPIGrid";
import QuickActionBar from "@/components/QuickActionBar";
import DailyAttendanceBarChart from "@/components/DailyAttendanceBarChart";
import CalendarCard from "@/components/CalendarCard";
import AnnouncementsCard from "@/components/AnnouncementsCard";

export default function AdminDashboard() {
  return (
    <div className="bg-gradient-admin space-y-8 px-4 lg:px-8 min-h-screen">
      {/* Welcome Banner */}
      <div className="mb-8">
        <WelcomeBanner />
      </div>

      {/* Main Content Row */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Side - KPI Cards and Chart */}
        <div className="lg:col-span-3 space-y-8">
          {/* KPI Grid */}
          <KPIGrid />
          
          {/* Daily Attendance Chart */}
          <DailyAttendanceBarChart />
        </div>

        {/* Quick Action Bar - Right Side */}
        <div className="hidden lg:block">
          <QuickActionBar />
        </div>
      </div>

      {/* Calendar and Announcements Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Announcements - Left Side */}
        <div className="lg:col-span-2">
          <AnnouncementsCard />
        </div>

        {/* Calendar - Right Side */}
        <div>
          <CalendarCard />
        </div>
      </div>
    </div>
  );
}

