"use client";

import React, { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { apiClient } from "@/lib/api";
import { PASSWORD_MIN_LENGTH, passwordChangeError } from "@/lib/passwordChange";

const EMPTY = { current: "", next: "", confirm: "" };

const FIELDS = [
  { key: "current", id: "currentPassword", label: "Current password", autoComplete: "current-password" },
  { key: "next", id: "newPassword", label: "New password", autoComplete: "new-password" },
  { key: "confirm", id: "confirmPassword", label: "Confirm new password", autoComplete: "new-password" },
] as const;

export function ChangePasswordForm() {
  const { toast } = useToast();
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    const invalid = passwordChangeError(form);
    setError(invalid);
    if (invalid) return;
    setSaving(true);
    try {
      await apiClient.changePassword(form.current, form.next);
      setForm(EMPTY);
      toast({ title: "Password changed", description: "Your other devices have been signed out." });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not change your password. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      {FIELDS.map(({ key, id, label, autoComplete }) => (
        <div key={key} className="space-y-2">
          <Label htmlFor={id}>{label}</Label>
          <Input
            id={id}
            type="password"
            autoComplete={autoComplete}
            value={form[key]}
            disabled={saving}
            aria-describedby={error ? "changePasswordError" : key === "next" ? "newPasswordHint" : undefined}
            onChange={(e) => {
              const { value } = e.target;
              setForm((f) => ({ ...f, [key]: value }));
              setError(null);
            }}
          />
          {key === "next" && (
            <p id="newPasswordHint" className="text-xs text-muted-foreground">
              At least {PASSWORD_MIN_LENGTH} characters.
            </p>
          )}
        </div>
      ))}
      {error && (
        <p id="changePasswordError" role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" disabled={saving}>
        {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
        {saving ? "Changing password…" : "Change password"}
      </Button>
    </form>
  );
}
