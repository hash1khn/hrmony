"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, CheckCircle, Calendar, XCircle, TrendingUp, Clock, UserCheck, AlertTriangle, LogIn, UserX, Ticket, CalendarDays } from "lucide-react";
import { motion } from "framer-motion";
import WelcomeBanner from "@/components/WelcomeBanner";
import AttendanceOverview from "@/components/AttendanceOverview";
import LeaveManagement from "@/components/LeaveManagement";
import TicketManagement from "@/components/TicketManagement";
import RecruitmentOverview from "@/components/RecruitmentOverview";
import CalendarCard from "@/components/CalendarCard";

const HRManagerDashboard = () => {
  return (
    <div className="space-y-8">
        {/* Welcome Banner */}
        <div className="mb-8">
          <WelcomeBanner />
        </div>

        {/* KPI Cards - Modern Grid Layout */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-6">
          <Card className="group relative overflow-hidden bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-2xl transition-all duration-500 rounded-3xl p-3 sm:p-6 hover:scale-[1.02]">
            <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 via-transparent to-orange-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-2 sm:mb-4">
                <div className="p-2 sm:p-3 bg-gradient-to-br from-red-500 to-red-600 rounded-xl sm:rounded-2xl shadow-lg">
                  <UserX className="w-4 h-4 sm:w-6 sm:h-6 text-white" />
                </div>
                <div className="text-right">
                  <div className="text-2xl sm:text-3xl font-bold text-gray-900">6</div>
                  <div className="text-xs sm:text-sm text-red-600 font-medium">+2 from yesterday</div>
                </div>
              </div>
              <h3 className="text-sm sm:text-lg font-semibold text-gray-800 mb-1">Today Absent</h3>
              <p className="text-xs sm:text-sm text-gray-600">Employees absent today</p>
            </div>
          </Card>

          <Card className="group relative overflow-hidden bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-2xl transition-all duration-500 rounded-3xl p-3 sm:p-6 hover:scale-[1.02]">
            <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 via-transparent to-yellow-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-2 sm:mb-4">
                <div className="p-2 sm:p-3 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl sm:rounded-2xl shadow-lg">
                  <Clock className="w-4 h-4 sm:w-6 sm:h-6 text-white" />
                </div>
                <div className="text-right">
                  <div className="text-2xl sm:text-3xl font-bold text-gray-900">8</div>
                  <div className="text-xs sm:text-sm text-orange-600 font-medium">-1 from yesterday</div>
                </div>
              </div>
              <h3 className="text-sm sm:text-lg font-semibold text-gray-800 mb-1">Late Arrivals</h3>
              <p className="text-xs sm:text-sm text-gray-600">Employees arrived late today</p>
            </div>
          </Card>

          <Card className="group relative overflow-hidden bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-2xl transition-all duration-500 rounded-3xl p-3 sm:p-6 hover:scale-[1.02]">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 via-transparent to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-2 sm:mb-4">
                <div className="p-2 sm:p-3 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl sm:rounded-2xl shadow-lg">
                  <Ticket className="w-4 h-4 sm:w-6 sm:h-6 text-white" />
                </div>
                <div className="text-right">
                  <div className="text-2xl sm:text-3xl font-bold text-gray-900">12</div>
                  <div className="text-xs sm:text-sm text-indigo-600 font-medium">+3 this week</div>
                </div>
              </div>
              <h3 className="text-sm sm:text-lg font-semibold text-gray-800 mb-1">Open Tickets</h3>
              <p className="text-xs sm:text-sm text-gray-600">Pending resolution</p>
            </div>
          </Card>

          <Card className="group relative overflow-hidden bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-2xl transition-all duration-500 rounded-3xl p-3 sm:p-6 hover:scale-[1.02]">
            <div className="absolute inset-0 bg-gradient-to-br from-slate-500/10 via-transparent to-gray-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-2 sm:mb-4">
                <div className="p-2 sm:p-3 bg-gradient-to-br from-slate-500 to-slate-600 rounded-xl sm:rounded-2xl shadow-lg">
                  <CalendarDays className="w-4 h-4 sm:w-6 sm:h-6 text-white" />
                </div>
                <div className="text-right">
                  <div className="text-2xl sm:text-3xl font-bold text-gray-900">8</div>
                  <div className="text-xs sm:text-sm text-slate-600 font-medium">+2 this week</div>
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
            <div className="p-2 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl">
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
              <div className="p-2 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl">
                <CalendarDays className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Leave Management</h2>
            </div>
            <LeaveManagement />
          </div>

          {/* Ticket Management - Right Side */}
          <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-8 shadow-xl border border-white/20">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl">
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
            <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl">
              <Users className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Recruitment Overview</h2>
          </div>
          <RecruitmentOverview />
        </div>
    </div>
  );
};

export default HRManagerDashboard;
