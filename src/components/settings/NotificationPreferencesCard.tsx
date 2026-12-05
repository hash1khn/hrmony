"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/use-toast";
import { apiClient } from "@/lib/api";
import type {
  NotificationCategory,
  NotificationPreference,
} from "@/types/notification.types";

type PreferenceValues = Partial<Record<NotificationCategory, boolean>>;

const SCOPES = {
  organization: {
    idPrefix: "org-notifications",
    load: () => apiClient.getOrganizationNotificationDefaults(),
    save: (preferences: NotificationPreference[]) =>
      apiClient.updateOrganizationNotificationDefaults(preferences),
  },
  user: {
    idPrefix: "my-notifications",
    load: () => apiClient.getMyNotificationPreferences(),
    save: (preferences: NotificationPreference[]) =>
      apiClient.updateMyNotificationPreferences(preferences),
  },
};

interface NotificationPreferencesCardProps {
  title: string;
  description: string;
  scope: keyof typeof SCOPES;
  categories: NotificationCategory[];
  onSaved?: () => void;
}

const CATEGORY_LABELS: Record<NotificationCategory, string> = {
  tickets: "New tickets and ticket assignments",
  announcements: "New company announcements",
};

function toValues(
  preferences: NotificationPreference[],
  categories: NotificationCategory[]
): PreferenceValues {
  const values: PreferenceValues = {};
  for (const category of categories) {
    const found = preferences.find((p) => p.category === category);
    values[category] = found ? found.enabled : true;
  }
  return values;
}

export function NotificationPreferencesCard({
  title,
  description,
  scope,
  categories,
  onSaved,
}: NotificationPreferencesCardProps) {
  const { idPrefix, load, save } = SCOPES[scope];
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<PreferenceValues>({});
  const [values, setValues] = useState<PreferenceValues>({});

  const categoryKey = categories.join(",");

  const fetchPreferences = useCallback(async () => {
    setLoading(true);
    setFailed(false);
    try {
      const res = await load();
      const next = toValues(res.data?.preferences ?? [], categoryKey.split(",") as NotificationCategory[]);
      setSaved(next);
      setValues(next);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, [load, categoryKey]);

  useEffect(() => {
    void fetchPreferences();
  }, [fetchPreferences]);

  const changed = categories.filter((c) => values[c] !== saved[c]);

  const handleSave = async () => {
    const payload: NotificationPreference[] = changed.map((category) => ({
      category,
      enabled: values[category] === true,
    }));
    setSaving(true);
    try {
      const res = await save(payload);
      const next = res.data?.preferences
        ? toValues(res.data.preferences, categories)
        : values;
      setSaved(next);
      setValues(next);
      toast({ title: "Notification preferences saved" });
      onSaved?.();
    } catch {
      toast({ title: "Could not save notification preferences", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="glass rounded-3xl p-8 border-0">
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground mb-6">{description}</p>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading notification preferences...</p>
      ) : failed ? (
        <div className="space-y-4">
          <p className="text-sm text-destructive">Could not load notification preferences.</p>
          <Button className="rounded-full" variant="outline" onClick={() => void fetchPreferences()}>
            Retry
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          {categories.map((category) => (
            <div key={category} className="flex items-center justify-between">
              <div>
                <Label htmlFor={`${idPrefix}-${category}`} className="font-medium">
                  {CATEGORY_LABELS[category]}
                </Label>
              </div>
              <Switch
                id={`${idPrefix}-${category}`}
                checked={values[category] === true}
                disabled={saving}
                onCheckedChange={(checked) =>
                  setValues((prev) => ({ ...prev, [category]: checked }))
                }
              />
            </div>
          ))}

          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor={`${idPrefix}-security`} className="font-medium">
                Security notices
              </Label>
              <p className="text-sm text-muted-foreground">
                Password resets and account emails are always sent
              </p>
            </div>
            <Switch id={`${idPrefix}-security`} checked disabled />
          </div>

          <Button
            className="rounded-full"
            disabled={saving || changed.length === 0}
            onClick={() => void handleSave()}
          >
            Save Preferences
          </Button>
        </div>
      )}
    </Card>
  );
}
