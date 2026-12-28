"use client";

import { useState, useEffect } from 'react';
import { Building2, Users, Clock, AlertTriangle, Calculator, Calendar, CalendarDays, Settings } from 'lucide-react';
import { Tabs, TabsContent } from '@/components/ui/tabs';
import { TaxSlabsCard } from '@/components/payroll/TaxSlabsCard';
import { CompanyProfileCard } from '@/components/organization/CompanyProfileCard';
import { DepartmentsTab } from '@/components/organization/DepartmentsTab';
import { LeaveTypesTab } from '@/components/organization/LeaveTypesTab';
import { LeavePoliciesTab } from '@/components/organization/LeavePoliciesTab';
import { PenaltiesTab } from '@/components/organization/PenaltiesTab';
import { ShiftsTab } from '@/components/organization/ShiftsTab';
import { HolidaysTab } from '@/components/organization/HolidaysTab';
import { CalendarEventsTab } from '@/components/organization/CalendarEventsTab';

const ORGANIZATION_SETUP_TAB_IDS = [
  'profile',
  'departments',
  'leave-types',
  'leave-policies',
  'penalties',
  'tax-slabs',
  'shifts',
  'holidays',
  'calendar',
] as const;

export default function OrganizationSetup() {
  const [currentStep, setCurrentStep] = useState('profile');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const tab = new URLSearchParams(window.location.search).get('tab');
    if (tab && (ORGANIZATION_SETUP_TAB_IDS as readonly string[]).includes(tab)) {
      setCurrentStep(tab);
    }
  }, []);

  const steps = [
    { id: 'profile', label: 'Company Profile', icon: Building2 },
    { id: 'departments', label: 'Departments', icon: Users },
    { id: 'leave-types', label: 'Leave Types', icon: Clock },
    { id: 'leave-policies', label: 'Leave Policies', icon: Clock },
    { id: 'penalties', label: 'Penalties', icon: AlertTriangle },
    { id: 'tax-slabs', label: 'Tax Slabs', icon: Calculator },
    { id: 'shifts', label: 'Shifts', icon: Settings },
    { id: 'holidays', label: 'Holidays', icon: CalendarDays },
    { id: 'calendar', label: 'Calendar Events', icon: Calendar },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Organization setup</h1>
          <p className="text-foreground/70 mt-2">Configure your company profile, departments, and policies</p>
        </div>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-8">
        <nav
          aria-label="Organization settings"
          className="flex gap-1 overflow-x-auto rounded-xl border bg-card p-2 lg:w-60 lg:shrink-0 lg:flex-col lg:overflow-visible"
        >
          {steps.map(({ id, label, icon: Icon }) => {
            const current = id === currentStep;
            return (
              <button
                key={id}
                type="button"
                aria-current={current ? 'page' : undefined}
                onClick={() => setCurrentStep(id)}
                className={`flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  current ? 'bg-primary/10 font-semibold text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {label}
              </button>
            );
          })}
        </nav>

        {/* Content Area */}
        <div className="min-w-0 flex-1">
          <Tabs value={currentStep} onValueChange={setCurrentStep} className="space-y-6">

        <TabsContent value="profile" forceMount hidden={currentStep !== 'profile'} className="space-y-6">
          <CompanyProfileCard />
        </TabsContent>

        <TabsContent value="departments" forceMount hidden={currentStep !== 'departments'} className="space-y-6">
          <DepartmentsTab />
        </TabsContent>

        <TabsContent value="leave-types" forceMount hidden={currentStep !== 'leave-types'} className="space-y-6">
          <LeaveTypesTab />
        </TabsContent>

        <TabsContent value="leave-policies" forceMount hidden={currentStep !== 'leave-policies'} className="space-y-6">
          <LeavePoliciesTab />
        </TabsContent>

        <TabsContent value="penalties" forceMount hidden={currentStep !== 'penalties'} className="space-y-6">
          <PenaltiesTab />
        </TabsContent>

        <TabsContent value="tax-slabs" className="space-y-6">
          <TaxSlabsCard />
        </TabsContent>

        <TabsContent value="shifts" forceMount hidden={currentStep !== 'shifts'} className="space-y-6">
          <ShiftsTab />
        </TabsContent>

        <TabsContent value="holidays" forceMount hidden={currentStep !== 'holidays'} className="space-y-6">
          <HolidaysTab />
        </TabsContent>

        <TabsContent value="calendar" forceMount hidden={currentStep !== 'calendar'} className="space-y-6">
          <CalendarEventsTab />
        </TabsContent>

          </Tabs>
        </div>
      </div>
    </div>
  );
}
