"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Ticket, Clock, CheckCircle, AlertTriangle, User, BarChart3 } from "lucide-react";

const TicketManagement = () => {
  // Sample ticket data
  const tickets = {
    open: [
      {
        id: 1,
        title: "Payroll system login issue",
        category: "Payroll",
        priority: "High",
        assignee: "John Smith",
        created: "2024-01-14",
        description: "Unable to access payroll system after password reset"
      },
      {
        id: 2,
        title: "Laptop hardware problem",
        category: "IT",
        priority: "Medium",
        assignee: "Sarah Johnson",
        created: "2024-01-13",
        description: "Laptop screen flickering and keyboard not responding"
      },
      {
        id: 3,
        title: "Leave policy clarification",
        category: "HR Policy",
        priority: "Low",
        assignee: "Mike Wilson",
        created: "2024-01-12",
        description: "Need clarification on new leave policy implementation"
      }
    ],
    inProgress: [
      {
        id: 4,
        title: "Email server configuration",
        category: "IT",
        priority: "High",
        assignee: "David Brown",
        created: "2024-01-11",
        description: "Setting up new email server for the department"
      },
      {
        id: 5,
        title: "Benefits enrollment issue",
        category: "HR Policy",
        priority: "Medium",
        assignee: "Emily Davis",
        created: "2024-01-10",
        description: "Employee unable to enroll in health benefits"
      }
    ]
  };

  // Sample stats data
  const stats = {
    avgResolutionTime: "2.3 days",
    totalTickets: 7,
    openTickets: 3,
    inProgressTickets: 2,
    resolvedTickets: 2
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "High":
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100"><AlertTriangle className="w-3 h-3 mr-1" />High</Badge>;
      case "Medium":
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100"><Clock className="w-3 h-3 mr-1" />Medium</Badge>;
      case "Low":
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100"><CheckCircle className="w-3 h-3 mr-1" />Low</Badge>;
      default:
        return <Badge variant="secondary">{priority}</Badge>;
    }
  };

  const getCategoryBadge = (category: string) => {
    const colors = {
      "IT": "bg-blue-100 text-blue-800",
      "Payroll": "bg-green-100 text-green-800",
      "HR Policy": "bg-purple-100 text-purple-800"
    };
    return <Badge className={`${colors[category as keyof typeof colors]} hover:${colors[category as keyof typeof colors]}`}>{category}</Badge>;
  };

  return (
    <div className="space-y-4">
      {/* Ticket Stats - Compact */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="p-3 frosted-glass hover:shadow-xl transition-all duration-300 rounded-2xl">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-blue-100 rounded-lg">
              <Ticket className="w-4 h-4 text-blue-600" />
            </div>
            <div>
              <p className="text-xs text-gray-600">Total</p>
              <p className="text-lg font-bold text-gray-900">{stats.totalTickets}</p>
            </div>
          </div>
        </Card>
        <Card className="p-3 frosted-glass hover:shadow-xl transition-all duration-300 rounded-2xl">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-green-100 rounded-lg">
              <CheckCircle className="w-4 h-4 text-green-600" />
            </div>
            <div>
              <p className="text-xs text-gray-600">Resolved</p>
              <p className="text-lg font-bold text-gray-900">{stats.resolvedTickets}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Active Tickets - Compact */}
      <Card className="frosted-glass hover:shadow-xl transition-all duration-300 rounded-2xl">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Ticket className="w-4 h-4" />
            Active Tickets
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-2">
            {tickets.open.slice(0, 3).map((ticket) => (
              <div key={ticket.id} className="p-3 bg-red-50/50 border-l-4 border-l-red-500 rounded-lg">
                <div className="flex justify-between items-start mb-1">
                  <h4 className="font-medium text-sm text-gray-900">{ticket.title}</h4>
                  {getPriorityBadge(ticket.priority)}
                </div>
                <div className="flex items-center gap-2 mb-1">
                  {getCategoryBadge(ticket.category)}
                  <span className="text-xs text-gray-500">#{ticket.id}</span>
                </div>
                <p className="text-xs text-gray-600 mb-1 truncate">{ticket.description}</p>
                <div className="flex justify-between items-center text-xs text-gray-500">
                  <div className="flex items-center gap-1">
                    <User className="w-3 h-3" />
                    {ticket.assignee}
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {ticket.created}
                  </div>
                </div>
              </div>
            ))}
            
            {/* Resolution Time - Compact */}
            <div className="p-3 bg-gray-50/50 rounded-lg">
              <div className="text-center">
                <div className="text-lg font-bold text-gray-900 mb-1">{stats.avgResolutionTime}</div>
                <p className="text-xs text-gray-600">Avg Resolution Time</p>
              </div>
            </div>

            <div className="text-center pt-2">
              <Button variant="outline" size="sm" className="text-xs">
                Manage All Tickets
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TicketManagement;