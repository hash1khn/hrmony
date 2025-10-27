"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  MessageCircle, 
  X, 
  HelpCircle, 
  Calendar, 
  Users, 
  FileText,
  Clock,
  TrendingUp,
  Sparkles,
  Bot
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { getRoleTheme, getThemeClasses } from "@/lib/theme";
import { UserRole } from "@/types/auth.types";

interface VirtualHRAssistantProps {
  className?: string;
}

const VirtualHRAssistant: React.FC<VirtualHRAssistantProps> = ({ className }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [currentMessage, setCurrentMessage] = useState(0);
  const [hasInteracted, setHasInteracted] = useState(false);
  const { user } = useAuth();

  // Get role-based theme
  const theme = getRoleTheme(user?.role);
  const themeClasses = getThemeClasses(user?.role);

  // Role-specific quick actions and colors
  const getRoleBasedQuickActions = (role?: UserRole) => {
    const baseActions = [
      { icon: Calendar, label: "Leave Request", color: "bg-blue-500" },
      { icon: Clock, label: "Time Tracking", color: "bg-green-500" },
      { icon: Users, label: "Team Directory", color: "bg-purple-500" },
      { icon: FileText, label: "HR Policies", color: "bg-orange-500" },
      { icon: TrendingUp, label: "Performance", color: "bg-pink-500" },
      { icon: HelpCircle, label: "Help Center", color: "bg-indigo-500" },
    ];

    switch (role) {
      case UserRole.SUPER_ADMIN:
        return [
          { icon: Users, label: "Organizations", color: "bg-red-500" },
          { icon: FileText, label: "System Settings", color: "bg-red-600" },
          { icon: TrendingUp, label: "Analytics", color: "bg-red-700" },
          { icon: HelpCircle, label: "Support", color: "bg-red-400" },
          { icon: Calendar, label: "Audit Log", color: "bg-red-300" },
          { icon: Clock, label: "System Health", color: "bg-red-800" },
        ];
      case UserRole.ADMIN:
        return [
          { icon: Users, label: "Recruitment", color: "bg-blue-500" },
          { icon: Calendar, label: "Leave Management", color: "bg-blue-600" },
          { icon: TrendingUp, label: "Reports", color: "bg-blue-700" },
          { icon: FileText, label: "Policies", color: "bg-blue-400" },
          { icon: Clock, label: "Attendance", color: "bg-blue-300" },
          { icon: HelpCircle, label: "Help Center", color: "bg-blue-800" },
        ];
      case UserRole.HR_MANAGER:
        return [
          { icon: Users, label: "Employee Mgmt", color: "bg-purple-500" },
          { icon: Calendar, label: "Leave Requests", color: "bg-purple-600" },
          { icon: Clock, label: "Attendance", color: "bg-purple-700" },
          { icon: TrendingUp, label: "Performance", color: "bg-purple-400" },
          { icon: FileText, label: "Tickets", color: "bg-purple-300" },
          { icon: HelpCircle, label: "Support", color: "bg-purple-800" },
        ];
      case UserRole.EMPLOYEE:
        return [
          { icon: Calendar, label: "Apply Leave", color: "bg-green-500" },
          { icon: Clock, label: "Check In/Out", color: "bg-green-600" },
          { icon: Users, label: "Colleagues", color: "bg-green-700" },
          { icon: FileText, label: "My Profile", color: "bg-green-400" },
          { icon: TrendingUp, label: "My Performance", color: "bg-green-300" },
          { icon: HelpCircle, label: "Help Center", color: "bg-green-800" },
        ];
      default:
        return baseActions;
    }
  };

  const quickActions = getRoleBasedQuickActions(user?.role);

  // Role-specific welcome messages
  const getRoleBasedMessages = (role?: UserRole) => {
    switch (role) {
      case UserRole.SUPER_ADMIN:
        return [
          "Hi! I'm your System Admin Assistant 🔧",
          "Need to manage organizations?",
          "Want to check system health?",
          "Looking for audit logs?",
          "I'm here to help! ⚡",
        ];
      case UserRole.ADMIN:
        return [
          "Hi! I'm your Admin Assistant 👨‍💼",
          "Need help with recruitment?",
          "Want to manage employees?",
          "Looking for reports?",
          "I'm here to help! 📊",
        ];
      case UserRole.HR_MANAGER:
        return [
          "Hi! I'm your HR Manager Assistant 👩‍💼",
          "Need help with leave requests?",
          "Want to check attendance?",
          "Looking for employee data?",
          "I'm here to help! 📋",
        ];
      case UserRole.EMPLOYEE:
        return [
          "Hi! I'm your Employee Assistant 👤",
          "Need to apply for leave?",
          "Want to check your schedule?",
          "Looking for your profile?",
          "I'm here to help! 🌟",
        ];
      default:
        return [
          "Hi! I'm your Virtual HR Assistant 🤖",
          "Need help with HR tasks?",
          "Want to check your status?",
          "Looking for information?",
          "I'm here to help! ✨",
        ];
    }
  };

  const welcomeMessages = getRoleBasedMessages(user?.role);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentMessage((prev) => (prev + 1) % welcomeMessages.length);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setIsAnimating(true);
      const timer = setTimeout(() => setIsAnimating(false), 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const handleQuickAction = (action: string) => {
    // Here you can add navigation logic or API calls
    console.log(`Quick action: ${action}`);
    // For now, just show a simple alert
    alert(`Opening ${action}...`);
  };

  const handleToggle = () => {
    if (!hasInteracted) {
      setHasInteracted(true);
    }
    setIsOpen(!isOpen);
  };

  // Don't render if user is not authenticated
  if (!user) {
    return null;
  }

  return (
    <div className={cn("fixed bottom-6 right-6 z-50", className)}>
      {/* Chat Panel */}
      {isOpen && (
        <Card className={cn(
          "mb-4 w-80 shadow-2xl border-0 bg-white/95 backdrop-blur-sm",
          "animate-slide-in-from-bottom",
          isAnimating && "scale-105"
        )}>
          <CardContent className="p-4">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Bot 
                    className="h-6 w-6" 
                    style={{ color: theme.primaryColor }}
                  />
                  <Sparkles 
                    className="h-3 w-3 absolute -top-1 -right-1 animate-pulse" 
                    style={{ color: theme.accentColor }}
                  />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">
                    {user?.role === UserRole.SUPER_ADMIN && "System Admin Assistant"}
                    {user?.role === UserRole.ADMIN && "Admin Assistant"}
                    {user?.role === UserRole.HR_MANAGER && "HR Manager Assistant"}
                    {user?.role === UserRole.EMPLOYEE && "Employee Assistant"}
                    {!user?.role && "Virtual HR Assistant"}
                  </h3>
                  <Badge 
                    variant="secondary" 
                    className="text-xs"
                    style={{
                      backgroundColor: `${theme.primaryColor}20`,
                      color: theme.primaryColor,
                      borderColor: theme.primaryColor,
                    }}
                  >
                    Online
                  </Badge>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsOpen(false)}
                className="h-8 w-8 p-0 hover:bg-gray-100"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* Welcome Message */}
            <div className={cn(
              "mb-4 p-3 rounded-lg border",
              `bg-gradient-to-r ${theme.bgGradient}`,
              `border-[${theme.primaryColor}]/20`
            )}>
              <p className="text-sm text-gray-700 animate-fade-in">
                {welcomeMessages[currentMessage]}
              </p>
            </div>

            {/* Quick Actions */}
            <div className="space-y-2">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Quick Actions</h4>
              <div className="grid grid-cols-2 gap-2">
                {quickActions.map((action, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    onClick={() => handleQuickAction(action.label)}
                    className={cn(
                      "h-auto p-3 flex flex-col items-center gap-2 hover:shadow-md transition-all duration-200",
                      "hover:scale-105 border-gray-200 hover:border-gray-300"
                    )}
                  >
                    <div className={cn(
                      "p-2 rounded-full text-white",
                      action.color
                    )}>
                      <action.icon className="h-4 w-4" />
                    </div>
                    <span className="text-xs font-medium text-gray-700">
                      {action.label}
                    </span>
                  </Button>
                ))}
              </div>
            </div>

            {/* Chat Input */}
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 justify-start text-gray-500"
                  onClick={() => handleQuickAction("Start Chat")}
                >
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Ask me anything...
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Floating Action Button */}
      <Button
        onClick={handleToggle}
        className={cn(
          "h-14 w-14 rounded-full shadow-lg hover:shadow-xl transition-all duration-300",
          "border-0 text-white relative overflow-hidden group",
          "animate-float hover:animate-none",
          !hasInteracted && "animate-wiggle",
          isOpen && "rotate-45"
        )}
        style={{
          background: `linear-gradient(135deg, ${theme.primaryColor}, ${theme.secondaryColor})`,
        }}
        size="lg"
      >
        {/* Animated Background */}
        <div 
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{
            background: `linear-gradient(135deg, ${theme.accentColor}, ${theme.primaryColor})`,
          }}
        />
        
        {/* Icon */}
        <div className="relative z-10">
          {isOpen ? (
            <X className="h-6 w-6 transition-transform duration-300" />
          ) : (
            <div className="relative">
              <Bot className="h-6 w-6 transition-transform duration-300" />
              <Sparkles className="h-3 w-3 text-yellow-300 absolute -top-1 -right-1 animate-pulse" />
            </div>
          )}
        </div>

        {/* Pulse Animation */}
        <div 
          className="absolute inset-0 rounded-full border-2 animate-pulse-glow opacity-20"
          style={{
            borderColor: theme.accentColor,
          }}
        />
      </Button>

      {/* Notification Badge */}
      <div 
        className="absolute -top-2 -right-2 h-6 w-6 rounded-full flex items-center justify-center text-white text-xs font-bold animate-pulse"
        style={{
          backgroundColor: theme.accentColor,
        }}
      >
        3
      </div>
    </div>
  );
};

export default VirtualHRAssistant;
