"use client";

import { Bell, Settings, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { usePathname } from "next/navigation";

const DashboardHeader = () => {
  const pathname = usePathname();

  const navItems = [
    "Dashboard",
    "Organization",
    "HR Managers",
    "Employees",
    "Approvals",
    "Reports",
    "Audit Log",
  ];

  const routeMap: Record<string, string> = {
    Dashboard: "/admin",
    Organization: "/admin/organization",
    "HR Managers": "/admin/hr-management",
    Employees: "/admin/employees",
    Approvals: "/admin/approvals",
    Reports: "/admin/reports",
    "Audit Log": "/admin/audit-log",
  };

  return (
    <header className="w-full px-8 py-6 flex items-center justify-between">
      {/* Left Section - Logo Only */}
      <div className="flex items-center">
        <div className="px-4 py-2 border border-primary rounded-lg transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-primary/20">
          <h1 className="text-lg font-semibold">HRMony</h1>
        </div>
      </div>

      {/* Right Section - Navigation and Settings */}
      <div className="flex items-center gap-6">
        {/* Navigation Container */}
        <div className="bg-muted/20 backdrop-blur-sm border border-white/20 rounded-full px-3 py-1 flex items-center gap-1 shadow-lg">
          {navItems.map((item) => {
            const isActive = pathname === routeMap[item];
            return (
              <Link
                key={item}
                href={routeMap[item] || "/admin/dashboard"}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 hover:scale-105 border ${
                  isActive
                    ? "bg-primary text-primary-foreground shadow-sm border-primary/20"
                    : "text-foreground/70 hover:text-foreground hover:bg-background/50 border-transparent hover:border-white/20"
                }`}
              >
                {item}
              </Link>
            );
          })}
        </div>

        {/* Settings and Notifications */}
        <div className="flex items-center gap-3">
          {/* Settings Button */}
          <Button
            variant="ghost"
            className="bg-muted/20 backdrop-blur-sm border border-white/20 hover:bg-muted/30 text-foreground rounded-full px-4 py-2 h-auto shadow-lg text-sm font-medium transition-all duration-300 hover:scale-105"
          >
            <Settings className="h-4 w-4 mr-2" />
            <span>Setting</span>
          </Button>

          {/* Bell Icon with Notification */}
          <div className="relative">
            <Button
              variant="ghost"
              size="icon"
              className="bg-muted/20 backdrop-blur-sm border border-white/20 hover:bg-muted/30 text-foreground rounded-full w-10 h-10 shadow-lg transition-all duration-300 hover:scale-110"
            >
              <Bell className="h-5 w-5" />
            </Button>
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-primary rounded-full border-2 border-background"></div>
          </div>

          {/* User Profile */}
          <Button
            variant="ghost"
            size="icon"
            className="bg-muted/20 backdrop-blur-sm border border-white/20 hover:bg-muted/30 text-foreground rounded-full w-10 h-10 shadow-lg"
          >
            <User className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </header>
  );
};

export default DashboardHeader;
