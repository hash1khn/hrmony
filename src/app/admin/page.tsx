import React from "react";
import KPIGrid from "@/components/KPIGrid";
import CalendarCard from "@/components/CalendarCard";
import WelcomeBanner from "@/components/WelcomeBanner";
import AnnouncementsCard from "@/components/AnnouncementsCard";
import JobCards from "@/components/JobCards";
import TicketsCard from "@/components/TicketsCard";
import AbsenteeismCard from "@/components/AbsenteeismCard";
import LeaveTrendCard from "@/components/LeaveTrendCard";
import { Settings, UserPlus, Upload, BarChart3, TrendingUp, Calendar } from 'lucide-react';
import Link from 'next/link';

export default function AdminDashboard() {
  return (
    <div className="space-y-8">
        {/* Welcome and KPI Summary */}
        <div className="mb-8">
          <WelcomeBanner />
        </div>
        <KPIGrid />

        {/* Quick Access Cards */}
        <div className="frosted-glass rounded-3xl p-6">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-lg font-semibold text-foreground tracking-wide">Quick Access</h3>
              <p className="text-sm text-foreground/70 mt-1">Essential admin actions</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link href="/admin/settings" className="group">
              <div className="frosted-glass rounded-2xl p-6 hover:scale-105 transition-all duration-300 cursor-pointer border border-white/20 hover:border-white/40">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-primary/20 rounded-2xl flex items-center justify-center">
                    <Settings className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground group-hover:text-primary transition-colors">Configure Leave Policy</h4>
                    <p className="text-sm text-foreground/70">Manage leave rules and policies</p>
                  </div>
                </div>
              </div>
            </Link>

            <Link href="/admin/hr-management" className="group">
              <div className="frosted-glass rounded-2xl p-6 hover:scale-105 transition-all duration-300 cursor-pointer border border-white/20 hover:border-white/40">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-secondary/20 rounded-2xl flex items-center justify-center">
                    <UserPlus className="w-6 h-6 text-secondary" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground group-hover:text-secondary transition-colors">Add HR Manager</h4>
                    <p className="text-sm text-foreground/70">Create new HR manager accounts</p>
                  </div>
                </div>
              </div>
            </Link>

            <Link href="/admin/employees" className="group">
              <div className="frosted-glass rounded-2xl p-6 hover:scale-105 transition-all duration-300 cursor-pointer border border-white/20 hover:border-white/40">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-chart-1/20 rounded-2xl flex items-center justify-center">
                    <Upload className="w-6 h-6 text-chart-1" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground group-hover:text-chart-1 transition-colors">Import Employees</h4>
                    <p className="text-sm text-foreground/70">Bulk import employee data</p>
                  </div>
                </div>
              </div>
            </Link>
          </div>
        </div>

        {/* Visualizations Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Headcount per Department */}
          <div className="frosted-glass rounded-3xl p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-lg font-semibold text-foreground tracking-wide">Headcount per Department</h3>
                <p className="text-sm text-foreground/70 mt-1">Employee distribution by department</p>
              </div>
              <BarChart3 className="w-6 h-6 text-primary" />
            </div>
            
            <div className="space-y-4">
              {[
                { name: "Engineering", count: 145, percentage: 27, color: "bg-primary" },
                { name: "Marketing", count: 78, percentage: 15, color: "bg-secondary" },
                { name: "Sales", count: 92, percentage: 17, color: "bg-chart-1" },
                { name: "HR", count: 45, percentage: 8, color: "bg-chart-2" },
                { name: "Finance", count: 38, percentage: 7, color: "bg-chart-3" },
                { name: "Operations", count: 136, percentage: 26, color: "bg-amber-500" }
              ].map((dept, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-foreground">{dept.name}</span>
                    <span className="text-sm text-foreground/70">{dept.count} ({dept.percentage}%)</span>
                  </div>
                  <div className="w-full bg-black/10 rounded-full h-3">
                    <div 
                      className={`h-3 rounded-full ${dept.color} transition-all duration-1000`}
                      style={{ width: `${dept.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Monthly Payroll Expense */}
          <div className="frosted-glass rounded-3xl p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-lg font-semibold text-foreground tracking-wide">Monthly Payroll Expense</h3>
                <p className="text-sm text-foreground/70 mt-1">6-month trend analysis</p>
              </div>
              <TrendingUp className="w-6 h-6 text-chart-1" />
            </div>
            
            <div className="h-48 flex items-end justify-between gap-2">
              {[
                { month: "Jul", amount: 420, height: 65 },
                { month: "Aug", amount: 450, height: 70 },
                { month: "Sep", amount: 480, height: 75 },
                { month: "Oct", amount: 520, height: 80 },
                { month: "Nov", amount: 490, height: 77 },
                { month: "Dec", amount: 550, height: 85 }
              ].map((data, index) => (
                <div key={index} className="flex flex-col items-center flex-1">
                  <div className="w-full bg-chart-1/20 rounded-t-lg transition-all duration-1000 hover:bg-chart-1/40 cursor-pointer"
                       style={{ height: `${data.height}%` }}>
                  </div>
                  <span className="text-xs text-foreground/70 mt-2">{data.month}</span>
                  <span className="text-xs text-foreground/60">${data.amount}K</span>
                </div>
              ))}
            </div>
          </div>

          {/* Leave & Attendance Trends */}
          <div className="frosted-glass rounded-3xl p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-lg font-semibold text-foreground tracking-wide">Leave & Attendance Trends</h3>
                <p className="text-sm text-foreground/70 mt-1">Weekly heatmap view</p>
              </div>
              <Calendar className="w-6 h-6 text-chart-2" />
            </div>
            
            <div className="space-y-3">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((day, dayIndex) => (
                <div key={dayIndex} className="flex items-center gap-3">
                  <span className="text-xs text-foreground/70 w-8">{day}</span>
                  <div className="flex gap-1">
                    {Array.from({ length: 4 }).map((_, weekIndex) => {
                      const intensity = Math.random();
                      const colorClass = intensity > 0.8 ? 'bg-chart-2' : 
                                       intensity > 0.6 ? 'bg-chart-2/70' : 
                                       intensity > 0.4 ? 'bg-chart-2/50' : 
                                       'bg-chart-2/20';
                      return (
                        <div 
                          key={weekIndex}
                          className={`w-6 h-6 rounded-sm ${colorClass} transition-all duration-300 hover:scale-110 cursor-pointer`}
                          title={`Week ${weekIndex + 1}: ${Math.round(intensity * 100)}% attendance`}
                        />
                      );
                    })}
                  </div>
                </div>
              ))}
              <div className="flex items-center gap-2 mt-4 text-xs text-foreground/70">
                <span>Less</span>
                <div className="flex gap-1">
                  <div className="w-3 h-3 bg-chart-2/20 rounded-sm"></div>
                  <div className="w-3 h-3 bg-chart-2/50 rounded-sm"></div>
                  <div className="w-3 h-3 bg-chart-2/70 rounded-sm"></div>
                  <div className="w-3 h-3 bg-chart-2 rounded-sm"></div>
                </div>
                <span>More</span>
              </div>
            </div>
          </div>
        </div>

        {/* New Dashboard Components */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Job Cards */}
          <div>
            <JobCards />
          </div>

          {/* Tickets Card */}
          <div>
            <TicketsCard />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Absenteeism Card */}
          <div>
            <AbsenteeismCard />
          </div>

          {/* Leave Trend Card */}
          <div>
            <LeaveTrendCard />
          </div>
        </div>

        {/* Main grid with Calendar and Announcements */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: announcements */}
          <div className="lg:col-span-2">
            <AnnouncementsCard />
          </div>

          {/* Right: calendar */}
          <div>
            <CalendarCard />
          </div>
        </div>

        {/* Footer */}
        <div className="frosted-glass rounded-3xl p-6 text-center">
          <p className="text-sm text-foreground/70">HRMony v1.0 • © 2024 HRMony. All rights reserved.</p>
        </div>
    </div>
  );
}

