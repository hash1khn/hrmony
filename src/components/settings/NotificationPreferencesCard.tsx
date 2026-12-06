"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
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
    title: "Organization defaults",
    description: "Applies to everyone in the organization unless they choose otherwise.",
    load: () => apiClient.getOrganizationNotificationDefaults(),
    save: (preferences: NotificationPreference[]) =>
      apiClient.updateOrganizationNotificationDefaults(preferences),
  },
  user: {
    idPrefix: "my-notifications",
    title: "My notifications",
    description: "Choose which notifications you receive.",
    load: () => apiClient.getMyNotificationPreferences(),
    save: (preferences: NotificationPreference[]) =>
      apiClient.updateMyNotificationPreferences(preferences),
  },
};

interface NotificationPreferencesCardProps {
  scope: keyof typeof SCOPES;
  categories: NotificationCategory[];
  refreshKey?: number;
  onSaved?: () => void;
}

export const ALL_NOTIFICATION_CATEGORIES: NotificationCategory[] = [
  "tickets",
  "announcements",
];

const CATEGORY_LABELS: Record<NotificationCategory, string> = {
  tickets: "Ticket notifications",
  announcements: "Company announcements",
};

type PreferenceState = { saved: PreferenceValues; values: PreferenceValues };

function rebase(
  state: PreferenceState,
  next: PreferenceValues,
  categories: NotificationCategory[]
): PreferenceState {
  const values: PreferenceValues = {};
  for (const category of categories) {
    const edited = state.values[category] !== state.saved[category];
    values[category] = edited ? state.values[category] : next[category];
  }
  return { saved: next, values };
}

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
  scope,
  categories,
  refreshKey,
  onSaved,
}: NotificationPreferencesCardProps) {
  const { idPrefix, title, description, load, save } = SCOPES[scope];
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [{ saved, values }, setPreferences] = useState<PreferenceState>({
    saved: {},
    values: {},
  });
  const latestRequest = useRef(0);

  const fetchPreferences = useCallback(async () => {
    const request = ++latestRequest.current;
    setLoading(true);
    setFailed(false);
    try {
      const res = await load();
      if (request !== latestRequest.current) return;
      const next = toValues(res.data?.preferences ?? [], categories);
      setPreferences((state) => rebase(state, next, categories));
    } catch {
      if (request === latestRequest.current) setFailed(true);
    } finally {
      if (request === latestRequest.current) setLoading(false);
    }
  }, [load, categories]);

  useEffect(() => {
    void fetchPreferences();
  }, [fetchPreferences, refreshKey]);

  const changed = categories.filter((c) => values[c] !== saved[c]);
  const setValue = (category: NotificationCategory, enabled: boolean) =>
    setPreferences((state) => ({
      ...state,
      values: { ...state.values, [category]: enabled },
    }));

  const handleSave = async () => {
    const payload: NotificationPreference[] = changed.map((category) => ({
      category,
      enabled: values[category] === true,
    }));
    setSaving(true);
    try {
      const res = await save(payload);
      latestRequest.current += 1;
      setLoading(false);
      setFailed(false);
      const next = res.data?.preferences
        ? toValues(res.data.preferences, categories)
        : values;
      setPreferences({ saved: next, values: next });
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
        <p role="status" className="text-sm text-muted-foreground">Loading notification preferences...</p>
      ) : failed ? (
        <div className="space-y-4">
          <p role="alert" className="text-sm text-destructive">Could not load notification preferences.</p>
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
                onCheckedChange={(checked) => setValue(category, checked)}
              />
            </div>
          ))}

          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor={`${idPrefix}-security`} className="font-medium">
                Security notices
              </Label>
              <p id={`${idPrefix}-security-note`} className="text-sm text-muted-foreground">
                Password resets and account emails are always sent
              </p>
            </div>
            <Switch
              id={`${idPrefix}-security`}
              aria-describedby={`${idPrefix}-security-note`}
              checked
              disabled
            />
          </div>

          <Button
            className="rounded-full"
            aria-label={`Save Preferences: ${title}`}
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
