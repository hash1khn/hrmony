"use client";

import React from "react";
import { User, LogOut, Settings, UserCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/hooks/useTheme";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

interface UserDropdownProps {
  className?: string;
  style?: React.CSSProperties;
}

const UserDropdown: React.FC<UserDropdownProps> = ({ className, style }) => {
  const { user, logout } = useAuth();
  const { theme, cssVariables, role } = useTheme();
  const router = useRouter();

  const getProfileRoute = () => {
    const r = user?.role ?? role;
    if (r === 'admin') return '/admin/settings';
    if (r === 'hr_manager') return '/hr-manager/settings';
    return '/employee/profile';
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const getUserDisplayName = () => {
    if (user?.first_name && user?.last_name) {
      return `${user.first_name} ${user.last_name}`;
    }
    return user?.email || "User";
  };

  const getUserInitials = () => {
    if (user?.first_name && user?.last_name) {
      return `${user.first_name[0]}${user.last_name[0]}`.toUpperCase();
    }
    return user?.email?.[0]?.toUpperCase() || "U";
  };

  // Don't render if user data is not available
  if (!user) {
    return null;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={`bg-white/10 backdrop-blur-md border border-white/10 hover:bg-white/20 text-gray-700 hover:text-gray-900 rounded-full w-16 h-16 transition-all duration-300 hover:scale-110 ${className}`}
          style={style}
        >
          <User className="h-8 w-8 font-bold stroke-[2.5]" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent 
        className="w-64 bg-white/95 backdrop-blur-md border border-white/20 shadow-lg"
        align="end"
        sideOffset={8}
        style={cssVariables}
      >
        <DropdownMenuLabel className="flex items-center gap-3 p-3">
          <div className={`flex items-center justify-center w-10 h-10 ${theme.primary}/10 rounded-full`}>
            <span className={`text-sm font-semibold ${theme.primaryText}`}>
              {getUserInitials()}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-gray-900">
              {getUserDisplayName()}
            </span>
            <span className="text-xs text-gray-500">
              {user?.email}
            </span>
            <span className={`text-xs ${theme.primaryText} font-medium capitalize`}>
              {user?.role?.replace('_', ' ')}
            </span>
          </div>
        </DropdownMenuLabel>
        
        <DropdownMenuSeparator />
        
        <DropdownMenuItem
          className="flex items-center gap-3 p-3 cursor-pointer hover:bg-gray-50"
          onClick={() => router.push(getProfileRoute())}
        >
          <UserCircle className={`h-4 w-4 ${theme.primaryText}`} />
          <span className="text-sm">Profile</span>
        </DropdownMenuItem>
        
        <DropdownMenuSeparator />
        
        <DropdownMenuItem 
          className={`flex items-center gap-3 p-3 cursor-pointer hover:bg-red-50 text-red-600 hover:text-red-700`}
          onClick={handleLogout}
        >
          <LogOut className="h-4 w-4" />
          <span className="text-sm font-medium">Logout</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default UserDropdown;
