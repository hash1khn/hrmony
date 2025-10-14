"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, CheckCircle, Calendar, XCircle, TrendingUp, Clock, UserCheck, AlertTriangle, LogIn, UserX, Ticket, CalendarDays } from "lucide-react";
import { motion } from "framer-motion";

const HRManagerDashboard = () => {
  const metrics = [
    { value: "91%", label: "Attendance", active: true },
    { value: "5%", label: "On Leave", active: true },
    { value: "4%", label: "Absent", active: false },
    { value: "12", label: "New Hires", active: false }
  ];

  const stats = [
    { icon: Users, value: "156", label: "Total Employees" },
    { icon: CheckCircle, value: "142", label: "Present Today" },
    { icon: Calendar, value: "8", label: "On Leave" }
  ];

  return (
      <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="py-6">
        <div className="flex items-center justify-between">
          {/* Left Section - Welcome Text and Metrics */}
          <div>
            <motion.h1 
              className="text-5xl font-extralight text-gray-800 mb-6"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              Welcome in, <span className="font-bold">HR Manager</span>
            </motion.h1>
            
            {/* Pill Metrics */}
            <div className="flex items-center gap-3">
              {metrics.map((metric, index) => (
                <motion.div
                  key={index}
                  className={`px-5 py-2.5 rounded-full text-sm ${
                    metric.active 
                      ? 'bg-purple-500 text-white' 
                      : 'bg-gray-100 text-gray-600'
                  }`}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                >
                  <span className="font-semibold">{metric.value}</span>
                  <span className="ml-2 font-normal">{metric.label}</span>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Right Section - Stats */}
          <div className="flex items-center gap-16">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                className="flex items-center gap-5"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.2 + index * 0.1 }}
              >
                <stat.icon className="w-8 h-8 text-gray-400" />
                <div>
                  <div className="text-5xl font-light text-gray-800">{stat.value}</div>
                  <div className="text-lg text-gray-500">{stat.label}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* KPI Cards - Responsive Grid */}
      <div className="w-full">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 items-start lg:items-stretch">
          <Card className="h-full p-5 hover:shadow-xl hover:scale-[1.01] transition-all duration-300 rounded-2xl frosted-glass cursor-default flex flex-col relative overflow-hidden">
            {/* Background Pattern */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-violet-50 to-violet-100 rounded-full -translate-y-16 translate-x-16 opacity-30"></div>
            
            {/* Main Content */}
            <div className="flex items-start mb-4 relative z-10">
              {/* Icon */}
              <div className="mr-4 flex-shrink-0">
                <div className="relative w-20 h-20 rounded-full flex items-center justify-center shadow-lg cursor-pointer bg-gradient-to-br from-violet-500 to-violet-600">
                  <LogIn className="w-10 h-10 text-white" />
                </div>
              </div>
              
              <div className="flex-1">
                {/* Title */}
                <h3 className="text-lg font-semibold text-gray-700 mb-3">Check-in</h3>
                
                {/* Value */}
                <div className="text-5xl font-bold text-gray-900 mb-3">142</div>
                
                {/* Description */}
                <p className="text-base text-gray-600 mb-4 font-medium">Employees checked in today</p>
              </div>
            </div>
          </Card>

          <Card className="h-full p-5 hover:shadow-xl hover:scale-[1.01] transition-all duration-300 rounded-2xl frosted-glass cursor-default flex flex-col relative overflow-hidden">
            {/* Background Pattern */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-fuchsia-50 to-fuchsia-100 rounded-full -translate-y-16 translate-x-16 opacity-30"></div>
            
            {/* Main Content */}
            <div className="flex items-start mb-4 relative z-10">
              {/* Icon */}
              <div className="mr-4 flex-shrink-0">
                <div className="relative w-20 h-20 rounded-full flex items-center justify-center shadow-lg cursor-pointer bg-gradient-to-br from-fuchsia-500 to-fuchsia-600">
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
