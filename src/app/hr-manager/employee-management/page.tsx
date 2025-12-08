"use client";

import React from 'react';
import { Card } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types/auth.types';
import EmployeeManagement from '@/components/EmployeeManagement';

export default function HRManagerEmployeeManagement() {
  const { user } = useAuth();
  
  // Ensure only HR Managers can access this page
  // (removed in favor of layout-level AuthGuard)

  return <EmployeeManagement />;
}
