"use client";

import React, { useState, useEffect } from "react";
import { Bell, Settings, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import UserDropdown from "@/components/UserDropdown";
import { useTheme } from "@/hooks/useTheme";

const DashboardHeader = () => {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [showNav, setShowNav] = useState(true);
  const { theme, themeClasses, cssVariables, role } = useTheme();

  // Role-based navigation items
  const getNavItems = () => {
    switch (role) {
      case 'admin':
        return [
          "Dashboard",
          "Organization", 
          "HR Management",
          "Payroll",
          "Tickets",
          "Shifts",
          "Approvals",
          "Reports",
          "Audit Log",
        ];
      case 'hr_manager':
        return [
          "Dashboard",
          "Employee Management",
          "Attendance",
          "Leave Requests",
          "Payroll",
          "Tickets",
          "Recruitment",
          "Reports",
        ];
      case 'employee':
        return [
          "Dashboard",
          "Attendance",
          "Leave Requests",
          "Tickets",
          "Payroll",
          "Profile",
        ];
      case 'super_admin':
        return [
          "Dashboard",
          "Organizations",
          "System Settings",
          "Audit Log",
          "Reports",
        ];
      default:
        return ["Dashboard"];
    }
  };

  const getRouteMap = (): Record<string, string> => {
    switch (role) {
      case 'admin':
        return {
          Dashboard: "/admin",
          Organization: "/admin/organization",
          "HR Management": "/admin/hr-management",
          Shifts: "/admin/shifts",
          Payroll: "/admin/payroll",
          Tickets: "/admin/tickets",
          Approvals: "/admin/approvals",
          Reports: "/admin/reports",
          "Audit Log": "/admin/audit-log",
        };
      case 'hr_manager':
        return {
          Dashboard: "/hr-manager",
          "Employee Management": "/hr-manager/employee-management",
          Attendance: "/hr-manager/attendance",
          Shifts: "/hr-manager/shifts",
          "Leave Requests": "/hr-manager/leave-requests",
          Payroll: "/hr-manager/payroll",
          Reports: "/hr-manager/reports",
          Tickets: "/hr-manager/tickets",
          Recruitment: "/hr-manager/recruitment",
        };
      case 'employee':
        return {
          Dashboard: "/employee",
          Attendance: "/employee/attendance",
          "Leave Requests": "/employee/leave-requests",
          Tickets: "/employee/tickets",
          Payroll: "/employee/payroll",
          Profile: "/employee/profile",
        };
      case 'super_admin':
        return {
          Dashboard: "/superadmin",
          Organizations: "/superadmin/organizations",
          "System Settings": "/superadmin/settings",
          "Audit Log": "/superadmin/audit-log",
          Reports: "/superadmin/reports",
        };
      default:
        return { Dashboard: "/" };
    }
  };

  const navItems = getNavItems();
  const routeMap = getRouteMap();

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      // Check if scrolled past threshold
      if (currentScrollY > 20) {
        setIsScrolled(true);
        
        // Check scroll direction
        if (currentScrollY > lastScrollY) {
          // Scrolling down
          setShowNav(false);
        } else {
          // Scrolling up
          setShowNav(true);
        }
      } else {
        // At the top
        setIsScrolled(false);
        setShowNav(true);
      }
      
      setLastScrollY(currentScrollY);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  return (
    <>
      <header 
        className="w-full px-4 py-4 bg-transparent"
        style={{ 
          position: 'fixed', 
          top: 0, 
          left: 0, 
          right: 0,
          zIndex: 9999,
          width: '100%',
          ...cssVariables
        }}
      >
        <div className="grid grid-cols-3 items-center w-full px-4 lg:px-8">
          {/* Left Section - Logo - Visible only at top */}
          <div className="flex items-center justify-start">
            <AnimatePresence mode="wait">
              {!isScrolled && (
                <motion.div
                  initial={{ opacity: 0, x: -30, scale: 0.9 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -30, scale: 0.9 }}
                  transition={{ 
                    duration: 0.5, 
                    ease: [0.25, 0.1, 0.25, 1]
                  }}
                  className="pointer-events-auto"
                >
                  <div 
                    className="px-6 py-4 bg-white/10 backdrop-blur-md border border-white/10 rounded-full"
                    style={{
                      boxShadow: `0 2px 4px -1px rgba(0, 0, 0, 0.1)`
                    }}
                  >
                    <h1 className="text-xl font-normal text-gray-800">HRMony</h1>
            </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Desktop Navigation - Centered */}
          <div className="hidden lg:flex items-center justify-center pointer-events-auto">
            <AnimatePresence mode="wait">
              {showNav && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: -20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: -20 }}
                  transition={{ 
                    duration: 0.5, 
                    ease: [0.25, 0.1, 0.25, 1],
                    opacity: { duration: 0.4 }
                  }}
                  className="relative bg-white/10 backdrop-blur-md border border-white/10 rounded-full flex items-center overflow-hidden min-w-fit"
                  style={{
                    boxShadow: `0 2px 4px -1px rgba(0, 0, 0, 0.1)`
                  }}
                >
                <div className="relative flex items-center gap-1">
                  {navItems.map((item) => {
                    const isActive = pathname === routeMap[item];
                    return (
                      <Link
                        key={item}
                        href={routeMap[item] || "/admin"}
                        className="relative px-4 py-4 text-sm font-normal rounded-full transition-all duration-300 ease-in-out group whitespace-nowrap"
                        style={{
                          filter: isActive ? 'drop-shadow(0 4px 8px rgba(59, 130, 246, 0.2))' : 'none'
                        }}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="navHighlight"
                            className={`absolute inset-0 ${theme.primary} rounded-full z-0`}
                            transition={{
                              type: "spring",
                              stiffness: 350,
                              damping: 30,
                            }}
                          />
                        )}
                        {!isActive && (
                          <span className={`absolute inset-0 ${theme.primary}/20 rounded-full z-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300`}></span>
                        )}
                        <span
                          className={`relative z-10 transition-colors duration-300 ${
                            isActive
                              ? "text-white"
                              : `${theme.primaryText} group-hover:${theme.primaryText}`
                          }`}
                        >
                          {item}
                        </span>
                      </Link>
                    );
                  })}
                </div>
                </motion.div>
            )}
            </AnimatePresence>
          </div>

          {/* Settings & Notifications */}
          <div className="flex items-center justify-end">
            <AnimatePresence mode="wait">
              {showNav && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, x: 30 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.9, x: 30 }}
                  transition={{ 
                    duration: 0.5, 
                    ease: [0.25, 0.1, 0.25, 1]
                  }}
                  className="flex items-center gap-4"
                >
            <Link href="/admin/settings">
              <Button
                variant="ghost"
                size="icon"
                className="bg-white/10 backdrop-blur-md border border-white/10 hover:bg-white/20 text-gray-700 hover:text-gray-900 rounded-full w-16 h-16 transition-all duration-300 hover:scale-110"
                style={{
                  boxShadow: `0 2px 4px -1px rgba(0, 0, 0, 0.1)`
                }}
              >
                <Settings className="h-8 w-8 font-bold stroke-[2.5]" />
              </Button>
            </Link>

            <div className="relative">
              <Button
                variant="ghost"
                size="icon"
                className="bg-white/10 backdrop-blur-md border border-white/10 hover:bg-white/20 text-gray-700 hover:text-gray-900 rounded-full w-16 h-16 transition-all duration-300 hover:scale-110"
                style={{
                  boxShadow: `0 2px 4px -1px rgba(0, 0, 0, 0.1)`
                }}
              >
                <Bell className="h-8 w-8 font-bold stroke-[2.5]" />
              </Button>
              <div className={`absolute -top-1 -right-1 w-3 h-3 ${theme.primary} rounded-full border-2 border-white`}></div>
            </div>

            <UserDropdown
              style={{
                boxShadow: `0 2px 4px -1px rgba(0, 0, 0, 0.1)`
              }}
            />
              </motion.div>
            )}
          </AnimatePresence>
          </div>
        </div>

        {/* Mobile Menu Button */}
        <div className="flex lg:hidden items-center gap-4">
          <div className="flex items-center gap-3">
            <Link href="/admin/settings">
              <Button
                variant="ghost"
                size="icon"
                className="bg-muted/20 backdrop-blur-sm border border-white/20 hover:bg-muted/30 text-foreground rounded-full w-12 h-12 shadow-sm"
              >
                <Settings className="h-5 w-5" />
              </Button>
            </Link>

            <div className="relative">
              <Button
                variant="ghost"
                size="icon"
                className="bg-muted/20 backdrop-blur-sm border border-white/20 hover:bg-muted/30 text-foreground rounded-full w-12 h-12 shadow-sm"
              >
                <Bell className="h-5 w-5" />
              </Button>
              <div className={`absolute -top-1 -right-1 w-2 h-2 ${theme.primary} rounded-full border-2 border-background`}></div>
            </div>
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="bg-muted/20 backdrop-blur-sm border border-white/20 hover:bg-muted/30 text-foreground rounded-full w-12 h-12 shadow-sm"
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
          className="lg:hidden fixed top-20 left-0 right-0 z-40 bg-white/95 backdrop-blur-sm border-b border-gray-200/50 shadow-sm overflow-hidden"
        >
          <div className="px-4 py-4 space-y-2">
            {navItems.map((item) => {
              const isActive = pathname === routeMap[item];
              return (
                <Link
                  key={item}
                  href={routeMap[item] || "/admin/dashboard"}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`block px-4 py-3 rounded-lg text-sm font-medium transition-all duration-300 whitespace-nowrap ${
                    isActive
                      ? `${theme.primary} text-white`
                      : `${theme.primaryText}/70 hover:${theme.primaryText} hover:bg-gray-100/50`
                  }`}
                >
                  {item}
                </Link>
              );
            })}
            
            {/* Mobile User Section */}
            <div className="pt-4 border-t border-gray-200/50">
              <div className="flex items-center justify-center">
                <UserDropdown 
                  className="bg-muted/20 backdrop-blur-sm border border-white/20 hover:bg-muted/30 text-foreground rounded-full w-12 h-12 shadow-sm"
                />
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </>
  );
};

export default DashboardHeader;