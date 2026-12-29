"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { Settings, Menu } from "lucide-react";
import NotificationBell from "@/components/NotificationBell";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, MotionConfig } from "framer-motion";
import UserDropdown from "@/components/UserDropdown";
import { SkipLink, MAIN_CONTENT_ID } from "@/components/SkipLink";
import { useAuth } from "@/hooks/useAuth";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchMyEmployee } from "@/store/slices/employeesSlice";
import { isPathEnabled } from "@/lib/features";

const HEADER_BUTTON =
  "h-11 w-11 rounded-full border border-white/30 bg-white/60 text-foreground shadow-[0_2px_4px_-1px_rgba(0,0,0,0.1)] backdrop-blur-md transition-all duration-300 hover:scale-110 hover:bg-white/80 hover:text-foreground motion-reduce:transition-none motion-reduce:hover:scale-100 [&_svg]:size-5 [&_svg]:stroke-[2.5]";

// Header parts slide away on desktop only. They stay mounted, so tabbing to a hidden link brings them back.
const SLIDE = "transition duration-300 ease-out motion-reduce:transition-none";
const SLIDE_HIDDEN = "xl:pointer-events-none xl:scale-95 xl:opacity-0";

const DashboardHeader = () => {
  const pathname = usePathname();
  const { user } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<"notifications" | "account" | null>(null);
  const [isHidden, setIsHidden] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const isMenuOpenRef = useRef(false);
  const role = useAuth().user?.role;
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
  const navItems = getNavItems().filter((item) => {
    if (!routeMap[item]) return false;
    return isPathEnabled(user, routeMap[item]);
  });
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
    isMenuOpenRef.current = openMenu !== null;
  }, [openMenu]);

  // Hide on scroll down, show on scroll up or near the top
  useEffect(() => {
    let lastScrollY = window.scrollY;
    const handleScroll = () => {
      const y = window.scrollY;
      if (y <= 20 || y < lastScrollY - 4) {
        setIsHidden(false);
      } else if (y > lastScrollY + 4) {
        // Stay visible while a dropdown is open or a header control has keyboard focus
        const inUse = isMenuOpenRef.current || headerRef.current?.querySelector(":focus-visible");
        if (!inUse) setIsHidden(true);
      }
      lastScrollY = y;
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setOpenMenu(null);
  }, [pathname]);

  // Sub-pages keep their section highlighted. "Dashboard" is the parent of every route, so it needs an exact match.
  const isActive = (item: string) => {
    const route = routeMap[item];
    if (item === "Dashboard") return pathname === route;
    if (item === "Employee Management" && pathname.startsWith("/hr-manager/employees")) return true;
    return pathname === route || pathname.startsWith(`${route}/`);
  };

  return (
    <MotionConfig reducedMotion="user">
      <SkipLink href={`#${MAIN_CONTENT_ID}`} />
      {/* Deliberately transparent and floating (see DESIGN.md). Empty areas let clicks through to the page. */}
      <motion.header
        ref={headerRef}
        layoutRoot
        onFocusCapture={() => setIsHidden(false)}
        className="pointer-events-none fixed inset-x-0 top-0 z-header bg-transparent"
      >
        <div className="flex h-16 w-full items-center justify-between gap-3 px-4 lg:px-6 xl:px-8">
          {/* Logo returns the user to their role's home page */}
          <Link
            href={routeMap["Dashboard"] || "/"}
            aria-label="HRMony home"
            className={cn(
              "pointer-events-auto shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              SLIDE,
              isHidden && cn(SLIDE_HIDDEN, "xl:-translate-x-8"),
            )}
          >
            <Image src="/logo.svg" alt="HRMony" width={218} height={116} className="h-10 w-auto sm:h-12 lg:h-14" />
          </Link>

          <nav
            aria-label="Main"
            className={cn(
              "pointer-events-auto hidden min-w-0 items-center gap-0.5 overflow-x-auto rounded-full border border-white/30 bg-white/60 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.12)] backdrop-blur-md xl:flex",
              SLIDE,
              isHidden && cn(SLIDE_HIDDEN, "xl:-translate-y-4"),
            )}
          >
            {navItems.map((item) => (
              <Link
                key={item}
                href={routeMap[item]}
                aria-current={isActive(item) ? "page" : undefined}
                className={cn(
                  "relative whitespace-nowrap rounded-full px-2 py-2.5 text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring 2xl:px-4 2xl:text-sm",
                  isActive(item) ? "text-primary-foreground" : "text-primary hover:bg-primary/20",
                )}
              >
                {isActive(item) && (
                  <motion.span
                    layoutId="navHighlight"
                    className="absolute inset-0 rounded-full bg-primary"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}
                <span className="relative">{item}</span>
              </Link>
            ))}
          </nav>

          <div
            className={cn(
              "pointer-events-auto flex shrink-0 items-center gap-2",
              SLIDE,
              isHidden && cn(SLIDE_HIDDEN, "xl:translate-x-8"),
            )}
          >
            {settingsRoute && (
              <Button asChild variant="ghost" size="icon" className={HEADER_BUTTON}>
                <Link href={settingsRoute} aria-label="Settings">
                  <Settings aria-hidden="true" />
                </Link>
              </Button>
            )}

            {/* Notifications are organization-scoped; the API excludes super admins */}
            {role !== "super_admin" && (
              <NotificationBell
                buttonClassName={HEADER_BUTTON}
                open={openMenu === "notifications"}
                onOpenChange={(next) => setOpenMenu(next ? "notifications" : null)}
              />
            )}

            <UserDropdown
              className={HEADER_BUTTON}
              open={openMenu === "account"}
              onOpenChange={(next) => setOpenMenu(next ? "account" : null)}
            />

            <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Open menu" className={cn(HEADER_BUTTON, "xl:hidden")}>
                  <Menu aria-hidden="true" />
                </Button>
              </SheetTrigger>
              <SheetContent aria-describedby={undefined}>
                <SheetTitle>Menu</SheetTitle>
                <nav aria-label="Main" className="mt-4 space-y-1">
                  {navItems.map((item) => (
                    <Link
                      key={item}
                      href={routeMap[item]}
                      onClick={() => setIsMobileMenuOpen(false)}
                      aria-current={isActive(item) ? "page" : undefined}
                      className={cn(
                        "block rounded-md px-4 py-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        isActive(item) ? "bg-primary text-primary-foreground" : "hover:bg-primary/10",
                      )}
                    >
                      {item}
                    </Link>
                  ))}
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </motion.header>
    </MotionConfig>
  );
};

export default DashboardHeader;
