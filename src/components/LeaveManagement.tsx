"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, Clock, User, CheckCircle, XCircle, AlertTriangle, FileText, Ticket } from "lucide-react";
import { useTheme } from "@/hooks/useTheme";

const LeaveManagement = () => {
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = useState("pending");

  // Sample data for pending approvals
  const pendingLeaves = [
    {
      id: 1,
      employee: "John Smith",
      department: "Engineering",
      type: "Sick Leave",
      startDate: "2024-01-15",
      endDate: "2024-01-17",
      days: 3,
      reason: "Flu symptoms",
      appliedDate: "2024-01-14",
      status: "Pending"
    },
    {
      id: 2,
      employee: "Sarah Johnson",
      department: "Marketing",
      type: "Vacation",
      startDate: "2024-01-20",
      endDate: "2024-01-25",
      days: 5,
      reason: "Family vacation",
      appliedDate: "2024-01-10",
      status: "Pending"
    },
    {
      id: 3,
      employee: "Mike Wilson",
      department: "Sales",
      type: "Personal Leave",
      startDate: "2024-01-18",
      endDate: "2024-01-18",
      days: 1,
      reason: "Personal appointment",
      appliedDate: "2024-01-15",
      status: "Pending"
    }
  ];

  // Sample data for approved leaves (current month)
  const approvedLeaves = [
    {
      id: 4,
      employee: "Emily Davis",
      department: "HR",
      type: "Vacation",
      startDate: "2024-01-05",
      endDate: "2024-01-10",
      days: 5,
      approvedDate: "2024-01-02",
      status: "Approved"
    },
    {
      id: 5,
      employee: "David Brown",
      department: "Finance",
      type: "Sick Leave",
      startDate: "2024-01-08",
      endDate: "2024-01-09",
      days: 2,
      approvedDate: "2024-01-07",
      status: "Approved"
    }
  ];

  // Sample leave balance data
  const leaveBalances = [
    { employee: "John Smith", department: "Engineering", vacation: 15, sick: 8, personal: 3, used: { vacation: 5, sick: 2, personal: 1 } },
    { employee: "Sarah Johnson", department: "Marketing", vacation: 20, sick: 10, personal: 5, used: { vacation: 8, sick: 1, personal: 2 } },
    { employee: "Mike Wilson", department: "Sales", vacation: 18, sick: 8, personal: 4, used: { vacation: 3, sick: 0, personal: 1 } },
    { employee: "Emily Davis", department: "HR", vacation: 22, sick: 10, personal: 5, used: { vacation: 10, sick: 3, personal: 0 } },
    { employee: "David Brown", department: "Finance", vacation: 16, sick: 8, personal: 3, used: { vacation: 4, sick: 4, personal: 2 } }
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Pending":
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
      case "Approved":
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100"><CheckCircle className="w-3 h-3 mr-1" />Approved</Badge>;
      case "Rejected":
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100"><XCircle className="w-3 h-3 mr-1" />Rejected</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const handleApprove = (id: number) => {
    console.log(`Approving leave ${id}`);
    // Add approval logic here
  };

  const handleReject = (id: number) => {
    console.log(`Rejecting leave ${id}`);
    // Add rejection logic here
  };

  return (
    <div className="space-y-4">
      {/* Pending Approvals - Compact */}
      <Card className="frosted-glass hover:shadow-xl transition-all duration-300 rounded-2xl">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <AlertTriangle className="w-4 h-4" />
            Pending Leave Approvals
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-2">
            {pendingLeaves.slice(0, 3).map((leave) => (
              <div key={leave.id} className="p-3 border-l-4 border-l-yellow-500 bg-yellow-50/50 rounded-lg">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <User className="w-3 h-3 text-gray-600" />
                      <span className="font-medium text-sm text-gray-900">{leave.employee}</span>
                      <Badge variant="outline" className="text-xs">{leave.department}</Badge>
                    </div>
                    <div className="text-xs text-gray-600 mb-1">
                      {leave.type} • {leave.days} days • {leave.startDate}
                    </div>
                    <p className="text-xs text-gray-500 truncate">{leave.reason}</p>
                  </div>
                  <div className="flex flex-col gap-1 ml-3">
                    {getStatusBadge(leave.status)}
                    <div className="flex gap-1">
                      <Button 
                        size="sm" 
                        className="bg-green-600 hover:bg-green-700 text-xs px-2 py-1 h-6"
                        onClick={() => handleApprove(leave.id)}
                      >
                        <CheckCircle className="w-3 h-3" />
                      </Button>
                      <Button 
                        size="sm" 
                        variant="destructive"
                        className="text-xs px-2 py-1 h-6"
                        onClick={() => handleReject(leave.id)}
                      >
                        <XCircle className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            <div className="text-center pt-2">
              <Button variant="outline" size="sm" className="text-xs">
                View All ({pendingLeaves.length})
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default LeaveManagement;
