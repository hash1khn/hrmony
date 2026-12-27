"use client";

import React from 'react';

import { useAuth } from '@/contexts/AuthContext';

import EmployeeManagement from '@/components/EmployeeManagement';

export default function HRManagerEmployeeManagement() {
  const { user } = useAuth();
  
  // Ensure only HR Managers can access this page
  // (removed in favor of layout-level AuthGuard)

  return <EmployeeManagement />;
}
