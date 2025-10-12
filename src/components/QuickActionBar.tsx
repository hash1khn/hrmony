"use client";

import React from "react";
import { UserPlus, Users, Settings, BarChart3, ArrowRight } from "lucide-react";
import Link from "next/link";

const QuickActionBar: React.FC = () => {
  const quickActions = [
    {
      title: "Create HR Manager",
      description: "Add new HR manager accounts",
      icon: UserPlus,
      href: "/admin/hr-management",
      color: "bg-status-present/20",
      iconColor: "text-status-present",
      hoverColor: "hover:bg-status-present/30"
    },
    {
      title: "Add Employee",
      description: "Create new employee profiles",
      icon: Users,
      href: "/admin/employees",
      color: "bg-status-absent/20",
      iconColor: "text-status-absent",
      hoverColor: "hover:bg-status-absent/30"
    },
    {
      title: "Configure Policy",
      description: "Manage leave rules and policies",
      icon: Settings,
      href: "/admin/settings",
      color: "bg-status-leave/20",
      iconColor: "text-status-leave",
      hoverColor: "hover:bg-status-leave/30"
    },
    {
      title: "View Reports",
      description: "Access analytics and reports",
      icon: BarChart3,
      href: "/admin/reports",
      color: "bg-status-present/20",
      iconColor: "text-status-present",
      hoverColor: "hover:bg-status-present/30"
    }
  ];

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
              className="frosted-glass rounded-xl p-4 h-full transition-all duration-300 hover:scale-105 hover:shadow-lg cursor-pointer flex flex-col justify-center group"
              style={{
                backgroundColor: `hsl(var(--${action.color.replace('bg-', '').replace('/20', '')}) / 0.15)`,
                borderColor: `hsl(var(--${action.color.replace('bg-', '').replace('/20', '')}) / 0.3)`,
                border: '1px solid'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = `hsl(var(--${action.color.replace('bg-', '').replace('/20', '')}) / 0.25)`;
                e.currentTarget.style.borderColor = `hsl(var(--${action.color.replace('bg-', '').replace('/20', '')}) / 0.5)`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = `hsl(var(--${action.color.replace('bg-', '').replace('/20', '')}) / 0.15)`;
                e.currentTarget.style.borderColor = `hsl(var(--${action.color.replace('bg-', '').replace('/20', '')}) / 0.3)`;
              }}
            >
              <div className="flex items-center gap-4">
                <div 
                  className="w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:scale-110"
                  style={{
                    backgroundColor: `hsl(var(--${action.color.replace('bg-', '').replace('/20', '')}) / 0.3)`,
                    border: `1px solid hsl(var(--${action.color.replace('bg-', '').replace('/20', '')}) / 0.5)`
                  }}
                >
                  <action.icon className={`w-6 h-6 ${action.iconColor}`} />
                </div>
                
                <div className="flex-1">
                  <h4 className={`text-base font-semibold text-foreground group-hover:${action.iconColor} transition-colors`}>
                    {action.title}
                  </h4>
                  <p className="text-sm text-foreground/70 mt-1">
                    {action.description}
                  </p>
                </div>

                <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <ArrowRight className={`w-5 h-5 ${action.iconColor}`} />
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
