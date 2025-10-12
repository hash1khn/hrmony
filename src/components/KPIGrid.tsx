"use client";

import React from "react";
import KPICard from "./KPICard";
import { Users, Shield, DollarSign } from "lucide-react";

const KPIGrid: React.FC = () => {
  const handleHRFilter = (status: string) => {
    console.log("Filter by:", status);
  };

  return (
    <div className="w-full mx-auto space-y-8">

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        {/* Total Employees */}
        <KPICard
          title="Total Employees"
          value="534"
          description="Active workforce"
          trend="+5% since last month"
          interactiveElement="sparkline"
          animationDelay={0}
        />

        {/* HR Managers */}
        <KPICard
          title="HR Managers"
          value="10"
          description="8 Active • 2 Inactive"
          trend="+1 this month"
          interactiveElement="donut"
          onSegmentClick={handleHRFilter}
          animationDelay={200}
        />

        {/* Current Payroll Cycle */}
        <KPICard
          title="Current Payroll Cycle"
          value="Q4 2024"
          description="In progress"
          trend="On track"
          interactiveElement="modal"
          animationDelay={400}
        />
      </div>
    </div>
  );
};

export default KPIGrid;
