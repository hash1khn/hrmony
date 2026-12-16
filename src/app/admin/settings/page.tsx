"use client";

import React, { useEffect, useState } from "react";
import { User, Bell, Lock, Palette, Sparkles, Ticket, UserCheck, CalendarCheck } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/components/ui/use-toast";
import AiUsagePanel from "@/components/admin/AiUsagePanel";
import { UserRole } from "@/types/auth.types";
import { NotificationPreferencesCard } from "@/components/settings/NotificationPreferencesCard";
import { ProbationDefaultCard } from "@/components/settings/ProbationDefaultCard";
import { LeaveApprovalSettingsCard } from "@/components/settings/LeaveApprovalSettingsCard";
import { TicketQuestionsCard } from "@/components/settings/TicketQuestionsCard";
import {
  NOTIFICATION_CATEGORIES,
  type NotificationCategory,
} from "@/types/notification.types";

const ADMIN_OWN_CATEGORIES: readonly NotificationCategory[] = ["tickets"];

export default function Settings() {
  const { user } = useAuth();
  const { toast } = useToast();
  const hasOrganization = user?.role !== UserRole.SUPER_ADMIN;
  const showEmployees = user?.role === UserRole.ADMIN;
  const showLeaveApprovals = user?.role === UserRole.ADMIN;

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [orgDefaultsVersion, setOrgDefaultsVersion] = useState(0);

  useEffect(() => {
    if (user) {
      setFirstName(user.first_name ?? "");
      setLastName(user.last_name ?? "");
      setEmail(user.email ?? "");
      setPhone(user.phone ?? "");
    }
  }, [user]);

  const handleSaveAccount = () => {
    toast({
      title: "Settings saved",
      description: "Profile updates must be done via the API. Contact an administrator.",
    });
  };

  return (
    <div className="min-h-screen bg-white p-4 lg:p-6 xl:p-8">
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-4xl font-semibold text-foreground mb-2">Settings</h1>
          <p className="text-muted-foreground">Manage your account and application preferences</p>
        </div>

        <Tabs defaultValue="account" className="space-y-6">
          <TabsList className="glass rounded-full p-1 max-w-full overflow-x-auto justify-start">
            <TabsTrigger value="account" className="rounded-full">
              <User className="mr-2 h-4 w-4" />
              Account
            </TabsTrigger>
            <TabsTrigger value="notifications" className="rounded-full">
              <Bell className="mr-2 h-4 w-4" />
              Notifications
            </TabsTrigger>
            {hasOrganization && (
              <TabsTrigger value="tickets" className="rounded-full">
                <Ticket className="mr-2 h-4 w-4" />
                Tickets
              </TabsTrigger>
            )}
            {showEmployees && (
              <TabsTrigger value="employees" className="rounded-full">
                <UserCheck className="mr-2 h-4 w-4" />
                Employees
              </TabsTrigger>
            )}
            {showLeaveApprovals && (
              <TabsTrigger value="leave-approvals" className="rounded-full">
                <CalendarCheck className="mr-2 h-4 w-4" />
                Leave approvals
              </TabsTrigger>
            )}
            <TabsTrigger value="security" className="rounded-full">
              <Lock className="mr-2 h-4 w-4" />
              Security
            </TabsTrigger>
            <TabsTrigger value="appearance" className="rounded-full">
              <Palette className="mr-2 h-4 w-4" />
              Appearance
            </TabsTrigger>
            {hasOrganization && (
              <TabsTrigger value="ai-usage" className="rounded-full">
                <Sparkles className="mr-2 h-4 w-4" />
                AI usage
              </TabsTrigger>
            )}
          </TabsList>

          {/* Account Settings */}
          <TabsContent value="account">
            <Card className="glass rounded-3xl p-8 border-0">
              <h3 className="text-xl font-semibold mb-6">Account Information</h3>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name</Label>
                    <Input
                      id="firstName"
                      value={firstName}
                      readOnly
                      className="rounded-xl bg-muted/30"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input
                      id="lastName"
                      value={lastName}
                      readOnly
                      className="rounded-xl bg-muted/30"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    readOnly
                    className="rounded-xl bg-muted/30"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={phone || "—"}
                    readOnly
                    className="rounded-xl bg-muted/30"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="role">Role</Label>
                  <Input
                    id="role"
                    value={user?.role?.replace("_", " ") ?? ""}
                    readOnly
                    className="rounded-xl bg-muted/30 capitalize"
                  />
                </div>

                <p className="text-sm text-muted-foreground">
                  To update your profile information, contact a system administrator.
                </p>

                <Button className="rounded-full" onClick={handleSaveAccount}>
                  Save Changes
                </Button>
              </div>
            </Card>
          </TabsContent>

          {/* Notification Settings */}
          <TabsContent value="notifications">
            <div className="space-y-6">
              <NotificationPreferencesCard
                scope="organization"
                categories={NOTIFICATION_CATEGORIES}
                onSaved={() => setOrgDefaultsVersion((v) => v + 1)}
              />
              <NotificationPreferencesCard
                scope="user"
                categories={ADMIN_OWN_CATEGORIES}
                refreshKey={orgDefaultsVersion}
              />
            </div>
          </TabsContent>

          {hasOrganization && (
            <TabsContent value="tickets">
              <TicketQuestionsCard />
            </TabsContent>
          )}
          {showEmployees && (
            <TabsContent value="employees">
              <ProbationDefaultCard />
            </TabsContent>
          )}
          {showLeaveApprovals && (
            <TabsContent value="leave-approvals">
              <LeaveApprovalSettingsCard />
            </TabsContent>
          )}

          {/* Security Settings */}
          <TabsContent value="security">
            <div className="space-y-6">
              <Card className="glass rounded-3xl p-8 border-0">
                <h3 className="text-xl font-semibold mb-6">Change Password</h3>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="currentPassword">Current Password</Label>
                    <Input id="currentPassword" type="password" className="rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="newPassword">New Password</Label>
                    <Input id="newPassword" type="password" className="rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirm New Password</Label>
                    <Input id="confirmPassword" type="password" className="rounded-xl" />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Password change is not yet wired to the API. Contact an administrator.
                  </p>
                  <Button className="rounded-full" disabled>Update Password</Button>
                </div>
              </Card>

              <Card className="glass rounded-3xl p-8 border-0">
                <h3 className="text-xl font-semibold mb-6">Two-Factor Authentication</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Enable 2FA</p>
                      <p className="text-sm text-muted-foreground">Not available — coming soon</p>
                    </div>
                    <Switch disabled />
                  </div>
                </div>
              </Card>
            </div>
          </TabsContent>

          {/* Appearance Settings */}
          <TabsContent value="appearance">
            <Card className="glass rounded-3xl p-8 border-0">
              <h3 className="text-xl font-semibold mb-6">Appearance Settings</h3>
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Dark Mode</p>
                    <p className="text-sm text-muted-foreground">Enable dark theme for the interface</p>
                  </div>
                  <Switch />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Compact View</p>
                    <p className="text-sm text-muted-foreground">Display more content on screen</p>
                  </div>
                  <Switch />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Animations</p>
                    <p className="text-sm text-muted-foreground">Enable smooth transitions and animations</p>
                  </div>
                  <Switch />
                </div>

                <p className="text-sm text-muted-foreground">
                  Theme preferences are local — they do not persist across devices.
                </p>

                <Button className="rounded-full">Save Preferences</Button>
              </div>
            </Card>
          </TabsContent>

          {hasOrganization && (
            <TabsContent value="ai-usage">
              <AiUsagePanel />
            </TabsContent>
          )}
        </Tabs>
      </div>
    </div>
  );
}
