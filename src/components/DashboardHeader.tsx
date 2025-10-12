"use client";

import React, { useState } from "react";
import { Bell, Settings, User, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";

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
      <header className="w-full px-4 py-4 flex items-center justify-between">
        {/* Left Section - Logo */}
        <div className="flex items-center">
          <div className="px-6 py-4 border border-primary rounded-full transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-primary/20">
            <h1 className="text-xl font-normal">HRMony</h1>
          </div>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden lg:flex items-center gap-6">
          <div className="relative bg-white/90 backdrop-blur-sm border border-gray-200 rounded-full flex items-center shadow-md overflow-hidden">
            {/* Animated highlight "pill" */}
            <div className="relative flex items-center">
              {navItems.map((item) => {
                const isActive = pathname === routeMap[item];
                return (
                  <Link
                    key={item}
                    href={routeMap[item] || "/admin/dashboard"}
                    className="relative px-8 py-4 text-base font-normal rounded-full transition-all duration-300 ease-in-out"
                  >
                    {isActive && (
                      <motion.span
                        layoutId="navHighlight"
                        className="absolute inset-0 bg-primary rounded-full z-0"
                        transition={{
                          type: "spring",
                          stiffness: 350,
                          damping: 30,
                        }}
                      />
                    )}
                    <span
                      className={`relative z-10 ${
                        isActive
                          ? "text-primary-foreground"
                          : "text-gray-700 hover:text-gray-900"
                      }`}
                    >
                      {item}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Settings & Notifications */}
          <div className="flex items-center gap-4">
            <Link href="/admin/settings">
              <Button
                variant="ghost"
                size="icon"
                className="bg-white/90 backdrop-blur-sm border border-gray-200 hover:bg-gray-50 text-gray-700 hover:text-gray-700 rounded-full w-14 h-14 shadow-md transition-all duration-300 hover:scale-110"
              >
                <Settings className="h-6 w-6" />
              </Button>
            </Link>

            <div className="relative">
              <Button
                variant="ghost"
                size="icon"
                className="bg-white/90 backdrop-blur-sm border border-gray-200 hover:bg-gray-50 text-gray-700 hover:text-gray-700 rounded-full w-14 h-14 shadow-md transition-all duration-300 hover:scale-110"
              >
                <Bell className="h-6 w-6" />
              </Button>
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-400 rounded-full border-2 border-white"></div>
            </div>

            <Button
              variant="ghost"
              size="icon"
              className="bg-white/90 backdrop-blur-sm border border-gray-200 hover:bg-gray-50 text-gray-700 hover:text-gray-700 rounded-full w-14 h-14 shadow-md transition-all duration-300 hover:scale-110"
            >
              <User className="h-6 w-6" />
            </Button>
          </div>
        </div>

        {/* Mobile Menu Button */}
        <div className="flex lg:hidden items-center gap-4">
          <div className="flex items-center gap-3">
            <Link href="/admin/settings">
              <Button
                variant="ghost"
                size="icon"
                className="bg-muted/20 backdrop-blur-sm border border-white/20 hover:bg-muted/30 text-foreground rounded-full w-12 h-12 shadow-lg"
              >
                <Settings className="h-5 w-5" />
              </Button>
            </Link>

            <div className="relative">
              <Button
                variant="ghost"
                size="icon"
                className="bg-muted/20 backdrop-blur-sm border border-white/20 hover:bg-muted/30 text-foreground rounded-full w-12 h-12 shadow-lg"
              >
                <Bell className="h-5 w-5" />
              </Button>
              <div className="absolute -top-1 -right-1 w-2 h-2 bg-primary rounded-full border-2 border-background"></div>
            </div>
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="bg-muted/20 backdrop-blur-sm border border-white/20 hover:bg-muted/30 text-foreground rounded-full w-12 h-12 shadow-lg"
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </header>

      {/* Mobile Navigation */}
      {isMobileMenuOpen && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className="lg:hidden backdrop-blur-sm border-b border-white/10 overflow-hidden"
        >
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
        </motion.div>
      )}
    </>
  );
};

export default DashboardHeader;
