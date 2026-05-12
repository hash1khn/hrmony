"use client";

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import CalendarCard from './CalendarCard';
import { Users, BarChart3, Sparkles, UserPlus, ShieldPlus, BadgeDollarSign, LineChart, Settings, Clock } from 'lucide-react';

const AdminDashboard = () => {
  const mainKpiData = [
    { title: 'Total Employees', value: '534', trend: '+5%', icon: Users },
    { title: 'HR Managers', value: '8', trend: '+1', icon: ShieldPlus },
    { title: 'Pending Approvals', value: '23', trend: '+7', icon: BarChart3 },
    { title: 'Active Departments', value: '12', trend: '+2', icon: Sparkles }
  ];

  const attendanceBreakdown = [
    { type: 'Low-Time', value: '15%', color: 'bg-amber-400' },
    { type: 'Late Attend', value: '12%', color: 'bg-orange-400' },
    { type: 'Absent', value: '8%', color: 'bg-red-400' }
  ];

  const employmentLevels = [
    { type: 'Permanent', percentage: 60, color: 'bg-secondary' },
    { type: 'Contract', percentage: 25, color: 'bg-chart-1' },
    { type: 'Probation', percentage: 15, color: 'bg-amber-400' }
  ];

  const quickActions = [
    { name: 'Add Employee', icon: UserPlus, color: 'bg-primary/15', href: '/admin/employees' },
    { name: 'Create HR Manager', icon: ShieldPlus, color: 'bg-secondary/15', href: '/admin/hr-management' },
    { name: 'Attendance', icon: Clock, color: 'bg-emerald-500/15', href: '/admin/attendance' },
    { name: 'Approve Payroll', icon: BadgeDollarSign, color: 'bg-chart-1/15', href: '/admin/approvals' },
    { name: 'Org Setup', icon: Settings, color: 'bg-muted/15', href: '/admin/organization' },
    { name: 'View Reports', icon: LineChart, color: 'bg-chart-3/15', href: '/admin/reports' },
    { name: 'Audit Log', icon: BarChart3, color: 'bg-chart-2/15', href: '/admin/audit-log' }
  ];

  const announcements = [
    { title: 'Quarterly Performance Review', date: 'Oct 15, 2023', excerpt: 'Annual reviews starting next week...' },
    { title: 'New Healthcare Benefits', date: 'Oct 10, 2023', excerpt: 'Updated healthcare package available...' },
    { title: 'Office Holiday Schedule', date: 'Oct 5, 2023', excerpt: 'Year-end holiday calendar published...' }
  ];

  const recentActivities = [
    { action: 'HR Manager Fatima approved leave for Ali R.', time: '2 hours ago', user: 'FM' },
    { action: 'Payroll for September approved.', time: '1 day ago', user: 'AJ' },
    { action: 'New employee onboarding completed.', time: '2 days ago', user: 'HR' }
  ];

  const pendingApprovals = [
    { type: 'Payroll Cycles', count: 3 },
    { type: 'Leave Escalations', count: 7 },
    { type: 'HR Manager Requests', count: 2 },
    { type: 'Department Changes', count: 4 }
  ];

  return (
    <div className="min-h-screen relative" style={{
      background: 'linear-gradient(135deg, rgba(255, 255, 255, 1) 0%, rgba(250, 250, 250, 0.98) 50%, rgba(248, 248, 248, 0.96) 100%)',
      backgroundAttachment: 'fixed'
    }}>
      {/* Background overlay to ensure gradient stays behind */}
      <div className="fixed inset-0 -z-10" style={{
        background: 'linear-gradient(135deg, rgba(255, 255, 255, 1) 0%, rgba(250, 250, 250, 0.98) 50%, rgba(248, 248, 248, 0.96) 100%)',
        backgroundAttachment: 'fixed'
      }} />
      
      {/* Main content with solid white background for cards */}
      <div className="relative z-10">
        {/* KPI Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
          {mainKpiData.map((kpi, index) => (
            <div
              key={index}
              className="group relative frosted-glass rounded-2xl sm:rounded-3xl p-4 sm:p-6 overflow-hidden transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl"
            >
              <div className="relative z-10">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 glass-soft rounded-2xl flex items-center justify-center border border-white/40 shadow-inner">
                      {kpi.icon && <kpi.icon className="w-5 h-5 sm:w-6 sm:h-6" />}
                    </div>
                    <div>
                      <p className="text-xs sm:text-sm font-medium text-foreground/80 tracking-wide">{kpi.title}</p>
                      <h3 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
                        {kpi.value}
                      </h3>
                    </div>
                  </div>
                  <span
                    className={`text-xs px-2 sm:px-3 py-1 rounded-full font-semibold border backdrop-blur-sm transition-all duration-300 ${
                      kpi.trend.startsWith('+')
                        ? 'bg-green-500/20 text-green-700 border-green-500/30'
                        : 'bg-red-500/20 text-red-700 border-red-500/30'
                    } group-hover:scale-110 self-start sm:self-auto`}
                  >
                    {kpi.trend}
                  </span>
                </div>
                <div className="w-full bg-black/10 rounded-full h-2 overflow-hidden backdrop-blur-sm">
                  <div 
                    className={`h-2 rounded-full transition-all duration-1000 ${
                      kpi.trend.startsWith('+') ? 'bg-green-500/80' : 'bg-red-500/80'
                    }`}
                    style={{ 
                      width: kpi.title.includes('Attendance') 
                        ? '89%' 
                        : kpi.title.includes('Employees')
                        ? '85%'
                        : kpi.trend.startsWith('+') ? '75%' : '60%'
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 sm:gap-8 mb-6 sm:mb-8">
          {/* Left Column */}
          <div className="xl:col-span-2 space-y-6 sm:space-y-8">
            {/* Charts and Metrics Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              {/* Attendance Rate Card */}
              <div className="frosted-glass rounded-2xl sm:rounded-3xl p-4 sm:p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-base sm:text-lg font-semibold text-foreground">Attendance Rate</h3>
                    <p className="text-xs sm:text-sm text-foreground/70">Total attendance rate of employees this month.</p>
                  </div>
                </div>
                <div className="relative w-24 h-24 sm:w-32 sm:h-32 mx-auto mb-4 sm:mb-6">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-2xl sm:text-3xl font-bold text-foreground">65%</span>
                  </div>
                  <svg className="w-24 h-24 sm:w-32 sm:h-32 transform -rotate-90" viewBox="0 0 100 100">
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      stroke="currentColor"
                      strokeWidth="8"
                      fill="none"
                      className="text-foreground/20"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      stroke="currentColor"
                      strokeWidth="8"
                      fill="none"
                      strokeDasharray="251.2"
                      strokeDashoffset="87.92"
                      className="text-secondary/80"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
                <div className="space-y-3">
                  <h4 className="text-sm font-medium text-foreground">Total employee attendance</h4>
                  {attendanceBreakdown.map((item, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 ${item.color} rounded-full shadow-sm`}></div>
                        <span className="text-sm text-foreground">{item.type}</span>
                      </div>
                      <span className="text-sm font-medium text-foreground">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Average KPI Score Card */}
              <div className="frosted-glass rounded-2xl sm:rounded-3xl p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:justify-between items-start mb-4 sm:mb-6 gap-3">
                  <div>
                    <h3 className="text-base sm:text-lg font-semibold text-foreground">Average KPI Score</h3>
                    <p className="text-xl sm:text-2xl font-bold text-foreground mt-1 sm:mt-2">70.67%</p>
                  </div>
                  <div className="text-left sm:text-right">
                    <span className="text-xs sm:text-sm text-foreground/70">August 2004</span>
                    <div className="text-xs px-2 py-1 bg-chart-1/30 text-foreground rounded-full mt-1 backdrop-blur-sm">
                      +5.2%
                    </div>
                  </div>
                </div>
                <div className="h-24 sm:h-32 glass-soft rounded-2xl p-3 sm:p-4">
                  <div className="flex items-end justify-between h-full">
                    {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((month) => (
                      <div key={month} className="flex flex-col items-center">
                        <div 
                          className="w-2 bg-secondary/80 rounded-t-sm transition-all duration-300 hover:bg-secondary"
                          style={{ height: `${30 + Math.random() * 50}%` }}
                        ></div>
                        <span className="text-xs text-foreground/70 mt-1">{month}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Employment Levels Card */}
            <div className="frosted-glass rounded-2xl sm:rounded-3xl p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:justify-between items-start mb-4 sm:mb-6 gap-3">
                <div>
                  <h3 className="text-base sm:text-lg font-semibold text-foreground">Employment Levels</h3>
                  <p className="text-xs sm:text-sm text-foreground/70">534 Total employer and staff</p>
                </div>
                <div className="text-left sm:text-right">
                  <span className="text-sm font-medium text-foreground">10 people</span>
                  <p className="text-xs text-foreground/70">Interviews</p>
                </div>
              </div>
              <div className="space-y-4">
                {employmentLevels.map((level, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-foreground font-medium">{level.type}</span>
                      <span className="text-sm text-foreground/70">{level.percentage}%</span>
                    </div>
                    <div className="w-full bg-black/10 rounded-full h-3 backdrop-blur-sm">
                      <div 
                        className={`h-3 rounded-full ${level.color} transition-all duration-700 shadow-sm`}
                        style={{ width: `${level.percentage}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="frosted-glass rounded-2xl sm:rounded-3xl p-4 sm:p-6">
              <h3 className="text-base sm:text-lg font-semibold mb-4 sm:mb-6 text-foreground">Quick Actions</h3>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                {quickActions.map((action, index) => (
                  <Link
                    key={index}
                    href={action.href}
                    className="group relative glass-ultra rounded-2xl p-4 text-center transition-all duration-500 hover:scale-105 hover:shadow-xl overflow-hidden block"
                  >
                    <div className={`absolute inset-0 ${action.color} opacity-80 group-hover:opacity-100 transition-opacity duration-500`} />
                    <div className="relative z-10">
                      <div className="mb-2 sm:mb-3 transform group-hover:scale-110 transition-transform duration-300 flex items-center justify-center">
                        {action.icon && <action.icon className="w-5 h-5 sm:w-6 sm:h-6" />}
                      </div>
                      <span className="text-xs sm:text-sm font-semibold text-primary-foreground drop-shadow-md">{action.name}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Department Overview */}
            <div className="frosted-glass rounded-2xl sm:rounded-3xl p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:justify-between items-start sm:items-center mb-4 gap-3">
                <h3 className="text-base sm:text-lg font-semibold text-foreground">Department Overview</h3>
                <button className="text-xs sm:text-sm text-secondary hover:text-secondary/80 transition-colors backdrop-blur-sm">
                  View All →
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[400px]">
                  <thead>
                    <tr className="border-b border-white/20">
                      <th className="text-left py-2 sm:py-3 text-xs sm:text-sm font-medium text-foreground/70">Department</th>
                      <th className="text-left py-2 sm:py-3 text-xs sm:text-sm font-medium text-foreground/70">Employees</th>
                      <th className="text-left py-2 sm:py-3 text-xs sm:text-sm font-medium text-foreground/70">Active Leaves</th>
                      <th className="text-left py-2 sm:py-3 text-xs sm:text-sm font-medium text-foreground/70">Avg Attendance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {['Engineering', 'Marketing', 'Sales', 'HR', 'Finance'].map((dept, index) => (
                      <tr key={index} className="border-b border-white/10">
                        <td className="py-2 sm:py-3 text-xs sm:text-sm text-foreground">{dept}</td>
                        <td className="py-2 sm:py-3 text-xs sm:text-sm text-foreground">{Math.floor(Math.random() * 50) + 20}</td>
                        <td className="py-2 sm:py-3 text-xs sm:text-sm text-foreground">{Math.floor(Math.random() * 10)}</td>
                        <td className="py-2 sm:py-3 text-xs sm:text-sm text-foreground">{Math.floor(Math.random() * 20) + 80}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-6 sm:space-y-8">
            {/* Calendar Card */}
            <CalendarCard />
            
            {/* Announcements */}
            <div className="frosted-glass rounded-2xl sm:rounded-3xl p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:justify-between items-start sm:items-center mb-4 gap-3">
                <h3 className="text-base sm:text-lg font-semibold text-foreground">Announcements</h3>
                <button className="text-xs sm:text-sm text-secondary hover:text-secondary/80 transition-colors">
                  View All →
                </button>
              </div>
              <div className="space-y-3 sm:space-y-4">
                {announcements.map((announcement, index) => (
                  <div key={index} className="pb-3 sm:pb-4 border-b border-white/20 last:border-b-0 last:pb-0">
                    <h4 className="font-medium text-foreground text-xs sm:text-sm mb-1">{announcement.title}</h4>
                    <p className="text-xs text-foreground/70 mb-2">{announcement.excerpt}</p>
                    <span className="text-xs text-foreground/60">{announcement.date}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Pending Approvals */}
            <div className="frosted-glass rounded-2xl sm:rounded-3xl p-4 sm:p-6">
              <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4 text-foreground">Pending Approvals</h3>
              <div className="space-y-2 sm:space-y-3">
                {pendingApprovals.map((approval, index) => (
                  <div key={index} className="flex justify-between items-center py-2 border-b border-white/20 last:border-b-0">
                    <span className="text-xs sm:text-sm text-foreground">{approval.type}</span>
                    <span className="bg-secondary/30 text-foreground px-2 sm:px-3 py-1 rounded-full text-xs font-medium backdrop-blur-sm border border-white/20">
                      {approval.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Activities */}
            <div className="frosted-glass rounded-2xl sm:rounded-3xl p-4 sm:p-6">
              <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4 text-foreground">Recent Activities</h3>
              <div className="space-y-3 sm:space-y-4">
                {recentActivities.map((activity, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className="w-6 h-6 sm:w-8 sm:h-8 bg-secondary/30 rounded-full flex items-center justify-center text-xs font-medium text-foreground flex-shrink-0 backdrop-blur-sm border border-white/20">
                      {activity.user}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs sm:text-sm text-foreground mb-1">{activity.action}</p>
                      <span className="text-xs text-foreground/70">{activity.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="frosted-glass rounded-2xl sm:rounded-3xl p-4 sm:p-6 text-center">
          <div className="flex items-center justify-center gap-2 flex-wrap">
            <Image src="/logo.svg" alt="HRMony" width={80} height={44} className="h-6 w-auto" />
            <p className="text-xs sm:text-sm text-foreground/70">v1.0 • © 2024 All rights reserved.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;