"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { Bell, Settings, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import UserDropdown from "@/components/UserDropdown";
import { useTheme } from "@/hooks/useTheme";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchMyEmployee } from "@/store/slices/employeesSlice";

const DashboardHeader = () => {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [showNav, setShowNav] = useState(true);
  const { theme, cssVariables, role } = useTheme();
  const dispatch = useAppDispatch();
  const rawEmployee = useAppSelector((s) => s.employees.myEmployee);

  // Fetch employee record so we can check ismanager for the employee nav
  useEffect(() => {
    if (role === "employee") {
      dispatch(fetchMyEmployee());
    }
  }, [dispatch, role]);

  const isManager = role === "employee" && Boolean(
    rawEmployee &&
      ((rawEmployee as Record<string, unknown>).ismanager === true ||
        (rawEmployee as Record<string, unknown>).is_manager === true),
  );

  // Role-based navigation items
  const getNavItems = () => {
    switch (role) {
      case 'admin':
        return [
          "Dashboard",
          "Organization", 
          "HR Management",
          "Attendance",
          "Leave Requests",
          "Payroll",
          "Tickets",
          "Shifts",
          "Approvals",
          "Reports",
          // "Audit Log",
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
          "Settings",
        ];
      case 'employee':
        return [
          "Dashboard",
          "Attendance",
          "Leave Requests",
          "Tickets",
          "Payroll",
          ...(isManager ? ["My Team"] : []),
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
          "Employee Management": "/admin/hr-management",
          Organization: "/admin/organization",
          "HR Management": "/admin/hr-management",
          Attendance: "/admin/attendance",
          "Leave Requests": "/admin/leave-requests",
          Shifts: "/admin/shifts",
          Payroll: "/admin/payroll",
          Tickets: "/admin/tickets",
          Approvals: "/admin/approvals",
          Reports: "/admin/reports",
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
          Settings: "/hr-manager/settings",
        };
      case 'employee':
        return {
          Dashboard: "/employee",
          Attendance: "/employee/attendance",
          "Leave Requests": "/employee/leave-requests",
          Tickets: "/employee/tickets",
          Payroll: "/employee/payroll",
          "My Team": "/employee/my-team",
        };
      case 'super_admin':
        return {
          Dashboard: "/superadmin",
          Organizations: "/superadmin/organizations",
          "System Settings": "/superadmin/settings",
          Reports: "/superadmin/reports",
        };
      default:
        return { Dashboard: "/" };
    }
  };

  const navItems = getNavItems();
  const routeMap = getRouteMap();
  const settingsRoute = (() => {
    switch (role) {
      case "admin":
        return "/admin/settings";
      case "hr_manager":
        return "/hr-manager/settings";
      case "employee":
        return "/employee/profile";
      case "super_admin":
        return "/superadmin/settings";
      default:
        return "/settings";
    }
  })();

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

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  return (
    <>
      <header 
        className="fixed top-0 left-0 right-0 z-[9999] w-full bg-transparent"
        style={{ 
          ...cssVariables
        }}
      >
        <div className="mx-auto flex h-16 w-full items-center justify-between px-4 lg:px-6 xl:px-8">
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
                  <Image src="/logo.svg" alt="HRMony" width={218} height={116} className="h-10 sm:h-12 lg:h-14 w-auto" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Desktop Navigation - Centered */}
          <div className="hidden xl:flex items-center justify-center pointer-events-auto flex-1 px-4">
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
                <div className="relative flex items-center gap-1 max-w-[60vw] overflow-x-auto whitespace-nowrap">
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
                  className="hidden sm:flex items-center gap-2 lg:gap-3"
                >
            <Link href={settingsRoute}>
              <Button
                variant="ghost"
                size="icon"
                className="bg-white/10 backdrop-blur-md border border-white/10 hover:bg-white/20 text-gray-700 hover:text-gray-900 rounded-full w-10 h-10 lg:w-12 lg:h-12 transition-all duration-300 hover:scale-110"
                style={{
                  boxShadow: `0 2px 4px -1px rgba(0, 0, 0, 0.1)`
                }}
              >
                <Settings className="h-5 w-5 lg:h-6 lg:w-6 font-bold stroke-[2.5]" />
              </Button>
            </Link>

            <div className="relative">
              <Button
                variant="ghost"
                size="icon"
                className="bg-white/10 backdrop-blur-md border border-white/10 hover:bg-white/20 text-gray-700 hover:text-gray-900 rounded-full w-10 h-10 lg:w-12 lg:h-12 transition-all duration-300 hover:scale-110"
                style={{
                  boxShadow: `0 2px 4px -1px rgba(0, 0, 0, 0.1)`
                }}
              >
                <Bell className="h-5 w-5 lg:h-6 lg:w-6 font-bold stroke-[2.5]" />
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

          <div className="flex sm:hidden items-center gap-2">
            <Link href={settingsRoute}>
              <Button
                variant="ghost"
                size="icon"
                className="bg-muted/20 backdrop-blur-sm border border-white/20 hover:bg-muted/30 text-foreground rounded-full w-10 h-10 shadow-sm"
              >
                <Settings className="h-4 w-4" />
              </Button>
            </Link>

            <div className="relative">
              <Button
                variant="ghost"
                size="icon"
                className="bg-muted/20 backdrop-blur-sm border border-white/20 hover:bg-muted/30 text-foreground rounded-full w-10 h-10 shadow-sm"
              >
                <Bell className="h-4 w-4" />
              </Button>
              <div className={`absolute -top-1 -right-1 w-2 h-2 ${theme.primary} rounded-full border-2 border-background`}></div>
            </div>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="bg-muted/20 backdrop-blur-sm border border-white/20 hover:bg-muted/30 text-foreground rounded-full w-10 h-10 shadow-sm"
            >
              {isMobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </Button>
          </div>
          </div>
        </div>
      </header>

      {/* Mobile Navigation */}
      {isMobileMenuOpen && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className="xl:hidden fixed top-16 left-0 right-0 z-40 bg-white/95 backdrop-blur-sm border-b border-gray-200/50 shadow-sm overflow-hidden"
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