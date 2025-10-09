import { Building2, FileText, Link2, Users, Clock, DollarSign, Upload, Save } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function OrganizationSetup() {
  return (
    <div className="min-h-screen p-0">
      <div className="space-y-8">
        {/* Header */}
        <div className="pt-8 pb-4">
          <h1 className="text-4xl font-semibold text-foreground mb-2">Organization Setup</h1>
          <p className="text-muted-foreground">Configure your company profile, policies, and integrations</p>
        </div>

        <Tabs defaultValue="profile" className="space-y-6">
          <TabsList className="bg-muted/20 backdrop-blur-sm border border-white/20 rounded-full p-1 shadow-lg">
            <TabsTrigger value="profile" className="rounded-full px-4 py-2 text-sm font-medium">
              <Building2 className="mr-2 h-4 w-4" />
              Company Profile
            </TabsTrigger>
            <TabsTrigger value="policies" className="rounded-full px-4 py-2 text-sm font-medium">
              <FileText className="mr-2 h-4 w-4" />
              Policies
            </TabsTrigger>
            <TabsTrigger value="integrations" className="rounded-full px-4 py-2 text-sm font-medium">
              <Link2 className="mr-2 h-4 w-4" />
              Integrations
            </TabsTrigger>
          </TabsList>

          {/* Company Profile */}
          <TabsContent value="profile">
            <div className="frosted-glass rounded-3xl p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Building2 className="h-5 w-5 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">Company Information</h3>
              </div>
              
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="companyName" className="text-sm font-medium text-foreground/80">Company Name</Label>
                    <Input id="companyName" placeholder="Enter company name" className="rounded-xl border-white/20 bg-background/50" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="companyEmail" className="text-sm font-medium text-foreground/80">Company Email</Label>
                    <Input id="companyEmail" type="email" placeholder="company@example.com" className="rounded-xl border-white/20 bg-background/50" />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="address" className="text-sm font-medium text-foreground/80">Address</Label>
                  <Input id="address" placeholder="Enter company address" className="rounded-xl border-white/20 bg-background/50" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="departments" className="text-sm font-medium text-foreground/80">Departments (comma separated)</Label>
                  <Input id="departments" placeholder="Engineering, HR, Sales, Marketing" className="rounded-xl border-white/20 bg-background/50" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="logo" className="text-sm font-medium text-foreground/80">Company Logo</Label>
                  <div className="flex items-center gap-3">
                    <Input id="logo" type="file" className="rounded-xl border-white/20 bg-background/50" />
                    <Upload className="h-4 w-4 text-muted-foreground" />
                  </div>
                </div>

                <Button className="rounded-full bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-2">
                  <Save className="mr-2 h-4 w-4" />
                  Save Changes
                </Button>
              </div>
            </div>
          </TabsContent>

          {/* Policies */}
          <TabsContent value="policies">
            <div className="space-y-6">
              {/* Leave Policies */}
              <div className="frosted-glass rounded-3xl p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Users className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold">Leave Policies</h3>
                </div>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="annualLeave" className="text-sm font-medium text-foreground/80">Annual Leave Days</Label>
                      <Input id="annualLeave" type="number" placeholder="20" className="rounded-xl border-white/20 bg-background/50" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="sickLeave" className="text-sm font-medium text-foreground/80">Sick Leave Days</Label>
                      <Input id="sickLeave" type="number" placeholder="10" className="rounded-xl border-white/20 bg-background/50" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Working Hours */}
              <div className="frosted-glass rounded-3xl p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Clock className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold">Working Hours</h3>
                </div>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="startTime" className="text-sm font-medium text-foreground/80">Start Time</Label>
                      <Input id="startTime" type="time" className="rounded-xl border-white/20 bg-background/50" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="endTime" className="text-sm font-medium text-foreground/80">End Time</Label>
                      <Input id="endTime" type="time" className="rounded-xl border-white/20 bg-background/50" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Payroll Settings */}
              <div className="frosted-glass rounded-3xl p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <DollarSign className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold">Payroll Settings</h3>
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="payrollCycle" className="text-sm font-medium text-foreground/80">Payroll Cycle</Label>
                    <Input id="payrollCycle" placeholder="Monthly" className="rounded-xl border-white/20 bg-background/50" />
                  </div>
                </div>
              </div>

              <Button className="rounded-full bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-2">
                <Save className="mr-2 h-4 w-4" />
                Save All Policies
              </Button>
            </div>
          </TabsContent>

          {/* Integrations */}
          <TabsContent value="integrations">
            <div className="space-y-6">
              {/* Google Calendar */}
              <div className="frosted-glass rounded-3xl p-8">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Link2 className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold">Google Calendar</h3>
                      <p className="text-sm text-muted-foreground">Sync events and meetings</p>
                    </div>
                  </div>
                  <Button variant="outline" className="rounded-full border-white/20 hover:bg-background/50">
                    Connect
                  </Button>
                </div>
              </div>

              {/* Microsoft Graph */}
              <div className="frosted-glass rounded-3xl p-8">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Link2 className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold">Microsoft Graph</h3>
                      <p className="text-sm text-muted-foreground">Integrate with Microsoft 365</p>
                    </div>
                  </div>
                  <Button variant="outline" className="rounded-full border-white/20 hover:bg-background/50">
                    Connect
                  </Button>
                </div>
              </div>

              {/* Brevo Email */}
              <div className="frosted-glass rounded-3xl p-8">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Link2 className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold">Brevo Email</h3>
                      <p className="text-sm text-muted-foreground">Send automated emails</p>
                    </div>
                  </div>
                  <Button variant="outline" className="rounded-full border-white/20 hover:bg-background/50">
                    Connect
                  </Button>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
