"use client";

import React from "react";
import { User, LogOut, UserCircle } from "lucide-react";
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
import { useRouter } from "next/navigation";

interface UserDropdownProps {
  className?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const UserDropdown: React.FC<UserDropdownProps> = ({ className, open, onOpenChange }) => {
  const { user, logout } = useAuth();
  const router = useRouter();

  const getProfileRoute = () => {
    const r = user?.role;
    if (r === 'admin') return '/admin/settings';
    if (r === 'hr_manager') return '/hr-manager/profile';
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
    <DropdownMenu open={open} onOpenChange={onOpenChange} modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={className}
          aria-label="Account menu"
        >
          <User aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent 
        className="w-64"
        align="end"
        sideOffset={8}
      >
        <DropdownMenuLabel className="flex items-center gap-3 p-3">
          <div className="flex items-center justify-center w-10 h-10 bg-primary/10 rounded-full">
            <span className="text-sm font-semibold text-primary">
              {getUserInitials()}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-foreground">
              {getUserDisplayName()}
            </span>
            <span className="text-xs text-muted-foreground">
              {user?.email}
            </span>
            <span className="text-xs text-primary font-medium capitalize">
              {user?.role?.replace('_', ' ')}
            </span>
          </div>
        </DropdownMenuLabel>
        
        <DropdownMenuSeparator />
        
        <DropdownMenuItem
          className="flex items-center gap-3 p-3 cursor-pointer"
          onClick={() => router.push(getProfileRoute())}
        >
          <UserCircle className="h-4 w-4" />
          <span className="text-sm">Profile</span>
        </DropdownMenuItem>
        
        <DropdownMenuSeparator />
        
        <DropdownMenuItem 
          className="flex items-center gap-3 p-3 cursor-pointer text-destructive"
          onClick={handleLogout}
        >
          <LogOut className="h-4 w-4" />
          <span className="text-sm font-medium">Log out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default UserDropdown;
