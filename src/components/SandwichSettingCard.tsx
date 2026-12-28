'use client';

import { useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { ErrorState } from '@/components/ui/data-states';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { apiClient } from '@/lib/api';
import { toErrorMessage } from '@/lib/utils';
import { UserRole } from '@/types/auth.types';

export function SandwichSettingCard() {
  const { toast } = useToast();
  const canEdit = useAuth().user?.role === UserRole.ADMIN;
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoadFailed(false);
    setEnabled(null);
    try {
      const response = await apiClient.getSandwichSettings();
      setEnabled(response.data?.sandwich_enabled ?? true);
    } catch {
      setLoadFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleToggle = async (next: boolean) => {
    const previous = enabled;
    setEnabled(next);
    setSaving(true);
    try {
      const response = await apiClient.updateSandwichSettings({ sandwich_enabled: next });
      setEnabled(response.data?.sandwich_enabled ?? next);
      toast({
        title: 'Sandwich leave updated',
        description: next ? 'Sandwich leave is on by default.' : 'Sandwich leave is off by default.',
      });
    } catch (error) {
      setEnabled(previous);
      toast({ title: 'Error', description: toErrorMessage(error, 'Failed to update sandwich leave'), variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sandwich leave</CardTitle>
        <CardDescription>
          Company default for policies set to follow it. Weekends and holidays inside a leave are never charged. When on, the
          unbroken run of weekends and holidays right before the start and right after the end is charged, only if both exist.
          Policies set to always apply it regardless; never or excluded policies do not. Changing this recalculates pending requests.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {loadFailed ? (
          <ErrorState title="Could not load the sandwich leave setting." onRetry={load} />
        ) : enabled === null ? (
          <div className="flex items-center gap-2 text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Loading sandwich leave setting...
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <Switch
              id="sandwich-enabled"
              checked={enabled}
              disabled={saving || !canEdit}
              onCheckedChange={handleToggle}
            />
            <Label htmlFor="sandwich-enabled">
              {enabled ? 'On by default' : 'Off by default'}
              {!canEdit && ' (only an admin can change this)'}
            </Label>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
