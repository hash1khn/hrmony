"use client";

import React from 'react';
import { Ticket, AlertTriangle, CheckCircle, Clock, TrendingUp, Users } from 'lucide-react';

interface TicketData {
  id: string;
  title: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Open' | 'In Progress' | 'Resolved' | 'Closed';
  assignee: string;
  createdDate: string;
  category: string;
}

const TicketsCard: React.FC = () => {
  const tickets: TicketData[] = [
    {
      id: 'T-001',
      title: 'System Performance Issue',
      priority: 'High',
      status: 'In Progress',
      assignee: 'John Smith',
      createdDate: '2 hours ago',
      category: 'Technical'
    },
    {
      id: 'T-002',
      title: 'Leave Request Approval',
      priority: 'Medium',
      status: 'Open',
      assignee: 'Sarah Johnson',
      createdDate: '1 day ago',
      category: 'HR'
    },
    {
      id: 'T-003',
      title: 'Payroll Calculation Error',
      priority: 'High',
      status: 'Resolved',
      assignee: 'Mike Davis',
      createdDate: '3 days ago',
      category: 'Finance'
    },
    {
      id: 'T-004',
      title: 'Access Permission Request',
      priority: 'Low',
      status: 'Open',
      assignee: 'Lisa Wilson',
      createdDate: '2 days ago',
      category: 'IT'
    },
    {
      id: 'T-005',
      title: 'Training Schedule Conflict',
      priority: 'Medium',
      status: 'In Progress',
      assignee: 'Tom Brown',
      createdDate: '4 hours ago',
      category: 'Training'
    }
  ];

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'bg-red-500/20 text-red-600 border-red-500/30';
      case 'Medium': return 'bg-yellow-500/20 text-yellow-600 border-yellow-500/30';
      case 'Low': return 'bg-green-500/20 text-green-600 border-green-500/30';
      default: return 'bg-gray-500/20 text-gray-600 border-gray-500/30';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Open': return 'bg-blue-500/20 text-blue-600';
      case 'In Progress': return 'bg-yellow-500/20 text-yellow-600';
      case 'Resolved': return 'bg-green-500/20 text-green-600';
      case 'Closed': return 'bg-gray-500/20 text-gray-600';
      default: return 'bg-gray-500/20 text-gray-600';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Open': return <AlertTriangle className="w-4 h-4" />;
      case 'In Progress': return <Clock className="w-4 h-4" />;
      case 'Resolved': return <CheckCircle className="w-4 h-4" />;
      case 'Closed': return <CheckCircle className="w-4 h-4" />;
      default: return <AlertTriangle className="w-4 h-4" />;
    }
  };

  // Calculate ticket statistics
  const totalTickets = tickets.length;
  const openTickets = tickets.filter(t => t.status === 'Open').length;
  const inProgressTickets = tickets.filter(t => t.status === 'In Progress').length;
  const resolvedTickets = tickets.filter(t => t.status === 'Resolved').length;
  const highPriorityTickets = tickets.filter(t => t.priority === 'High').length;

  return (
    <div className="frosted-glass rounded-3xl p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-lg font-semibold text-foreground tracking-wide">Support Tickets</h3>
          <p className="text-sm text-foreground/70 mt-1">Ticket management and resolution tracking</p>
        </div>
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-primary" />
          <span className="text-sm font-medium text-foreground">-8% this week</span>
        </div>
      </div>

      {/* Ticket Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="frosted-glass rounded-xl p-3 text-center">
          <div className="text-2xl font-bold text-foreground">{totalTickets}</div>
          <div className="text-xs text-foreground/70">Total Tickets</div>
        </div>
        <div className="frosted-glass rounded-xl p-3 text-center">
          <div className="text-2xl font-bold text-red-500">{openTickets}</div>
          <div className="text-xs text-foreground/70">Open</div>
        </div>
        <div className="frosted-glass rounded-xl p-3 text-center">
          <div className="text-2xl font-bold text-yellow-500">{inProgressTickets}</div>
          <div className="text-xs text-foreground/70">In Progress</div>
        </div>
        <div className="frosted-glass rounded-xl p-3 text-center">
          <div className="text-2xl font-bold text-green-500">{resolvedTickets}</div>
          <div className="text-xs text-foreground/70">Resolved</div>
        </div>
      </div>

      {/* Recent Tickets */}
      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-foreground/80 mb-3">Recent Tickets</h4>
        {tickets.slice(0, 4).map((ticket) => (
          <div
            key={ticket.id}
            className="frosted-glass rounded-xl p-4 hover:scale-[1.01] transition-all duration-300 cursor-pointer border border-white/20 hover:border-white/40 group"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Ticket className="w-4 h-4 text-primary" />
                <span className="font-medium text-foreground">{ticket.id}</span>
                <span className="text-sm text-foreground/70">{ticket.title}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getPriorityColor(ticket.priority)}`}>
                  {ticket.priority}
                </span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${getStatusColor(ticket.status)}`}>
                  {getStatusIcon(ticket.status)}
                  {ticket.status}
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between text-sm text-foreground/70">
              <div className="flex items-center gap-4">
                <span>Category: {ticket.category}</span>
                <span>Assignee: {ticket.assignee}</span>
              </div>
              <span>{ticket.createdDate}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Ticket Trend Chart */}
      <div className="mt-6 pt-4 border-t border-white/20">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-sm font-semibold text-foreground/80">Ticket Resolution Trend</h4>
          <span className="text-xs text-foreground/60">Last 7 days</span>
        </div>
        
        <div className="h-32 flex items-end justify-between gap-2">
          {[
            { day: 'Mon', resolved: 8, created: 5 },
            { day: 'Tue', resolved: 12, created: 7 },
            { day: 'Wed', resolved: 6, created: 9 },
            { day: 'Thu', resolved: 15, created: 4 },
            { day: 'Fri', resolved: 10, created: 6 },
            { day: 'Sat', resolved: 4, created: 2 },
            { day: 'Sun', resolved: 3, created: 1 }
          ].map((data, index) => (
            <div key={index} className="flex flex-col items-center flex-1">
              <div className="w-full flex flex-col gap-1 mb-2">
                <div 
                  className="w-full bg-green-500/60 rounded-t-sm transition-all duration-1000 hover:bg-green-500/80 cursor-pointer"
                  style={{ height: `${(data.resolved / 15) * 100}%` }}
                  title={`Resolved: ${data.resolved}`}
                />
                <div 
                  className="w-full bg-red-500/60 rounded-b-sm transition-all duration-1000 hover:bg-red-500/80 cursor-pointer"
                  style={{ height: `${(data.created / 9) * 100}%` }}
                  title={`Created: ${data.created}`}
                />
              </div>
              <span className="text-xs text-foreground/70">{data.day}</span>
            </div>
          ))}
        </div>
        
        <div className="flex items-center justify-center gap-4 mt-3 text-xs text-foreground/70">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-green-500/60 rounded-sm"></div>
            <span>Resolved</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-red-500/60 rounded-sm"></div>
            <span>Created</span>
          </div>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-white/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 text-sm text-foreground/70">
            <span>High Priority: <span className="font-semibold text-red-500">{highPriorityTickets}</span></span>
            <span>Avg Resolution: <span className="font-semibold text-foreground">2.3 days</span></span>
          </div>
          <button className="text-primary hover:text-primary/80 text-sm font-medium transition-colors">
            View All Tickets →
          </button>
        </div>
      </div>
    </div>
  );
};

export default TicketsCard;
