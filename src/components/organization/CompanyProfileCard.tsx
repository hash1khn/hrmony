"use client";

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Building2, Loader2, Save, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchOrganization, updateOrganization } from '@/store/slices/organizationSlice';
import { Organization, UpdateOrganizationDto } from '@/types/organization.types';

const LEAVE_MESSAGE = 'You have unsaved changes to the company profile. Leave without saving?';

const toProfile = (org: Organization | null) => ({
  name: (org?.name ?? '').trim(),
  address: org?.address ?? '',
  phone: org?.phone ?? '',
  email: org?.email ?? '',
  website: org?.website ?? '',
  timezone: org?.timezone ?? '',
});

export function CompanyProfileCard() {
  const dispatch = useAppDispatch();
  const { toast } = useToast();
  const organization = useAppSelector((state) => state.organization.organization);
  const saved = useMemo(() => toProfile(organization), [organization]);
  const [profile, setProfile] = useState(saved);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadFailed(false);
    const result = await dispatch(fetchOrganization());
    setLoadFailed(fetchOrganization.rejected.match(result));
    setLoading(false);
  }, [dispatch]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    setProfile(saved);
  }, [saved]);

  const hasTimezone = typeof organization?.timezone === 'string';

  const changes = useMemo(() => {
    const result: UpdateOrganizationDto = {};
    if (profile.name.trim() !== saved.name) result.name = profile.name.trim();
    if (hasTimezone && profile.timezone !== saved.timezone) result.timezone = profile.timezone;
    for (const key of ['address', 'phone', 'email', 'website'] as const) {
      if (profile[key] !== saved[key]) result[key] = profile[key] === '' ? null : profile[key];
    }
    return result;
  }, [profile, saved, hasTimezone]);

  const dirty = Object.keys(changes).length > 0;
  const nameInvalid = profile.name.trim().length < 2;

  const timezoneOptions = useMemo(() => {
    if (!hasTimezone) return [];
    const zones = typeof Intl.supportedValuesOf === 'function' ? Intl.supportedValuesOf('timeZone') : [profile.timezone];
    return zones.includes(profile.timezone) || !profile.timezone ? zones : [profile.timezone, ...zones];
  }, [profile.timezone, hasTimezone]);

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    const onClick = (event: MouseEvent) => {
      const anchor = (event.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!anchor || event.defaultPrevented) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      if (anchor.target === '_blank') return;
      if (anchor.pathname + anchor.search === window.location.pathname + window.location.search) return;
      if (!window.confirm(LEAVE_MESSAGE)) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    document.addEventListener('click', onClick, true);
    return () => {
      window.removeEventListener('beforeunload', onBeforeUnload);
      document.removeEventListener('click', onClick, true);
    };
  }, [dirty]);

  const handleSave = async () => {
    if (!organization || saving || !dirty || nameInvalid) return;
    setSaving(true);
    try {
      const result = await dispatch(updateOrganization({ id: organization.id, data: changes }));
      if (updateOrganization.rejected.match(result)) {
        throw new Error(result.payload as string);
      }
      toast({ title: 'Company profile saved' });
    } catch (err) {
      toast({
        title: 'Could not save the company profile',
        description: err instanceof Error ? err.message : 'Failed to update organization',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="frosted-glass">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building2 className="w-5 h-5" />
          Company Profile
        </CardTitle>
        <CardDescription>Basic company information and branding</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              Loading organization data...
            </div>
          </div>
        ) : loadFailed || !organization ? (
          <div className="space-y-4">
            <p role="alert" className="text-sm text-destructive">Could not load the company profile.</p>
            <Button variant="outline" onClick={() => void load()}>Retry</Button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="company-name">Company Name</Label>
                <Input
                  id="company-name"
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  disabled={saving}
                />
                {nameInvalid && (
                  <p className="text-sm text-destructive">Company name must be at least 2 characters.</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="company-email">Email</Label>
                <Input
                  id="company-email"
                  type="email"
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  disabled={saving}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="company-phone">Phone</Label>
                <Input
                  id="company-phone"
                  value={profile.phone}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  disabled={saving}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="company-website">Website</Label>
                <Input
                  id="company-website"
                  value={profile.website}
                  onChange={(e) => setProfile({ ...profile, website: e.target.value })}
                  disabled={saving}
                />
              </div>
              {hasTimezone && (
                <div className="space-y-2">
                  <Label htmlFor="company-timezone">Timezone</Label>
                  <select
                    id="company-timezone"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                    value={profile.timezone}
                    onChange={(e) => setProfile({ ...profile, timezone: e.target.value })}
                    disabled={saving}
                  >
                    {timezoneOptions.map((tz) => (
                      <option key={tz} value={tz}>{tz}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="company-address">Address</Label>
              <Input
                id="company-address"
                value={profile.address}
                onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                disabled={saving}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="company-logo">Company Logo</Label>
              <div className="flex items-center gap-4">
                <Input
                  id="company-logo"
                  type="file"
                  accept="image/*"
                  className="flex-1"
                  disabled={saving}
                />
                <Button variant="outline" disabled={saving}>
                  <Upload className="w-4 h-4 mr-2" />
                  Upload
                </Button>
              </div>
              {organization?.logo_url && (
                <div className="mt-2">
                  <img
                    src={organization.logo_url}
                    alt="Company Logo"
                    className="h-20 w-20 object-contain rounded"
                  />
                </div>
              )}
            </div>
            <div className="flex items-center justify-end gap-3">
              {dirty && (
                <>
                  <span className="text-sm text-muted-foreground">Unsaved changes</span>
                  <Button variant="outline" onClick={() => setProfile(saved)} disabled={saving}>
                    Discard changes
                  </Button>
                </>
              )}
              <Button
                className="bg-primary hover:bg-primary/90"
                onClick={handleSave}
                disabled={saving || !dirty || nameInvalid}
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Save Company Profile
                  </>
                )}
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
