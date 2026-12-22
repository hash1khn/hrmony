"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/use-toast";
import { apiClient } from "@/lib/api";
import { cn } from "@/lib/utils";
import type {
  NotificationCategory,
  NotificationPreference,
  NotificationPreferenceSetting,
} from "@/types/notification.types";

type PreferenceFlags = Partial<Record<NotificationCategory, boolean>>;

const SCOPES = {
  organization: {
    idPrefix: "org-notifications",
    title: "Organization defaults",
    description: "Applies to everyone in the organization, HR managers included, unless they choose otherwise in their own settings.",
    inheritedHint: "Default setting",
    showsSecurityNotice: false,
    load: () => apiClient.getOrganizationNotificationDefaults(),
    save: (preferences: NotificationPreference[]) =>
      apiClient.updateOrganizationNotificationDefaults(preferences),
  },
  user: {
    idPrefix: "my-notifications",
    title: "My notifications",
    description: "Choose which notifications you receive.",
    inheritedHint: "Follows your organization's default",
    showsSecurityNotice: true,
    load: () => apiClient.getMyNotificationPreferences(),
    save: (preferences: NotificationPreference[]) =>
      apiClient.updateMyNotificationPreferences(preferences),
  },
};

interface NotificationPreferencesCardProps {
  scope: keyof typeof SCOPES;
  categories: readonly NotificationCategory[];
  refreshKey?: number;
  onSaved?: () => void;
  className?: string;
}

const NOTIFICATION_CATEGORY_LABELS: Record<NotificationCategory, string> = {
  tickets: "Ticket notifications",
  announcements: "Company announcements",
  leaves: "Leave requests and decisions",
};

type Loaded = { enabled: PreferenceFlags; inherited: PreferenceFlags };

type PreferenceState = Loaded & {
  values: PreferenceFlags;
  touched: PreferenceFlags;
};

const EMPTY_STATE: PreferenceState = {
  enabled: {},
  inherited: {},
  values: {},
  touched: {},
};

function toLoaded(
  preferences: NotificationPreferenceSetting[],
  categories: readonly NotificationCategory[]
): Loaded {
  const loaded: Loaded = { enabled: {}, inherited: {} };
  for (const category of categories) {
    const found = preferences.find((p) => p.category === category);
    loaded.enabled[category] = found ? found.enabled : true;
    loaded.inherited[category] = found ? found.inherited : true;
  }
  return loaded;
}

function isPending(state: PreferenceState, category: NotificationCategory) {
  return (
    state.values[category] !== state.enabled[category] ||
    (state.inherited[category] === true && state.touched[category] === true)
  );
}

function rebase(
  state: PreferenceState,
  next: Loaded,
  categories: readonly NotificationCategory[]
): PreferenceState {
  const values: PreferenceFlags = {};
  const touched: PreferenceFlags = {};
  for (const category of categories) {
    const keep = state.touched[category] === true;
    values[category] = keep ? state.values[category] : next.enabled[category];
    touched[category] = keep;
  }
  return { ...next, values, touched };
}

export function NotificationPreferencesCard({
  scope,
  categories,
  refreshKey,
  onSaved,
  className,
}: NotificationPreferencesCardProps) {
  const { idPrefix, title, description, inheritedHint, showsSecurityNotice, load, save } =
    SCOPES[scope];
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [state, setState] = useState<PreferenceState>(EMPTY_STATE);
  const latestRequest = useRef(0);

  const fetchPreferences = useCallback(async () => {
    const request = ++latestRequest.current;
    setLoading(true);
    setFailed(false);
    try {
      const res = await load();
      if (request !== latestRequest.current) return;
      if (!res.data?.preferences) throw new Error("Missing preferences");
      const next = toLoaded(res.data.preferences, categories);
      setState((current) => rebase(current, next, categories));
    } catch {
      if (request === latestRequest.current) setFailed(true);
    } finally {
      if (request === latestRequest.current) setLoading(false);
    }
  }, [load, categories]);

  useEffect(() => {
    void fetchPreferences();
  }, [fetchPreferences, refreshKey]);

  const changed = categories.filter((c) => isPending(state, c));
  const setValue = (category: NotificationCategory, enabled: boolean) =>
    setState((current) => ({
      ...current,
      values: { ...current.values, [category]: enabled },
      touched: { ...current.touched, [category]: true },
    }));

  const handleSave = async () => {
    const payload: NotificationPreference[] = changed.map((category) => ({
      category,
      enabled: state.values[category] === true,
    }));
    setSaving(true);
    try {
      const res = await save(payload);
      latestRequest.current += 1;
      setLoading(false);
      setFailed(false);
      if (res.data?.preferences) {
        const next = toLoaded(res.data.preferences, categories);
        setState({ ...next, values: next.enabled, touched: {} });
      } else {
        setState(EMPTY_STATE);
        void fetchPreferences();
      }
      toast({ title: "Notification preferences saved" });
      onSaved?.();
    } catch {
      toast({ title: "Could not save notification preferences", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className={cn("glass rounded-3xl p-8 border-0", className)}>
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
          {categories.map((category) => {
            const showsHint =
              state.inherited[category] === true && state.touched[category] !== true;
            const hintId = `${idPrefix}-${category}-hint`;
            return (
              <div key={category} className="flex items-center justify-between">
                <div>
                  <Label htmlFor={`${idPrefix}-${category}`} className="font-medium">
                    {NOTIFICATION_CATEGORY_LABELS[category]}
                  </Label>
                  {showsHint && (
                    <p id={hintId} className="text-sm text-muted-foreground">
                      {inheritedHint}
                    </p>
                  )}
                </div>
                <Switch
                  id={`${idPrefix}-${category}`}
                  aria-describedby={showsHint ? hintId : undefined}
                  checked={state.values[category] === true}
                  disabled={saving}
                  onCheckedChange={(checked) => setValue(category, checked)}
                />
              </div>
            );
          })}

          {showsSecurityNotice && (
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
          )}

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
