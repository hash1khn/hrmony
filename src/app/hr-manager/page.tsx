"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, CheckCircle, Calendar, XCircle, TrendingUp, Clock, UserCheck, AlertTriangle, LogIn, UserX, Ticket, CalendarDays } from "lucide-react";
import { motion } from "framer-motion";
import WelcomeBanner from "@/components/WelcomeBanner";

const HRManagerDashboard = () => {
  return (
      <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="mb-6 sm:mb-8">
        <WelcomeBanner />
      </div>

      {/* KPI Cards - Responsive Grid */}
      <div className="w-full">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 items-start lg:items-stretch">
          <Card className="h-full p-5 hover:shadow-xl hover:scale-[1.01] transition-all duration-300 rounded-2xl frosted-glass cursor-default flex flex-col relative overflow-hidden">
            {/* Background Pattern */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-red-50 to-red-100 rounded-full -translate-y-16 translate-x-16 opacity-30"></div>
            
            {/* Main Content */}
            <div className="flex items-start mb-4 relative z-10">
              {/* Icon */}
              <div className="mr-4 flex-shrink-0">
                <div className="relative w-20 h-20 rounded-full flex items-center justify-center shadow-lg cursor-pointer bg-gradient-to-br from-red-500 to-red-600">
                  <UserX className="w-10 h-10 text-white" />
                </div>
              </div>
              
              <div className="flex-1">
                {/* Title */}
                <h3 className="text-lg font-semibold text-gray-700 mb-3">Today Absent</h3>
                
                {/* Value */}
                <div className="text-5xl font-bold text-gray-900 mb-3">6</div>
                
                {/* Description */}
                <p className="text-base text-gray-600 mb-4 font-medium">Employees absent today</p>
              </div>
            </div>
          </Card>

          <Card className="h-full p-5 hover:shadow-xl hover:scale-[1.01] transition-all duration-300 rounded-2xl frosted-glass cursor-default flex flex-col relative overflow-hidden">
            {/* Background Pattern */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-orange-50 to-orange-100 rounded-full -translate-y-16 translate-x-16 opacity-30"></div>
            
            {/* Main Content */}
            <div className="flex items-start mb-4 relative z-10">
              {/* Icon */}
              <div className="mr-4 flex-shrink-0">
                <div className="relative w-20 h-20 rounded-full flex items-center justify-center shadow-lg cursor-pointer bg-gradient-to-br from-orange-500 to-orange-600">
                  <Clock className="w-10 h-10 text-white" />
                </div>
              </div>
              
              <div className="flex-1">
                {/* Title */}
                <h3 className="text-lg font-semibold text-gray-700 mb-3">Late Arrivals</h3>
                
                {/* Value */}
                <div className="text-5xl font-bold text-gray-900 mb-3">8</div>
                
                {/* Description */}
                <p className="text-base text-gray-600 mb-4 font-medium">Employees arrived late today</p>
              </div>
            </div>
          </Card>

          <Card className="h-full p-5 hover:shadow-xl hover:scale-[1.01] transition-all duration-300 rounded-2xl frosted-glass cursor-default flex flex-col relative overflow-hidden">
            {/* Background Pattern */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-full -translate-y-16 translate-x-16 opacity-30"></div>
            
            {/* Main Content */}
            <div className="flex items-start mb-4 relative z-10">
              {/* Icon */}
              <div className="mr-4 flex-shrink-0">
                <div className="relative w-20 h-20 rounded-full flex items-center justify-center shadow-lg cursor-pointer bg-gradient-to-br from-indigo-500 to-indigo-600">
                  <Ticket className="w-10 h-10 text-white" />
                </div>
              </div>
              
              <div className="flex-1">
                {/* Title */}
                <h3 className="text-lg font-semibold text-gray-700 mb-3">Open Tickets</h3>
                
                {/* Value */}
                <div className="text-5xl font-bold text-gray-900 mb-3">12</div>
                
                {/* Description */}
                <p className="text-base text-gray-600 mb-4 font-medium">Pending resolution</p>
              </div>
            </div>
          </Card>

          <Card className="h-full p-5 hover:shadow-xl hover:scale-[1.01] transition-all duration-300 rounded-2xl frosted-glass cursor-default flex flex-col relative overflow-hidden">
            {/* Background Pattern */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-slate-50 to-slate-100 rounded-full -translate-y-16 translate-x-16 opacity-30"></div>
            
            {/* Main Content */}
            <div className="flex items-start mb-4 relative z-10">
              {/* Icon */}
              <div className="mr-4 flex-shrink-0">
                <div className="relative w-20 h-20 rounded-full flex items-center justify-center shadow-lg cursor-pointer bg-gradient-to-br from-slate-500 to-slate-600">
                  <CalendarDays className="w-10 h-10 text-white" />
                </div>
              </div>
              
              <div className="flex-1">
                {/* Title */}
                <h3 className="text-lg font-semibold text-gray-700 mb-3">Leave Requests</h3>
                
                {/* Value */}
                <div className="text-5xl font-bold text-gray-900 mb-3">8</div>
                
                {/* Description */}
                <p className="text-base text-gray-600 mb-4 font-medium">Pending approval</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
      </div>
  );
};

export default HRManagerDashboard;
