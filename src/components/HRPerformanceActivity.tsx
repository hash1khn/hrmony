"use client";

import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Trophy, Activity, Clock, CheckCircle, User, Calendar } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const HRPerformanceActivity: React.FC = () => {
  // Sample data for HR activity leaderboard
  const leaderboardData = [
    { name: 'Sarah Johnson', approvals: 45, employees: 12, tickets: 28, score: 95 },
    { name: 'Mike Chen', approvals: 38, employees: 8, tickets: 22, score: 88 },
    { name: 'Emily Davis', approvals: 42, employees: 15, tickets: 31, score: 92 },
    { name: 'David Wilson', approvals: 35, employees: 6, tickets: 18, score: 85 },
    { name: 'Lisa Brown', approvals: 40, employees: 10, tickets: 25, score: 90 }
  ];

  // Sample data for recent HR manager actions
  const recentActions = [
    {
      id: 1,
      manager: 'Sarah Johnson',
      action: 'Approved leave request',
      employee: 'John Smith',
      time: '2 minutes ago',
      status: 'completed',
      avatar: '/avatars/sarah.jpg'
    },
    {
      id: 2,
      manager: 'Mike Chen',
      action: 'Added new employee',
      employee: 'Alice Johnson',
      time: '15 minutes ago',
      status: 'completed',
      avatar: '/avatars/mike.jpg'
    },
    {
      id: 3,
      manager: 'Emily Davis',
      action: 'Updated department',
      employee: 'Bob Wilson',
      time: '1 hour ago',
      status: 'completed',
      avatar: '/avatars/emily.jpg'
    },
    {
      id: 4,
      manager: 'David Wilson',
      action: 'Processed payroll',
      employee: 'Team of 45',
      time: '2 hours ago',
      status: 'completed',
      avatar: '/avatars/david.jpg'
    },
    {
      id: 5,
      manager: 'Lisa Brown',
      action: 'Resolved ticket',
      employee: 'HR-2024-001',
      time: '3 hours ago',
      status: 'completed',
      avatar: '/avatars/lisa.jpg'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-500/20 border-green-500/30';
      case 'pending': return 'text-yellow-600 bg-yellow-500/20 border-yellow-500/30';
      case 'failed': return 'text-red-600 bg-red-500/20 border-red-500/30';
      default: return 'text-gray-600 bg-gray-500/20 border-gray-500/30';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-4 h-4" />;
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'failed': return <Activity className="w-4 h-4" />;
      default: return <Activity className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-8">
      <div className="frosted-glass rounded-3xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <Trophy className="w-6 h-6 text-primary" />
          <h2 className="text-xl font-semibold text-foreground">HR Manager Performance & Activity</h2>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* HR Activity Leaderboard */}
          <div>
            <div className="flex items-center gap-2 mb-6">
              <Trophy className="w-5 h-5 text-chart-1" />
              <h3 className="text-lg font-semibold text-foreground">Activity Leaderboard</h3>
            </div>
            
            <div className="space-y-4">
              {leaderboardData.map((manager, index) => (
                <div key={index} className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10 hover:border-white/20 transition-all duration-300">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/20 text-primary font-bold text-sm">
                      {index + 1}
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground">{manager.name}</h4>
                      <p className="text-sm text-foreground/70">
                        {manager.approvals} approvals • {manager.employees} employees • {manager.tickets} tickets
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-foreground">{manager.score}</div>
                    <div className="text-xs text-foreground/70">Score</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent HR Manager Actions */}
          <div>
            <div className="flex items-center gap-2 mb-6">
              <Activity className="w-5 h-5 text-chart-2" />
              <h3 className="text-lg font-semibold text-foreground">Recent Actions</h3>
            </div>
            
            <div className="space-y-3">
              {recentActions.map((action) => (
                <div key={action.id} className="flex items-center gap-4 p-3 bg-white/5 rounded-lg border border-white/10 hover:border-white/20 transition-all duration-300">
                  <Avatar className="w-10 h-10">
                    <AvatarImage src={action.avatar} alt={action.manager} />
                    <AvatarFallback className="bg-primary/20 text-primary">
                      {action.manager.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-foreground text-sm">{action.manager}</span>
                      <Badge className={`text-xs px-2 py-1 ${getStatusColor(action.status)}`}>
                        <span className="flex items-center gap-1">
                          {getStatusIcon(action.status)}
                          {action.status}
                        </span>
                      </Badge>
                    </div>
                    <p className="text-sm text-foreground/80 mb-1">
                      {action.action} - {action.employee}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-foreground/60">
                      <Clock className="w-3 h-3" />
                      {action.time}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Performance Metrics Chart */}
      <div className="frosted-glass rounded-3xl p-6">
        <div className="flex items-center gap-2 mb-6">
          <BarChart className="w-6 h-6 text-chart-1" />
          <h3 className="text-lg font-semibold text-foreground">HR Manager Performance Metrics</h3>
        </div>
        
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={leaderboardData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis 
                dataKey="name" 
                stroke="rgba(255,255,255,0.7)"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis 
                stroke="rgba(255,255,255,0.7)"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'rgba(0,0,0,0.8)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  borderRadius: '8px',
                  color: 'white'
                }}
              />
              <Bar dataKey="approvals" fill="#3b82f6" name="Approvals" radius={[4, 4, 0, 0]} />
              <Bar dataKey="employees" fill="#10b981" name="Employees Added" radius={[4, 4, 0, 0]} />
              <Bar dataKey="tickets" fill="#f59e0b" name="Tickets Resolved" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default HRPerformanceActivity;
