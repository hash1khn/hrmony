"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { apiClient } from "@/lib/api";
import { formatDateOnly, toLocalDateKey } from "@/lib/dateUtils";
import type { OrganizationDetails } from "@/types/organization.types";
import { FieldError, errorProps } from "@/components/ui/field-error";

const NAME_ERROR = "Name must be 2 to 255 characters";

interface Props {
  organization: OrganizationDetails;
  onSaved: () => void;
}

const FIELDS = [
  { key: "email", label: "Email" },
  { key: "phone", label: "Phone" },
  { key: "address", label: "Address" },
  { key: "website", label: "Website" },
] as const;

export function OrganizationProfileCard({ organization, onSaved }: Props) {
  const { toast } = useToast();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState("");
  const [values, setValues] = useState<Record<(typeof FIELDS)[number]["key"], string>>({
    email: "",
    phone: "",
    address: "",
    website: "",
  });
  const [nameError, setNameError] = useState(false);

  const startEdit = () => {
    setName(organization.name);
    setValues({
      email: organization.email ?? "",
      phone: organization.phone ?? "",
      address: organization.address ?? "",
      website: organization.website ?? "",
    });
    setNameError(false);
    setEditing(true);
  };

  const save = async () => {
    const trimmedName = name.trim();
    if (trimmedName.length < 2 || trimmedName.length > 255) {
      setNameError(true);
      return;
    }
    setSaving(true);
    try {
      await apiClient.updateOrganization(organization.id, {
        name: trimmedName,
        email: values.email.trim() || null,
        phone: values.phone.trim() || null,
        address: values.address.trim() || null,
        website: values.website.trim() || null,
      });
      toast({ title: "Profile saved" });
      setEditing(false);
      onSaved();
    } catch (err) {
      toast({
        title: "Could not save profile",
        description: err instanceof Error ? err.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle>Profile</CardTitle>
        {!editing && (
          <Button variant="outline" size="sm" onClick={startEdit}>
            Edit profile
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {editing ? (
          <div className="grid max-w-md gap-4">
            <div className="space-y-2">
              <Label htmlFor="profile-name">Name</Label>
              <Input id="profile-name" {...errorProps("profile-name-error", nameError ? NAME_ERROR : null)} value={name} onChange={(e) => setName(e.target.value)} />
              <FieldError id="profile-name-error" message={nameError ? NAME_ERROR : null} />
            </div>
            {FIELDS.map(({ key, label }) => (
              <div key={key} className="space-y-2">
                <Label htmlFor={`profile-${key}`}>{label}</Label>
                <Input
                  id={`profile-${key}`}
                  value={values[key]}
                  onChange={(e) => setValues((prev) => ({ ...prev, [key]: e.target.value }))}
                />
              </div>
            ))}
            <div className="flex gap-2">
              <Button onClick={save} disabled={saving}>
                Save profile
              </Button>
              <Button variant="outline" onClick={() => setEditing(false)} disabled={saving}>
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            {[
              ["Email", organization.email],
              ["Phone", organization.phone],
              ["Address", organization.address],
              ["Website", organization.website],
              ["Timezone", organization.timezone],
              ["Subdomain", organization.subdomain],
              ["Created", formatDateOnly(toLocalDateKey(organization.created_at))],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-muted-foreground">{label}</dt>
                <dd>{value || "-"}</dd>
              </div>
            ))}
          </dl>
        )}
      </CardContent>
    </Card>
  );
}
