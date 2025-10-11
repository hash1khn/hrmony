"use client";

// components/KPIGrid.tsx
import React from 'react';
import KPICard from './KPICard';
import { Users, Building2, Shield, DollarSign, TrendingUp } from 'lucide-react';

const KPIGrid: React.FC = () => {
  return (
    <div className="w-full mx-auto">
      {/* Admin Dashboard KPI Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        {/* Total Employees - Simple display with progress bar */}
        <KPICard
          title="Total Employees"
          value="534"
          description="Active workforce"
          trend="+5%"
          showProgressBar={true}
          progressValue={85}
          animate={true}
          animationDelay={0}
        />

        {/* Departments - Simple display with progress bar */}
        <KPICard
          title="Departments"
          value="12"
          description="Active departments"
          trend="+2"
          showProgressBar={true}
          progressValue={75}
          animate={true}
          animationDelay={200}
        />

        {/* Active HR Managers - Simple display with progress bar */}
        <KPICard
          title="Active HR Managers"
          value="8"
          description="Managing teams"
          trend="+1"
          showProgressBar={true}
          progressValue={80}
          animate={true}
          animationDelay={400}
        />

        {/* Current Payroll Cycle - Simple display with progress bar */}
        <KPICard
          title="Current Payroll Cycle"
          value="Q4 2024"
          description="In progress"
          trend="On track"
          showProgressBar={true}
          progressValue={65}
          animate={true}
          animationDelay={600}
        />

        {/* Attendance Rate - Donut chart for percentage */}
        <KPICard
          title="Attendance Rate"
          value="89%"
          description="Present today"
          trend="+3%"
          showDonut={true}
          progressValue={89}
          animate={true}
          animationDelay={800}
        />
      </div>
    </div>
  );
};

export default KPIGrid;