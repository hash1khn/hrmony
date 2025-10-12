"use client";

import React, { useState, useEffect } from "react";
import { Bell, Settings, User, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";

const DashboardHeader = () => {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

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

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <header className="w-full px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Left Section - Logo */}
          <div className="flex items-center">
            <div className="px-6 py-4 border border-primary rounded-full transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-primary/20">
              <h1 className="text-xl font-normal">HRMony</h1>
            </div>
          </div>

          {/* Desktop Navigation - Centered (placeholder when floating) */}
          <div className="hidden lg:flex items-center justify-center flex-1">
            {!isScrolled && (
              <div className="relative bg-gradient-to-r from-blue-50 to-blue-100/80 backdrop-blur-sm border border-blue-200/50 rounded-full flex items-center shadow-2xl shadow-blue-300/30 overflow-hidden" style={{
                boxShadow: `
                  0 20px 40px -12px rgba(59, 130, 246, 0.15),
                  0 8px 16px -4px rgba(59, 130, 246, 0.1),
                  0 4px 8px -2px rgba(59, 130, 246, 0.05),
                  0 0 0 1px rgba(255, 255, 255, 0.1) inset
                `
              }}>
                <div className="relative flex items-center">
                  {navItems.map((item) => {
                    const isActive = pathname === routeMap[item];
                    return (
                      <Link
                        key={item}
                        href={routeMap[item] || "/admin/dashboard"}
                        className="relative px-8 py-4 text-base font-normal rounded-full transition-all duration-300 ease-in-out hover:shadow-lg hover:shadow-blue-200/20"
                        style={{
                          filter: isActive ? 'drop-shadow(0 4px 8px rgba(59, 130, 246, 0.2))' : 'none'
                        }}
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
            )}
          </div>

          {/* Settings & Notifications */}
          <div className="flex items-center gap-4">
            <Link href="/admin/settings">
              <Button
                variant="ghost"
                size="icon"
                className="bg-gradient-to-r from-blue-50 to-blue-100/80 backdrop-blur-sm border border-blue-200/50 hover:from-blue-100 hover:to-blue-200/80 text-gray-700 hover:text-gray-900 rounded-full w-16 h-16 shadow-xl shadow-blue-300/30 transition-all duration-300 hover:scale-110 hover:shadow-2xl hover:shadow-blue-300/40"
              >
                <Settings className="h-8 w-8 font-bold stroke-[2.5]" />
              </Button>
            </Link>

            <div className="relative">
              <Button
                variant="ghost"
                size="icon"
                className="bg-gradient-to-r from-blue-50 to-blue-100/80 backdrop-blur-sm border border-blue-200/50 hover:from-blue-100 hover:to-blue-200/80 text-gray-700 hover:text-gray-900 rounded-full w-16 h-16 shadow-xl shadow-blue-300/30 transition-all duration-300 hover:scale-110 hover:shadow-2xl hover:shadow-blue-300/40"
              >
                <Bell className="h-8 w-8 font-bold stroke-[2.5]" />
              </Button>
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-400 rounded-full border-2 border-white"></div>
            </div>

            <Button
              variant="ghost"
              size="icon"
              className="bg-gradient-to-r from-blue-50 to-blue-100/80 backdrop-blur-sm border border-blue-200/50 hover:from-blue-100 hover:to-blue-200/80 text-gray-700 hover:text-gray-900 rounded-full w-16 h-16 shadow-xl shadow-blue-300/30 transition-all duration-300 hover:scale-110 hover:shadow-2xl hover:shadow-blue-300/40"
            >
              <User className="h-8 w-8 font-bold stroke-[2.5]" />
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

      {/* Floating Navigation Pill with Icons */}
      <motion.div
        initial={{ y: -100, opacity: 0 }}
        animate={{ 
          y: isScrolled ? 0 : -100, 
          opacity: isScrolled ? 1 : 0 
        }}
        transition={{ 
          type: "spring", 
          stiffness: 300, 
          damping: 30 
        }}
        className="hidden lg:flex fixed top-4 left-4 right-4 z-50 pointer-events-none"
      >
        <div className="pointer-events-auto w-full flex items-center justify-between">
          {/* Empty space for logo alignment */}
          <div className="flex-shrink-0" style={{ width: "180px" }}></div>
          
          {/* Navigation Pills - Centered */}
          <div className="flex-1 flex justify-center">
            <div className="relative bg-gradient-to-r from-blue-50 to-blue-100/80 backdrop-blur-sm border border-blue-200/50 rounded-full flex items-center shadow-2xl shadow-blue-300/30 overflow-hidden" style={{
              boxShadow: `
                0 20px 40px -12px rgba(59, 130, 246, 0.15),
                0 8px 16px -4px rgba(59, 130, 246, 0.1),
                0 4px 8px -2px rgba(59, 130, 246, 0.05),
                0 0 0 1px rgba(255, 255, 255, 0.1) inset
              `
            }}>
              <div className="relative flex items-center">
              {navItems.map((item) => {
                const isActive = pathname === routeMap[item];
                return (
                  <Link
                    key={item}
                    href={routeMap[item] || "/admin/dashboard"}
                    className="relative px-8 py-4 text-base font-normal rounded-full transition-all duration-300 ease-in-out hover:shadow-lg hover:shadow-blue-200/20"
                    style={{
                      filter: isActive ? 'drop-shadow(0 4px 8px rgba(59, 130, 246, 0.2))' : 'none'
                    }}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="navHighlightFloating"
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
          </div>

          {/* Floating Action Icons - Right side */}
          <div className="flex items-center gap-4 flex-shrink-0">
            <Link href="/admin/settings">
              <Button
                variant="ghost"
                size="icon"
                className="bg-gradient-to-r from-blue-50 to-blue-100/80 backdrop-blur-sm border border-blue-200/50 hover:from-blue-100 hover:to-blue-200/80 text-gray-700 hover:text-gray-900 rounded-full w-16 h-16 shadow-xl shadow-blue-300/30 transition-all duration-300 hover:scale-110 hover:shadow-2xl hover:shadow-blue-300/40"
              >
                <Settings className="h-8 w-8 font-bold stroke-[2.5]" />
              </Button>
            </Link>

            <div className="relative">
              <Button
                variant="ghost"
                size="icon"
                className="bg-gradient-to-r from-blue-50 to-blue-100/80 backdrop-blur-sm border border-blue-200/50 hover:from-blue-100 hover:to-blue-200/80 text-gray-700 hover:text-gray-900 rounded-full w-16 h-16 shadow-xl shadow-blue-300/30 transition-all duration-300 hover:scale-110 hover:shadow-2xl hover:shadow-blue-300/40"
              >
                <Bell className="h-8 w-8 font-bold stroke-[2.5]" />
              </Button>
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-400 rounded-full border-2 border-white"></div>
            </div>

            <Button
              variant="ghost"
              size="icon"
              className="bg-gradient-to-r from-blue-50 to-blue-100/80 backdrop-blur-sm border border-blue-200/50 hover:from-blue-100 hover:to-blue-200/80 text-gray-700 hover:text-gray-900 rounded-full w-16 h-16 shadow-xl shadow-blue-300/30 transition-all duration-300 hover:scale-110 hover:shadow-2xl hover:shadow-blue-300/40"
            >
              <User className="h-8 w-8 font-bold stroke-[2.5]" />
            </Button>
          </div>
        </div>
      </motion.div>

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