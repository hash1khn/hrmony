"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { Settings, Menu, X } from "lucide-react";
import NotificationBell from "@/components/NotificationBell";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import UserDropdown from "@/components/UserDropdown";
import { SkipLink, MAIN_CONTENT_ID } from "@/components/SkipLink";
import { useTheme } from "@/hooks/useTheme";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchMyEmployee } from "@/store/slices/employeesSlice";

const DashboardHeader = () => {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showSides, setShowSides] = useState(true);
  const [isDesktop, setIsDesktop] = useState(false);
  const [openMenu, setOpenMenu] = useState<"notifications" | "account" | null>(null);
  const openMenuRef = useRef<"notifications" | "account" | null>(null);
  const lastScrollY = useRef(0);

  useEffect(() => {
    openMenuRef.current = openMenu;
  }, [openMenu]);

  useEffect(() => {
    const mql = window.matchMedia("(min-width: 1280px)");
    const onChange = () => setIsDesktop(mql.matches);
    onChange();
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);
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
          "Recruitment",
          "Shifts",
          "Approvals",
          "Reports",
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
          "Calendar",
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
          "Plans",
          "Holidays",
          // System Settings, Audit Log and Reports have no super-admin pages yet (UI-10)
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
          Recruitment: "/admin/recruitment",
          Approvals: "/admin/approvals",
          Reports: "/admin/reports",
        };
      case 'hr_manager':
        return {
          Dashboard: "/hr-manager",
          "Employee Management": "/hr-manager/employee-management",
          Attendance: "/hr-manager/attendance",
          "Leave Requests": "/hr-manager/leave-requests",
          Payroll: "/hr-manager/payroll",
          Reports: "/hr-manager/reports",
          Tickets: "/hr-manager/tickets",
          Recruitment: "/hr-manager/recruitment",
          Calendar: "/hr-manager/calendar-events",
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
          Plans: "/superadmin/plans",
          Holidays: "/superadmin/holidays",
        };
      default:
        return { Dashboard: "/" };
    }
  };

  const routeMap = getRouteMap();
  // Only show items that have a route, so no link can fall back to the wrong page (UI-10)
  const navItems = getNavItems().filter((item) => routeMap[item]);
  const settingsRoute = (() => {
    switch (role) {
      case "admin":
        return "/admin/settings";
      case "hr_manager":
        return "/hr-manager/settings";
      case "employee":
        return "/employee/profile";
      case "super_admin":
        return null; // no super-admin settings page yet (UI-10)
      default:
        return null;
    }
  })();

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY <= 20) {
        setShowSides(true);
      } else if (currentScrollY > lastScrollY.current + 4) {
        // Don't hide while a dropdown is open (prevents half-visible popups)
        if (openMenuRef.current) {
          lastScrollY.current = currentScrollY;
          return;
        }
        setShowSides(false);
        setIsMobileMenuOpen(false);
      } else if (currentScrollY < lastScrollY.current - 4) {
        // Scroll up: bring side portions back
        setShowSides(true);
      }
      lastScrollY.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setOpenMenu(null);
  }, [pathname]);

  return (
    <>
      <SkipLink href={`#${MAIN_CONTENT_ID}`} />
      <motion.header
        initial={{ y: 0, opacity: 1 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.28, ease: [0.25, 0.1, 0.25, 1] }}
        className="fixed top-0 left-0 right-0 z-40 w-full bg-transparent"
        style={{ 
          ...cssVariables
        }}
      >
        <div className="mx-auto flex h-16 w-full items-center justify-between px-4 lg:px-6 xl:px-8">
          {/* Left Section - Logo */}
          <div className="flex items-center justify-start min-w-0">
            <AnimatePresence mode="wait">
              {(!isDesktop || showSides) && (
                <motion.div
                  key="dashboard-logo"
                  initial={{ opacity: 0, x: -30, scale: 0.96 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -30, scale: 0.96 }}
                  transition={{ duration: 0.35, ease: [0.25, 0.1, 0.25, 1] }}
                  className="pointer-events-auto"
                >
                  {/* Logo returns the user to their role's home page */}
                  <Link
                    href={routeMap["Dashboard"] || "/"}
                    aria-label="HRMony home"
                    className="pointer-events-auto block rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--theme-primary))]"
                  >
                    <Image src="/logo.svg" alt="HRMony" width={218} height={116} className="h-10 sm:h-12 lg:h-14 w-auto" />
                  </Link>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Desktop Navigation - Centered */}
          <div className="hidden xl:flex items-center justify-center pointer-events-auto flex-1 px-3 min-w-0">
            <AnimatePresence mode="wait">
              {showSides && (
                <motion.div
                  key="dashboard-nav-pill"
                  initial={{ opacity: 0, scale: 0.96, y: -16 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: -16 }}
                  transition={{ duration: 0.35, ease: [0.25, 0.1, 0.25, 1] }}
                  className="relative bg-white/60 backdrop-blur-md border border-white/30 rounded-full flex items-center overflow-hidden min-w-0 max-w-full"
                  style={{
                    boxShadow: `0 2px 8px -2px rgba(0, 0, 0, 0.12)`
                  }}
                >
                  <nav aria-label="Main" className="relative flex items-center gap-0.5 min-w-0">
                    {navItems.map((item) => {
                      const isActive = pathname === routeMap[item];
                      return (
                        <Link
                          key={item}
                          href={routeMap[item]}
                          className="relative px-2.5 2xl:px-4 py-2.5 text-[13px] 2xl:text-sm font-normal rounded-full transition-all duration-300 ease-in-out group whitespace-nowrap"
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
                  </nav>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Settings & Notifications */}
          <div className="flex items-center justify-end min-w-0">
            <AnimatePresence mode="wait">
              {(!isDesktop || showSides) && (
                <motion.div
                  key="dashboard-right-desktop"
                  initial={{ opacity: 0, x: 30, scale: 0.96 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 30, scale: 0.96 }}
                  transition={{ duration: 0.35, ease: [0.25, 0.1, 0.25, 1] }}
                  className="hidden xl:flex items-center gap-2 lg:gap-3"
                >
                  {settingsRoute && (
                    <Link href={settingsRoute}>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="bg-white/60 backdrop-blur-md border border-white/30 hover:bg-white/80 text-gray-700 hover:text-gray-900 rounded-full w-10 h-10 lg:w-11 lg:h-11 transition-all duration-300 hover:scale-110"
                        style={{
                          boxShadow: `0 2px 4px -1px rgba(0, 0, 0, 0.1)`
                        }}
                      >
                        <Settings className="h-5 w-5 font-bold stroke-[2.5]" />
                      </Button>
                    </Link>
                  )}

                  {/* Notifications are organization-scoped; the API excludes super admins */}
                  {role !== "super_admin" && (
                    <NotificationBell
                      open={openMenu === "notifications"}
                      onOpenChange={(next) => setOpenMenu(next ? "notifications" : null)}
                    />
                  )}

                  <UserDropdown
                    open={openMenu === "account"}
                    onOpenChange={(next) => setOpenMenu(next ? "account" : null)}
                    style={{
                      boxShadow: `0 2px 4px -1px rgba(0, 0, 0, 0.1)`
                    }}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex xl:hidden items-center gap-2">
              {settingsRoute && (
                <Link href={settingsRoute}>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="bg-white/60 backdrop-blur-md border border-white/30 hover:bg-white/80 text-foreground rounded-full w-10 h-10 shadow-sm"
                  >
                    <Settings className="h-4 w-4" />
                  </Button>
                </Link>
              )}

              {role !== "super_admin" && (
                <NotificationBell
                  buttonClassName="bg-white/60 backdrop-blur-md border border-white/30 hover:bg-white/80 text-foreground rounded-full w-10 h-10 shadow-sm"
                  open={openMenu === "notifications"}
                  onOpenChange={(next) => setOpenMenu(next ? "notifications" : null)}
                />
              )}

              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={isMobileMenuOpen}
                aria-controls="dashboard-mobile-menu"
                className="bg-white/60 backdrop-blur-md border border-white/30 hover:bg-white/80 text-foreground rounded-full w-10 h-10 shadow-sm"
              >
                {isMobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Mobile Navigation */}
      {isMobileMenuOpen && (
        <motion.div
          id="dashboard-mobile-menu"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className="xl:hidden fixed top-16 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-b border-gray-200/50 shadow-sm overflow-hidden"
        >
          <div className="max-h-[calc(100vh-4rem-1px)] supports-[height:100dvh]:max-h-[calc(100dvh-4rem-1px)] overflow-y-auto overscroll-contain px-4 py-4 space-y-2">
            <nav aria-label="Main" className="space-y-2">
              {navItems.map((item) => {
                const isActive = pathname === routeMap[item];
                return (
                  <Link
                    key={item}
                    href={routeMap[item]}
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
            </nav>

            {/* Mobile User Section */}
            <div className="pt-4 border-t border-gray-200/50">
              <div className="flex items-center justify-center">
                <UserDropdown 
                  open={openMenu === "account"}
                  onOpenChange={(next) => setOpenMenu(next ? "account" : null)}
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
