"use client";

import React from 'react';
import { UserX, AlertTriangle, TrendingDown, Calendar, Users, Clock } from 'lucide-react';

interface AbsenteeData {
  id: string;
  name: string;
  department: string;
  reason: string;
  startDate: string;
  endDate: string;
  status: 'Present' | 'Absent' | 'Late' | 'Half Day';
  type: 'Sick Leave' | 'Personal' | 'No Show' | 'Late Arrival';
}

const AbsenteeismCard: React.FC = () => {
  const absentees: AbsenteeData[] = [
    {
      id: '1',
      name: 'John Smith',
      department: 'Engineering',
      reason: 'Sick leave',
      startDate: 'Today',
      endDate: 'Tomorrow',
      status: 'Absent',
      type: 'Sick Leave'
    },
    {
      id: '2',
      name: 'Sarah Johnson',
      department: 'Marketing',
      reason: 'Personal appointment',
      startDate: 'Today',
      endDate: 'Today',
      status: 'Half Day',
      type: 'Personal'
    },
    {
      id: '3',
      name: 'Mike Davis',
      department: 'Sales',
      reason: 'No show',
      startDate: 'Today',
      endDate: 'Today',
      status: 'Absent',
      type: 'No Show'
    },
    {
      id: '4',
      name: 'Lisa Wilson',
      department: 'HR',
      reason: 'Late arrival',
      startDate: 'Today',
      endDate: 'Today',
      status: 'Late',
      type: 'Late Arrival'
    },
    {
      id: '5',
      name: 'Tom Brown',
      department: 'Finance',
      reason: 'Medical appointment',
      startDate: 'Yesterday',
      endDate: 'Yesterday',
      status: 'Absent',
      type: 'Sick Leave'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Present': return 'bg-green-500/20 text-green-600 border-green-500/30';
      case 'Absent': return 'bg-red-500/20 text-red-600 border-red-500/30';
      case 'Late': return 'bg-yellow-500/20 text-yellow-600 border-yellow-500/30';
      case 'Half Day': return 'bg-blue-500/20 text-blue-600 border-blue-500/30';
      default: return 'bg-gray-500/20 text-gray-600 border-gray-500/30';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'Sick Leave': return 'bg-red-500/20 text-red-600';
      case 'Personal': return 'bg-blue-500/20 text-blue-600';
      case 'No Show': return 'bg-red-500/20 text-red-600';
      case 'Late Arrival': return 'bg-yellow-500/20 text-yellow-600';
      default: return 'bg-gray-500/20 text-gray-600';
    }
  };

  // Calculate absenteeism statistics
  const totalEmployees = 534;
  const absentToday = absentees.filter(a => a.status === 'Absent').length;
  const lateToday = absentees.filter(a => a.status === 'Late').length;
  const halfDayToday = absentees.filter(a => a.status === 'Half Day').length;
  const presentToday = totalEmployees - absentToday - lateToday - halfDayToday;
  const attendanceRate = Math.round((presentToday / totalEmployees) * 100);

  return (
    <div className="frosted-glass rounded-3xl p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-lg font-semibold text-foreground tracking-wide">Absenteeism & Attendance</h3>
          <p className="text-sm text-foreground/70 mt-1">Daily attendance tracking and trends</p>
        </div>
        <div className="flex items-center gap-2">
          <TrendingDown className="w-5 h-5 text-red-500" />
          <span className="text-sm font-medium text-red-500">-2% this week</span>
        </div>
      </div>

      {/* Attendance Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="frosted-glass rounded-xl p-3 text-center">
          <div className="text-2xl font-bold text-green-500">{attendanceRate}%</div>
          <div className="text-xs text-foreground/70">Attendance Rate</div>
        </div>
        <div className="frosted-glass rounded-xl p-3 text-center">
          <div className="text-2xl font-bold text-red-500">{absentToday}</div>
          <div className="text-xs text-foreground/70">Absent Today</div>
        </div>
        <div className="frosted-glass rounded-xl p-3 text-center">
          <div className="text-2xl font-bold text-yellow-500">{lateToday}</div>
          <div className="text-xs text-foreground/70">Late Today</div>
        </div>
        <div className="frosted-glass rounded-xl p-3 text-center">
          <div className="text-2xl font-bold text-blue-500">{halfDayToday}</div>
          <div className="text-xs text-foreground/70">Half Day</div>
        </div>
      </div>

      {/* Current Absentees */}
      <div className="space-y-3 mb-6">
        <h4 className="text-sm font-semibold text-foreground/80 mb-3">Today&apos;s Absentees</h4>
        {absentees.map((absentee) => (
          <div
            key={absentee.id}
            className="frosted-glass rounded-xl p-4 hover:scale-[1.01] transition-all duration-300 cursor-pointer border border-white/20 hover:border-white/40 group"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <UserX className="w-4 h-4 text-red-500" />
                <div>
                  <span className="font-medium text-foreground">{absentee.name}</span>
                  <span className="text-sm text-foreground/70 ml-2">({absentee.department})</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(absentee.status)}`}>
                  {absentee.status}
                </span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(absentee.type)}`}>
                  {absentee.type}
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between text-sm text-foreground/70">
              <div className="flex items-center gap-4">
                <span>Reason: {absentee.reason}</span>
                <span>Duration: {absentee.startDate} - {absentee.endDate}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Absenteeism Trend Chart */}
      <div className="mt-6 pt-4 border-t border-white/20">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-sm font-semibold text-foreground/80">Absenteeism Trend (Last 7 Days)</h4>
          <span className="text-xs text-foreground/60">Daily attendance rate</span>
        </div>
        
        <div className="h-32 flex items-end justify-between gap-2">
          {[
            { day: 'Mon', rate: 92, absent: 8 },
            { day: 'Tue', rate: 88, absent: 12 },
            { day: 'Wed', rate: 95, absent: 5 },
            { day: 'Thu', rate: 89, absent: 11 },
            { day: 'Fri', rate: 87, absent: 13 },
            { day: 'Sat', rate: 94, absent: 6 },
            { day: 'Sun', rate: 96, absent: 4 }
          ].map((data, index) => (
            <div key={index} className="flex flex-col items-center flex-1">
              <div className="w-full flex flex-col gap-1 mb-2">
                <div 
                  className="w-full bg-green-500/60 rounded-t-sm transition-all duration-1000 hover:bg-green-500/80 cursor-pointer"
                  style={{ height: `${data.rate}%` }}
                  title={`Attendance: ${data.rate}%`}
                />
                <div 
                  className="w-full bg-red-500/60 rounded-b-sm transition-all duration-1000 hover:bg-red-500/80 cursor-pointer"
                  style={{ height: `${data.absent}%` }}
                  title={`Absent: ${data.absent}`}
                />
              </div>
              <span className="text-xs text-foreground/70">{data.day}</span>
            </div>
          ))}
        </div>
        
        <div className="flex items-center justify-center gap-4 mt-3 text-xs text-foreground/70">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-green-500/60 rounded-sm"></div>
            <span>Present</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-red-500/60 rounded-sm"></div>
            <span>Absent</span>
          </div>
        </div>
      </div>

      {/* Department-wise Absenteeism */}
      <div className="mt-6 pt-4 border-t border-white/20">
        <h4 className="text-sm font-semibold text-foreground/80 mb-3">Department-wise Absenteeism</h4>
        <div className="space-y-2">
          {[
            { department: 'Engineering', absent: 3, total: 145, rate: 98 },
            { department: 'Marketing', absent: 2, total: 78, rate: 97 },
            { department: 'Sales', absent: 1, total: 92, rate: 99 },
            { department: 'HR', absent: 0, total: 45, rate: 100 },
            { department: 'Finance', absent: 1, total: 38, rate: 97 }
          ].map((dept, index) => (
            <div key={index} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-foreground">{dept.department}</span>
                <span className="text-xs text-foreground/70">{dept.absent}/{dept.total}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-20 bg-black/10 rounded-full h-2">
                  <div 
                    className="h-2 rounded-full bg-green-500 transition-all duration-1000"
                    style={{ width: `${dept.rate}%` }}
                  />
                </div>
                <span className="text-xs text-foreground/70 w-8">{dept.rate}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-white/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 text-sm text-foreground/70">
            <span>Total Present: <span className="font-semibold text-green-500">{presentToday}</span></span>
            <span>Total Absent: <span className="font-semibold text-red-500">{absentToday}</span></span>
          </div>
          <button className="text-primary hover:text-primary/80 text-sm font-medium transition-colors">
            View Detailed Report →
          </button>
        </div>
      </div>
    </div>
  );
};

export default AbsenteeismCard;
