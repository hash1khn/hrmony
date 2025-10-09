"use client";

// components/KPIGrid.tsx
import React from 'react';
import KPICard from './KPICard';
import ProfileCard from './ProfileCard';

const KPIGrid: React.FC = () => {
  return (
    <div className="w-full mx-auto">
      {/* Modern KPI Row - HR Management metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Qualified Candidates */}
        <KPICard
          title="Qualified Candidates"
          value="15"
          showQualifiedCandidates={true}
          qualifiedData={{
            applied: 45,
            qualified: 15,
          }}
          animate={true}
          animationDelay={0}
        />

        {/* Segmented Circle (match 78% example) */}
        <KPICard 
          title="Onboarding Success Rate" 
          value="78%" 
          showSegmentedCircle={true} 
          progressValue={78}
          animate={true}
          animationDelay={200}
        />

        {/* User Survey Results (bar with hatch lines + frosted pill) */}
        <KPICard
          title="User Survey Results"
          value="78%"
          description="Connect with Real Users"
          showModernBar={true}
          progressValue={78}
          barLabel="Satisfied"
          animate={true}
          animationDelay={400}
        />

        {/* Performance Review Completion */}
        <KPICard
          title="Performance Reviews"
          value="78%"
          description="Completed this quarter"
          showProgressBar={true}
          progressValue={78}
          animate={true}
          animationDelay={600}
        />
      </div>
    </div>
  );
};

export default KPIGrid;