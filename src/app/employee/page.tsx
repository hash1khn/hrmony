"use client";

import React, { useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Clock, Calendar, FileText, Award, User, CheckCircle } from "lucide-react";
import WelcomeBanner from "@/components/WelcomeBanner";
import CalendarCard from "@/components/CalendarCard";
import UpcomingEventsCard from "@/components/UpcomingEventsCard";
import AnnouncementsCard from "@/components/AnnouncementsCard";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchMyAttendance } from "@/store/slices/attendanceSlice";
import { AttendanceViewType } from "@/types/attendance.types";

const EmployeeDashboard = () => {
  const dispatch = useAppDispatch();
  const { mySummary, isLoading: attendanceLoading } = useAppSelector((s) => s.attendance);

  useEffect(() => {
    // Fetch weekly attendance summary to populate the "Days Present" stat
    dispatch(fetchMyAttendance({ view: AttendanceViewType.WEEKLY }));
  }, [dispatch]);

  // Days present this week — derived from real attendance data
  const daysPresent = mySummary?.present ?? null;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="mb-6 sm:mb-8">
        <WelcomeBanner />
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card className="frosted-glass">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-3 sm:px-6 pt-3 sm:pt-6">
            <CardTitle className="text-xs sm:text-sm font-medium">Days Present</CardTitle>
            <Clock className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground flex-shrink-0" />
          </CardHeader>
          <CardContent className="px-3 sm:px-6 pb-3 sm:pb-6">
            <div className="text-xl sm:text-2xl font-light">
              {attendanceLoading ? "—" : daysPresent !== null ? daysPresent : "—"}
            </div>
            <p className="text-xs text-muted-foreground">This week</p>
          </CardContent>
        </Card>

        <Card className="frosted-glass">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-3 sm:px-6 pt-3 sm:pt-6">
            <CardTitle className="text-xs sm:text-sm font-medium">Tasks Completed</CardTitle>
            <CheckCircle className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground flex-shrink-0" />
          </CardHeader>
          <CardContent className="px-3 sm:px-6 pb-3 sm:pb-6">
            {/* No task-tracking backend yet */}
            <div className="text-xl sm:text-2xl font-light">—</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>

        <Card className="frosted-glass">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-3 sm:px-6 pt-3 sm:pt-6">
            <CardTitle className="text-xs sm:text-sm font-medium">Upcoming Events</CardTitle>
            <Calendar className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground flex-shrink-0" />
          </CardHeader>
          <CardContent className="px-3 sm:px-6 pb-3 sm:pb-6">
            {/* No calendar/events backend yet */}
            <div className="text-xl sm:text-2xl font-light">—</div>
            <p className="text-xs text-muted-foreground">This week</p>
          </CardContent>
        </Card>

        <Card className="frosted-glass">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-3 sm:px-6 pt-3 sm:pt-6">
            <CardTitle className="text-xs sm:text-sm font-medium">Achievements</CardTitle>
            <Award className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground flex-shrink-0" />
          </CardHeader>
          <CardContent className="px-3 sm:px-6 pb-3 sm:pb-6">
            {/* No achievements backend yet */}
            <div className="text-xl sm:text-2xl font-light">—</div>
            <p className="text-xs text-muted-foreground">This quarter</p>
          </CardContent>
        </Card>
      </div>

      {/* Calendar and Upcoming Events Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CalendarCard />
        <UpcomingEventsCard />
      </div>

      {/* Announcements (read-only for employees: published + non-expired only) */}
      <AnnouncementsCard />

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="frosted-glass">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              My Tasks
            </CardTitle>
            <CardDescription>
              Track your current assignments and deadlines
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="text-center py-8 text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Your tasks will be displayed here</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="frosted-glass">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              My Profile
            </CardTitle>
            <CardDescription>
              Manage your personal information and preferences
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="text-center py-8 text-muted-foreground">
                <User className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Profile management will be available here</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default EmployeeDashboard;
