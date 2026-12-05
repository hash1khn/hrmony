"use client";

import React from "react";
import { UserPlus, Users, Settings, BarChart3, ArrowRight, Clock } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { featureForPath, isFeatureEnabled } from "@/lib/features";

const QuickActionBar: React.FC = () => {
  const { user } = useAuth();
  const quickActions = [
    {
      title: "Create HR Manager",
      description: "Add new HR manager accounts",
      icon: UserPlus,
      href: "/admin/hr-management",
      color: "theme-primary",
      iconColor: "text-icon-primary",
      hoverColor: "hover-theme-primary"
    },
    {
      title: "Attendance",
      description: "View and manage attendance records",
      icon: Clock,
      href: "/admin/attendance",
      color: "theme-secondary",
      iconColor: "text-icon-secondary",
      hoverColor: "hover-theme-secondary"
    },
    {
      title: "Add Employee",
      description: "Create new employee profiles",
      icon: Users,
      href: "/admin/hr-management?tab=employees&action=add",
      color: "theme-secondary",
      iconColor: "text-icon-secondary",
      hoverColor: "hover-theme-secondary"
    },
    {
      title: "Configure Policy",
      description: "Manage leave rules and policies",
      icon: Settings,
      href: "/admin/settings",
      color: "theme-primary-dark",
      iconColor: "text-icon-primary",
      hoverColor: "hover-theme-primary"
    },
    {
      title: "View Reports",
      description: "Access analytics and reports",
      icon: BarChart3,
      href: "/admin/reports",
      color: "theme-primary",
      iconColor: "text-icon-primary",
      hoverColor: "hover-theme-primary"
    }
  ].filter((action) => {
    const feature = featureForPath(action.href);
    return !feature || isFeatureEnabled(user, feature);
  });

  return (
    <div className="frosted-glass rounded-3xl p-4 h-full flex flex-col">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-foreground tracking-wide mb-2">Quick Actions</h3>
        <p className="text-sm text-foreground/70">Essential admin tasks</p>
      </div>

      <div className="space-y-3 flex-1">
        {quickActions.map((action, index) => (
          <Link 
            key={index} 
            href={action.href}
            className="group block flex-1"
          >
            <div 
              className={`frosted-glass rounded-xl p-4 h-full transition-all duration-300 hover:scale-105 hover:shadow-lg cursor-pointer flex flex-col justify-center group ${action.hoverColor}`}
              style={{
                backgroundColor: `rgba(255, 255, 255, 0.3)`,
                backdropFilter: 'blur(20px)',
                boxShadow: `
                  0 4px 6px -1px rgba(0, 0, 0, 0.1),
                  0 2px 4px -1px rgba(0, 0, 0, 0.06),
                  0 0 0 1px rgba(59, 130, 246, 0.05)
                `
              }}
            >
              <div className="flex items-center gap-4">
                <div 
                  className="w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:scale-110"
                  style={{
                    backgroundColor: `hsl(var(--${action.color}) / 0.3)`,
                    boxShadow: `
                      0 2px 4px -1px rgba(0, 0, 0, 0.1),
                      0 1px 2px -1px rgba(0, 0, 0, 0.06)
                    `
                  }}
                >
                  <action.icon className={`w-6 h-6 ${action.iconColor} transition-colors duration-200`} />
                </div>
                
                <div className="flex-1">
                  <h4 className="text-base font-semibold text-foreground transition-colors duration-200" style={{ opacity: 0.95 }}>
                    {action.title}
                  </h4>
                  <p className="text-sm text-foreground/70 mt-1" style={{ opacity: 0.9 }}>
                    {action.description}
                  </p>
                </div>

                <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <ArrowRight className={`w-5 h-5 ${action.iconColor} transition-colors duration-200`} />
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

    </div>
  );
};

export default QuickActionBar;
