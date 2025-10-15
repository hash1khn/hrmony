"use client";

import React from "react";
import KPICard from "./KPICard";
import TotalEmployeeCard from "./TotalEmployeeCard";
import { Users, Shield, DollarSign } from "lucide-react";

const KPIGrid: React.FC = () => {
  const handleHRFilter = (status: string) => {
    console.log("Filter by:", status);
  };

  return (
    <div className="w-full mx-auto space-y-6 sm:space-y-8">

      {/* KPI Cards Row - Zoom Stable Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 items-start lg:items-stretch">
        {/* Total Employees - Donut Chart */}
        <TotalEmployeeCard />

        {/* Departments Count */}
        <KPICard
          title="Departments Count"
          value="12"
          description="8 Active • 4 Inactive"
          trend="+2 this month"
          interactiveImage="departments"
          animationDelay={200}
        />

        {/* Current Payroll Cycle */}
        <KPICard
          title="Current Payroll Cycle"
          value="Q4 2024"
          description="In progress"
          trend="On track"
          interactiveImage="payroll"
          animationDelay={400}
        />

        {/* Leave Requests */}
        <KPICard
          title="Leave Requests"
          value="8"
          description="Pending approval"
          trend="+2 this week"
          interactiveImage="leave-requests"
          animationDelay={600}
        />
      </div>
    </div>
  );
};

export default KPIGrid;
