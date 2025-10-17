"use client";

import React from 'react';
import { Card } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types/auth.types';
import EmployeeManagement from '@/components/EmployeeManagement';

export default function HRManagerEmployeeManagement() {
  const { user } = useAuth();
  
  // Ensure only HR Managers can access this page
  if (user?.role !== UserRole.HR_MANAGER) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="p-8 text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h1>
          <p className="text-gray-600">You don't have permission to access this page.</p>
        </Card>
      </div>
    );
  }

  return <EmployeeManagement />;
}
