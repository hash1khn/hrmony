"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { ApiError, apiClient } from "@/lib/api";
import { ORGANIZATION_STATUS_LABELS, type StatusAction } from "@/lib/organization-status";

interface Props {
  organization: { id: number; name: string } | null;
  action: StatusAction | null;
  onClose: () => void;
  onChanged: () => void;
}

export function OrganizationStatusDialog({ organization, action, onClose, onChanged }: Props) {
  const { toast } = useToast();
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setReason("");
  }, [organization?.id, action?.label]);

  const trimmed = reason.trim();

  const confirm = async () => {
    if (!organization || !action) return;
    setSaving(true);
    try {
      await apiClient.changeOrganizationStatus(organization.id, {
        status: action.target,
        ...(trimmed ? { reason: trimmed } : {}),
      });
      toast({ title: `${organization.name} is now ${ORGANIZATION_STATUS_LABELS[action.target]}` });
      onClose();
      onChanged();
    } catch (err) {
      toast({
        title: "Could not update status",
        description: err instanceof Error ? err.message : "Please try again.",
        variant: "destructive",
      });
      if (err instanceof ApiError && err.status === 409) onChanged();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={!!organization && !!action} onOpenChange={(open) => !open && !saving && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {action?.label} {organization?.name}
          </DialogTitle>
          <DialogDescription>
            {action?.reasonRequired ? "A reason is required." : "A reason is optional."}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <Label htmlFor="status-reason">Reason{action?.reasonRequired ? " *" : ""}</Label>
          <Textarea id="status-reason" maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={confirm} disabled={saving || (!!action?.reasonRequired && !trimmed)}>
            Confirm
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
