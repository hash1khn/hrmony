"use client";

// components/AdvancedMetrics.tsx
import React from 'react';

const AdvancedMetrics: React.FC = () => {
  const employmentLevels = [
    { type: 'Permanent', percentage: 60, color: 'bg-secondary' },
    { type: 'Contract', percentage: 25, color: 'bg-chart-1' },
    { type: 'Probation', percentage: 15, color: 'bg-amber-400' }
  ];

  const attendanceBreakdown = [
    { type: 'Low-Time', value: '15%', color: 'bg-amber-400' },
    { type: 'Late Attend', value: '12%', color: 'bg-orange-400' },
    { type: 'Absent', value: '8%', color: 'bg-red-400' }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
      {/* Attendance Rate Card */}
      <div className="glass rounded-2xl p-6 lg:col-span-1">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-foreground mb-2">Attendance Rate</h3>
          <p className="text-sm text-muted-foreground">Total attendance rate this month</p>
        </div>
        
        {/* Circular Progress */}
        <div className="relative w-32 h-32 mx-auto mb-6">
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-3xl font-bold text-foreground">65%</span>
          </div>
          <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="40"
              stroke="currentColor"
              strokeWidth="8"
              fill="none"
              className="text-muted"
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
              className="text-secondary"
              strokeLinecap="round"
            />
          </svg>
        </div>

        {/* Attendance Breakdown */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-foreground">Attendance Breakdown</h4>
          {attendanceBreakdown.map((item, index) => (
            <div key={index} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 ${item.color} rounded-full`}></div>
                <span className="text-sm text-foreground">{item.type}</span>
              </div>
              <span className="text-sm font-medium text-foreground">{item.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Average KPI Score */}
      <div className="glass rounded-2xl p-6 lg:col-span-1">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h3 className="text-lg font-semibold text-foreground">Average KPI Score</h3>
            <p className="text-2xl font-bold text-foreground mt-2">70.67%</p>
          </div>
          <div className="text-right">
            <span className="text-sm text-muted-foreground">August 2004</span>
            <div className="text-xs px-2 py-1 bg-chart-1/20 text-chart-1 rounded-full mt-1">
              +5.2%
            </div>
          </div>
        </div>

        {/* Mini Line Chart */}
        <div className="h-32 bg-gradient-to-br from-muted to-muted/50 rounded-xl border border-border p-4">
          <div className="flex items-end justify-between h-full">
            {['Jun', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((month, index) => (
              <div key={month} className="flex flex-col items-center">
                <div 
                  className="w-2 bg-secondary rounded-t-sm transition-all duration-300 hover:bg-secondary/80"
                  style={{ height: `${30 + Math.random() * 50}%` }}
                ></div>
                <span className="text-xs text-muted-foreground mt-1">{month}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Employment Levels */}
      <div className="glass rounded-2xl p-6 lg:col-span-1">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h3 className="text-lg font-semibold text-foreground">Employment Levels</h3>
            <p className="text-sm text-muted-foreground">534 Total employees</p>
          </div>
          <div className="text-right">
            <span className="text-sm font-medium text-foreground">10 people</span>
            <p className="text-xs text-muted-foreground">Interviews</p>
          </div>
        </div>

        {/* Progress Bars */}
        <div className="space-y-4">
          {employmentLevels.map((level, index) => (
            <div key={index} className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-foreground font-medium">{level.type}</span>
                <span className="text-sm text-muted-foreground">{level.percentage}%</span>
              </div>
              <div className="w-full bg-muted rounded-full h-3">
                <div 
                  className={`h-3 rounded-full ${level.color} transition-all duration-500`}
                  style={{ width: `${level.percentage}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdvancedMetrics;