"use client";

import React, { useState } from "react";
import { Bell, Settings, User, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { usePathname } from "next/navigation";

const DashboardHeader = () => {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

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
    <>
      <header className="w-full px-4 py-4 flex items-center justify-between bg-background/80 backdrop-blur-sm border-b border-white/10">
        {/* Left Section - Logo */}
        <div className="flex items-center">
          <div className="px-3 py-2 border border-primary rounded-lg transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-primary/20">
            <h1 className="text-lg font-semibold">HRMony</h1>
          </div>
        </div>

        {/* Desktop Navigation - Hidden on Mobile */}
        <div className="hidden lg:flex items-center gap-6">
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
            <Link href="/admin/settings">
              <Button
                variant="ghost"
                className="bg-muted/20 backdrop-blur-sm border border-white/20 hover:bg-muted/30 text-foreground rounded-full px-4 py-2 h-auto shadow-lg text-sm font-medium transition-all duration-300 hover:scale-105"
              >
                <Settings className="h-4 w-4 mr-2" />
                <span>Setting</span>
              </Button>
            </Link>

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

        {/* Mobile Menu Button */}
        <div className="flex lg:hidden items-center gap-3">
          {/* Mobile Settings and Notifications */}
          <div className="flex items-center gap-2">
            <Link href="/admin/settings">
              <Button
                variant="ghost"
                size="icon"
                className="bg-muted/20 backdrop-blur-sm border border-white/20 hover:bg-muted/30 text-foreground rounded-full w-8 h-8 shadow-lg"
              >
                <Settings className="h-4 w-4" />
              </Button>
            </Link>

            <div className="relative">
              <Button
                variant="ghost"
                size="icon"
                className="bg-muted/20 backdrop-blur-sm border border-white/20 hover:bg-muted/30 text-foreground rounded-full w-8 h-8 shadow-lg"
              >
                <Bell className="h-4 w-4" />
              </Button>
              <div className="absolute -top-1 -right-1 w-2 h-2 bg-primary rounded-full border-2 border-background"></div>
            </div>
          </div>

          {/* Hamburger Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="bg-muted/20 backdrop-blur-sm border border-white/20 hover:bg-muted/30 text-foreground rounded-full w-8 h-8 shadow-lg"
          >
            {isMobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </Button>
        </div>
      </header>

      {/* Mobile Navigation Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden bg-background/95 backdrop-blur-sm border-b border-white/10">
          <div className="px-4 py-4 space-y-2">
            {navItems.map((item) => {
              const isActive = pathname === routeMap[item];
              return (
                <Link
                  key={item}
                  href={routeMap[item] || "/admin/dashboard"}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`block px-4 py-3 rounded-lg text-sm font-medium transition-all duration-300 ${
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground/70 hover:text-foreground hover:bg-muted/50"
                  }`}
                >
                  {item}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
};

export default DashboardHeader;
