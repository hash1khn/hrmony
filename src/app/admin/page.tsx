import React from "react";
import KPIGrid from "@/components/KPIGrid";
import CalendarCard from "@/components/CalendarCard";
import WelcomeBanner from "@/components/WelcomeBanner";
import ProfileCard from "@/components/ProfileCard";
import KPICard from "@/components/KPICard";
import AnnouncementsCard from "@/components/AnnouncementsCard";

export default function AdminDashboard() {
  return (
    <div className="min-h-screen p-0">
      <div className="space-y-8">
        {/* Welcome and KPI Summary */}
        <div className="mb-8">
          <WelcomeBanner />
        </div>
        <KPIGrid />

        {/* Main grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: announcements and department overview */}
          <div className="lg:col-span-2 space-y-8">
            <AnnouncementsCard />
            <DepartmentOverview />
          </div>

          {/* Right: calendar */}
          <div className="space-y-8">
            <CalendarCard />
          </div>
        </div>

        {/* Footer */}
        <div className="frosted-glass rounded-3xl p-6 text-center">
          <p className="text-sm text-foreground/70">HRMony v1.0 • © 2024 HRMony. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
}

// Department Overview Component
function DepartmentOverview() {
  return (
    <div className="frosted-glass rounded-3xl p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-lg font-semibold text-foreground tracking-wide">Department Overview</h3>
          <p className="text-sm text-foreground/70 mt-1">Department performance metrics and statistics</p>
        </div>
        <button className="text-sm text-secondary hover:text-secondary/80 transition-colors bg-secondary/10 px-4 py-2 rounded-full border border-secondary/20 font-medium">
          View All →
        </button>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/20">
              <th className="text-left py-4 text-sm font-semibold text-foreground/80 tracking-wide">Department</th>
              <th className="text-left py-4 text-sm font-semibold text-foreground/80 tracking-wide">Employees</th>
              <th className="text-left py-4 text-sm font-semibold text-foreground/80 tracking-wide">Active Leaves</th>
              <th className="text-left py-4 text-sm font-semibold text-foreground/80 tracking-wide">Attendance</th>
              <th className="text-left py-4 text-sm font-semibold text-foreground/80 tracking-wide">Performance</th>
            </tr>
          </thead>
          <tbody>
            {[
              { name: "Engineering", employees: 45, leaves: 3, attendance: 94, performance: "Excellent", status: "bg-green-500/20 text-green-700" },
              { name: "Marketing", employees: 28, leaves: 2, attendance: 91, performance: "Good", status: "bg-blue-500/20 text-blue-700" },
              { name: "Sales", employees: 32, leaves: 4, attendance: 88, performance: "Good", status: "bg-blue-500/20 text-blue-700" },
              { name: "Human Resources", employees: 12, leaves: 1, attendance: 96, performance: "Excellent", status: "bg-green-500/20 text-green-700" },
              { name: "Finance", employees: 18, leaves: 2, attendance: 93, performance: "Good", status: "bg-blue-500/20 text-blue-700" },
              { name: "Operations", employees: 25, leaves: 3, attendance: 89, performance: "Average", status: "bg-yellow-500/20 text-yellow-700" }
            ].map((dept, index) => (
              <tr key={index} className="border-b border-white/10 hover:bg-white/5 transition-colors duration-200">
                <td className="py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-primary rounded-full"></div>
                    <span className="text-sm font-medium text-foreground">{dept.name}</span>
                  </div>
                </td>
                <td className="py-4">
                  <span className="text-sm font-light text-foreground">{dept.employees}</span>
                </td>
                <td className="py-4">
                  <span className="text-sm font-light text-foreground">{dept.leaves}</span>
                </td>
                <td className="py-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-light text-foreground">{dept.attendance}%</span>
                    <div className="w-16 bg-black/10 rounded-full h-1.5">
                      <div 
                        className="h-1.5 rounded-full bg-primary transition-all duration-500"
                        style={{ width: `${dept.attendance}%` }}
                      />
                    </div>
                  </div>
                </td>
                <td className="py-4">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${dept.status}`}>
                    {dept.performance}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
