"use client";

import { ChevronDown, ChevronUp, Laptop, MoreVertical } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

const SidebarSection = () => {
  const [expandedSections, setExpandedSections] = useState({
    pension: false,
    devices: true,
    compensation: false,
    benefits: false,
  });

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  return (
    <div className="space-y-4">
      <div 
        className="bg-card rounded-3xl p-6 cursor-pointer"
        onClick={() => toggleSection('pension')}
      >
        <div className="flex items-center justify-between">
          <span className="font-medium">Pension contributions</span>
          {expandedSections.pension ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
        </div>
      </div>

      <div 
        className="bg-card rounded-3xl p-6 cursor-pointer"
        onClick={() => toggleSection('devices')}
      >
        <div className="flex items-center justify-between mb-4">
          <span className="font-medium">Devices</span>
          {expandedSections.devices ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
        </div>
        
        {expandedSections.devices && (
          <div className="flex items-center gap-4 pt-4 border-t">
            <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-blue-500 rounded-xl" />
            <div className="flex-1">
              <div className="font-medium">MacBook Air</div>
              <div className="text-sm text-muted-foreground">Version M1</div>
            </div>
            <Button variant="ghost" size="icon" className="rounded-full">
              <MoreVertical className="h-5 w-5" />
            </Button>
          </div>
        )}
      </div>

      <div 
        className="bg-card rounded-3xl p-6 cursor-pointer"
        onClick={() => toggleSection('compensation')}
      >
        <div className="flex items-center justify-between">
          <span className="font-medium">Compensation Summary</span>
          {expandedSections.compensation ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
        </div>
      </div>

      <div 
        className="bg-card rounded-3xl p-6 cursor-pointer"
        onClick={() => toggleSection('benefits')}
      >
        <div className="flex items-center justify-between">
          <span className="font-medium">Employee Benefits</span>
          {expandedSections.benefits ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
        </div>
      </div>
    </div>
  );
};

export default SidebarSection;
