"use client";

import React from 'react';
import { Calendar, UserCheck, Clock, TrendingUp, Users, AlertCircle } from 'lucide-react';

interface LeaveData {
  id: string;
  name: string;
  department: string;
  leaveType: 'Annual' | 'Sick' | 'Personal' | 'Maternity' | 'Paternity';
  startDate: string;
  endDate: string;
  days: number;
  status: 'Approved' | 'Pending' | 'Rejected';
  reason: string;
}

const LeaveTrendCard: React.FC = () => {
  const peopleOnLeave: LeaveData[] = [
    {
      id: '1',
      name: 'Alice Johnson',
      department: 'Engineering',
      leaveType: 'Annual',
      startDate: 'Dec 20, 2024',
      endDate: 'Dec 27, 2024',
      days: 7,
      status: 'Approved',
      reason: 'Holiday vacation'
    },
    {
      id: '2',
      name: 'Bob Smith',
      department: 'Marketing',
      leaveType: 'Sick',
      startDate: 'Dec 18, 2024',
      endDate: 'Dec 20, 2024',
      days: 3,
      status: 'Approved',
      reason: 'Flu symptoms'
    },
    {
      id: '3',
      name: 'Carol Davis',
      department: 'HR',
      leaveType: 'Maternity',
      startDate: 'Dec 15, 2024',
      endDate: 'Mar 15, 2025',
      days: 90,
      status: 'Approved',
      reason: 'Maternity leave'
    },
    {
      id: '4',
      name: 'David Wilson',
      department: 'Sales',
      leaveType: 'Personal',
      startDate: 'Dec 22, 2024',
      endDate: 'Dec 23, 2024',
      days: 2,
      status: 'Pending',
      reason: 'Family emergency'
    },
    {
      id: '5',
      name: 'Emma Brown',
      department: 'Finance',
      leaveType: 'Annual',
      startDate: 'Dec 25, 2024',
      endDate: 'Jan 2, 2025',
      days: 9,
      status: 'Approved',
      reason: 'Year-end vacation'
    }
  ];

  const getLeaveTypeColor = (type: string) => {
    switch (type) {
      case 'Annual': return 'bg-blue-500/20 text-blue-600 border-blue-500/30';
      case 'Sick': return 'bg-red-500/20 text-red-600 border-red-500/30';
      case 'Personal': return 'bg-purple-500/20 text-purple-600 border-purple-500/30';
      case 'Maternity': return 'bg-pink-500/20 text-pink-600 border-pink-500/30';
      case 'Paternity': return 'bg-green-500/20 text-green-600 border-green-500/30';
      default: return 'bg-gray-500/20 text-gray-600 border-gray-500/30';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Approved': return 'bg-green-500/20 text-green-600';
      case 'Pending': return 'bg-yellow-500/20 text-yellow-600';
      case 'Rejected': return 'bg-red-500/20 text-red-600';
      default: return 'bg-gray-500/20 text-gray-600';
    }
  };

  // Calculate leave statistics
  const totalOnLeave = peopleOnLeave.filter(l => l.status === 'Approved').length;
  const pendingLeaves = peopleOnLeave.filter(l => l.status === 'Pending').length;
  const totalLeaveDays = peopleOnLeave
    .filter(l => l.status === 'Approved')
    .reduce((sum, l) => sum + l.days, 0);
  const averageLeaveDays = totalOnLeave > 0 ? Math.round(totalLeaveDays / totalOnLeave) : 0;

  return (
    <div className="frosted-glass rounded-3xl p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-lg font-semibold text-foreground tracking-wide">Leave Management</h3>
          <p className="text-sm text-foreground/70 mt-1">Current leaves and trend analysis</p>
        </div>
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-primary" />
          <span className="text-sm font-medium text-foreground">+15% this month</span>
        </div>
      </div>

      {/* Leave Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="frosted-glass rounded-xl p-3 text-center">
          <div className="text-2xl font-bold text-primary">{totalOnLeave}</div>
          <div className="text-xs text-foreground/70">On Leave</div>
        </div>
        <div className="frosted-glass rounded-xl p-3 text-center">
          <div className="text-2xl font-bold text-yellow-500">{pendingLeaves}</div>
          <div className="text-xs text-foreground/70">Pending</div>
        </div>
        <div className="frosted-glass rounded-xl p-3 text-center">
          <div className="text-2xl font-bold text-blue-500">{totalLeaveDays}</div>
          <div className="text-xs text-foreground/70">Total Days</div>
        </div>
        <div className="frosted-glass rounded-xl p-3 text-center">
          <div className="text-2xl font-bold text-green-500">{averageLeaveDays}</div>
          <div className="text-xs text-foreground/70">Avg Days</div>
        </div>
      </div>

      {/* People Currently on Leave */}
      <div className="space-y-3 mb-6">
        <h4 className="text-sm font-semibold text-foreground/80 mb-3">People Currently on Leave</h4>
        {peopleOnLeave.filter(l => l.status === 'Approved').map((leave) => (
          <div
            key={leave.id}
            className="frosted-glass rounded-xl p-4 hover:scale-[1.01] transition-all duration-300 cursor-pointer border border-white/20 hover:border-white/40 group"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <UserCheck className="w-4 h-4 text-primary" />
                <div>
                  <span className="font-medium text-foreground">{leave.name}</span>
                  <span className="text-sm text-foreground/70 ml-2">({leave.department})</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getLeaveTypeColor(leave.leaveType)}`}>
                  {leave.leaveType}
                </span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(leave.status)}`}>
                  {leave.status}
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between text-sm text-foreground/70">
              <div className="flex items-center gap-4">
                <span>Duration: {leave.startDate} - {leave.endDate}</span>
                <span>Days: {leave.days}</span>
                <span>Reason: {leave.reason}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pending Leave Requests */}
      {pendingLeaves > 0 && (
        <div className="space-y-3 mb-6">
          <h4 className="text-sm font-semibold text-foreground/80 mb-3">Pending Leave Requests</h4>
          {peopleOnLeave.filter(l => l.status === 'Pending').map((leave) => (
            <div
              key={leave.id}
              className="frosted-glass rounded-xl p-4 hover:scale-[1.01] transition-all duration-300 cursor-pointer border border-yellow-500/30 hover:border-yellow-500/50 group"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <AlertCircle className="w-4 h-4 text-yellow-500" />
                  <div>
                    <span className="font-medium text-foreground">{leave.name}</span>
                    <span className="text-sm text-foreground/70 ml-2">({leave.department})</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getLeaveTypeColor(leave.leaveType)}`}>
                    {leave.leaveType}
                  </span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(leave.status)}`}>
                    {leave.status}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between text-sm text-foreground/70">
                <div className="flex items-center gap-4">
                  <span>Duration: {leave.startDate} - {leave.endDate}</span>
                  <span>Days: {leave.days}</span>
                  <span>Reason: {leave.reason}</span>
                </div>
                <button className="text-primary hover:text-primary/80 text-xs font-medium transition-colors">
                  Review →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Leave Trend Chart */}
      <div className="mt-6 pt-4 border-t border-white/20">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-sm font-semibold text-foreground/80">Leave Trend (Last 6 Months)</h4>
          <span className="text-xs text-foreground/60">Monthly leave days</span>
        </div>
        
        <div className="h-32 flex items-end justify-between gap-2">
          {[
            { month: 'Jul', days: 45, people: 8 },
            { month: 'Aug', days: 52, people: 9 },
            { month: 'Sep', days: 38, people: 6 },
            { month: 'Oct', days: 61, people: 11 },
            { month: 'Nov', days: 48, people: 8 },
            { month: 'Dec', days: 35, people: 6 }
          ].map((data, index) => (
            <div key={index} className="flex flex-col items-center flex-1">
              <div className="w-full flex flex-col gap-1 mb-2">
                <div 
                  className="w-full bg-primary/60 rounded-t-sm transition-all duration-1000 hover:bg-primary/80 cursor-pointer"
                  style={{ height: `${(data.days / 70) * 100}%` }}
                  title={`Leave Days: ${data.days}`}
                />
                <div 
                  className="w-full bg-secondary/60 rounded-b-sm transition-all duration-1000 hover:bg-secondary/80 cursor-pointer"
                  style={{ height: `${(data.people / 15) * 100}%` }}
                  title={`People: ${data.people}`}
                />
              </div>
              <span className="text-xs text-foreground/70">{data.month}</span>
            </div>
          ))}
        </div>
        
        <div className="flex items-center justify-center gap-4 mt-3 text-xs text-foreground/70">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-primary/60 rounded-sm"></div>
            <span>Leave Days</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-secondary/60 rounded-sm"></div>
            <span>People on Leave</span>
          </div>
        </div>
      </div>

      {/* Leave Type Distribution */}
      <div className="mt-6 pt-4 border-t border-white/20">
        <h4 className="text-sm font-semibold text-foreground/80 mb-3">Leave Type Distribution</h4>
        <div className="space-y-2">
          {[
            { type: 'Annual', count: 12, percentage: 40, color: 'bg-blue-500' },
            { type: 'Sick', count: 8, percentage: 27, color: 'bg-red-500' },
            { type: 'Personal', count: 5, percentage: 17, color: 'bg-purple-500' },
            { type: 'Maternity', count: 3, percentage: 10, color: 'bg-pink-500' },
            { type: 'Paternity', count: 2, percentage: 6, color: 'bg-green-500' }
          ].map((leaveType, index) => (
            <div key={index} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-foreground">{leaveType.type}</span>
                <span className="text-xs text-foreground/70">{leaveType.count} requests</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-20 bg-black/10 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${leaveType.color} transition-all duration-1000`}
                    style={{ width: `${leaveType.percentage}%` }}
                  />
                </div>
                <span className="text-xs text-foreground/70 w-8">{leaveType.percentage}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-white/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 text-sm text-foreground/70">
            <span>Total Leave Days: <span className="font-semibold text-primary">{totalLeaveDays}</span></span>
            <span>Pending Requests: <span className="font-semibold text-yellow-500">{pendingLeaves}</span></span>
          </div>
          <button className="text-primary hover:text-primary/80 text-sm font-medium transition-colors">
            Manage Leaves →
          </button>
        </div>
      </div>
    </div>
  );
};

export default LeaveTrendCard;
