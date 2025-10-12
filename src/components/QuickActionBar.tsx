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
      color: "bg-primary/20",
      iconColor: "text-primary",
      hoverColor: "hover:bg-primary/30"
    },
    {
      title: "Add Employee",
      description: "Create new employee profiles",
      icon: Users,
      href: "/admin/employees",
      color: "bg-secondary/20",
      iconColor: "text-secondary",
      hoverColor: "hover:bg-secondary/30"
    },
    {
      title: "Configure Policy",
      description: "Manage leave rules and policies",
      icon: Settings,
      href: "/admin/settings",
      color: "bg-chart-1/20",
      iconColor: "text-chart-1",
      hoverColor: "hover:bg-chart-1/30"
    },
    {
      title: "View Reports",
      description: "Access analytics and reports",
      icon: BarChart3,
      href: "/admin/reports",
      color: "bg-chart-2/20",
      iconColor: "text-chart-2",
      hoverColor: "hover:bg-chart-2/30"
    }
  ];

  return (
    <div className="frosted-glass rounded-3xl p-6 h-full">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-foreground tracking-wide mb-2">Quick Actions</h3>
        <p className="text-sm text-foreground/70">Essential admin tasks</p>
      </div>

      <div className="space-y-4">
        {quickActions.map((action, index) => (
          <Link 
            key={index} 
            href={action.href}
            className="group block"
          >
            <div className={`
              frosted-glass rounded-2xl p-4 
              transition-all duration-300 
              hover:scale-105 hover:shadow-lg
              border border-white/20 hover:border-white/40
              ${action.hoverColor}
              cursor-pointer
            `}>
              <div className="flex items-center gap-4">
                <div className={`
                  w-12 h-12 rounded-2xl flex items-center justify-center
                  ${action.color}
                  transition-all duration-300 group-hover:scale-110
                `}>
                  <action.icon className={`w-6 h-6 ${action.iconColor}`} />
                </div>
                
                <div className="flex-1">
                  <h4 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                    {action.title}
                  </h4>
                  <p className="text-sm text-foreground/70 mt-1">
                    {action.description}
                  </p>
                </div>

                <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <ArrowRight className="w-5 h-5 text-primary" />
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Footer */}
      <div className="mt-8 pt-4 border-t border-white/20">
        <div className="text-center">
          <p className="text-xs text-foreground/60">
            Need help? Contact support
          </p>
        </div>
      </div>
    </div>
  );
};

export default QuickActionBar;
