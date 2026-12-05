"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { CreatePlanDto, Plan } from "@/types/plan.types";

interface PlanFormModalProps {
  isOpen: boolean;
  plan: Plan | null;
  onClose: () => void;
  onSubmit: (data: CreatePlanDto) => Promise<void>;
}

interface FormState {
  name: string;
  slug: string;
  description: string;
  currency: string;
  price_monthly: string;
  price_yearly: string;
  is_custom_pricing: boolean;
  trial_days: string;
  cta_label: string;
  max_users: string;
  max_jobs: string;
  max_resumes_per_month: string;
  max_chatbot_messages_per_month: string;
  highlights: string;
  is_featured: boolean;
  is_active: boolean;
  is_public: boolean;
  is_default: boolean;
}

const EMPTY: FormState = {
  name: "",
  slug: "",
  description: "",
  currency: "USD",
  price_monthly: "",
  price_yearly: "",
  is_custom_pricing: false,
  trial_days: "0",
  cta_label: "",
  max_users: "",
  max_jobs: "",
  max_resumes_per_month: "",
  max_chatbot_messages_per_month: "",
  highlights: "",
  is_featured: false,
  is_active: true,
  is_public: true,
  is_default: false,
};

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const fromPlan = (plan: Plan): FormState => ({
  name: plan.name,
  slug: plan.slug ?? slugify(plan.name),
  description: plan.description ?? "",
  currency: plan.currency,
  price_monthly: plan.price_monthly?.toString() ?? "",
  price_yearly: plan.price_yearly?.toString() ?? "",
  is_custom_pricing: plan.is_custom_pricing,
  trial_days: String(plan.trial_days),
  cta_label: plan.cta_label ?? "",
  max_users: plan.max_users?.toString() ?? "",
  max_jobs: plan.max_jobs?.toString() ?? "",
  max_resumes_per_month: plan.max_resumes_per_month?.toString() ?? "",
  max_chatbot_messages_per_month: plan.max_chatbot_messages_per_month?.toString() ?? "",
  highlights: plan.highlights.join("\n"),
  is_featured: plan.is_featured,
  is_active: plan.is_active,
  is_public: plan.is_public,
  is_default: plan.is_default,
});

/** Blank means unlimited (null); anything else must be a whole number >= 1. */
const parseLimit = (value: string): number | null | "invalid" => {
  const trimmed = value.trim();
  if (trimmed === "") return null;
  const n = Number(trimmed);
  return Number.isInteger(n) && n >= 1 ? n : "invalid";
};

export default function PlanFormModal({ isOpen, plan, onClose, onSubmit }: PlanFormModalProps) {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [slugTouched, setSlugTouched] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setForm(plan ? fromPlan(plan) : EMPTY);
    setSlugTouched(!!plan);
    setError("");
  }, [isOpen, plan]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const maxUsers = parseLimit(form.max_users);
    const maxJobs = parseLimit(form.max_jobs);
    const maxResumes = parseLimit(form.max_resumes_per_month);
    const maxChatbot = parseLimit(form.max_chatbot_messages_per_month);
    if (maxUsers === "invalid" || maxJobs === "invalid" || maxResumes === "invalid" || maxChatbot === "invalid") {
      setError("Limits must be whole numbers of 1 or more, or left blank for unlimited.");
      return;
    }

    const monthly = form.price_monthly.trim() === "" ? undefined : Number(form.price_monthly);
    const yearly = form.price_yearly.trim() === "" ? undefined : Number(form.price_yearly);
    if (!form.is_custom_pricing) {
      if (monthly === undefined || yearly === undefined || Number.isNaN(monthly) || Number.isNaN(yearly) || monthly < 0 || yearly < 0) {
        setError("Enter monthly and yearly prices, or switch on custom pricing.");
        return;
      }
    }
    if (form.is_default && !form.is_active) {
      setError("The default plan must be active.");
      return;
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug)) {
      setError("Slug may only contain lowercase letters, numbers and hyphens.");
      return;
    }

    const payload: CreatePlanDto = {
      name: form.name.trim(),
      slug: form.slug,
      description: form.description.trim(),
      currency: form.currency.trim().toUpperCase() || "USD",
      is_custom_pricing: form.is_custom_pricing,
      ...(form.is_custom_pricing ? {} : { price_monthly: monthly, price_yearly: yearly }),
      trial_days: Number(form.trial_days) || 0,
      cta_label: form.cta_label.trim(),
      max_users: maxUsers,
      max_jobs: maxJobs,
      max_resumes_per_month: maxResumes,
      max_chatbot_messages_per_month: maxChatbot,
      highlights: form.highlights
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean),
      is_featured: form.is_featured,
      is_active: form.is_active,
      is_public: form.is_public,
      is_default: form.is_default,
    };

    setSaving(true);
    try {
      await onSubmit(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save plan");
    } finally {
      setSaving(false);
    }
  };

  const toggles: { key: "is_featured" | "is_active" | "is_public" | "is_default"; label: string; hint: string }[] = [
    { key: "is_active", label: "Active", hint: "Inactive plans cannot be assigned or chosen at signup." },
    { key: "is_public", label: "Show on landing page", hint: "Listed on the public pricing section." },
    { key: "is_featured", label: "Most popular", hint: "Highlights the card." },
    { key: "is_default", label: "Default for new signups", hint: "Only one plan can be the default." },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[640px]">
        <DialogHeader>
          <DialogTitle>{plan ? `Edit ${plan.name}` : "New plan"}</DialogTitle>
          <DialogDescription>
            Changes appear on the landing page right after saving.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="plan-name">Name</Label>
              <Input
                id="plan-name"
                value={form.name}
                maxLength={50}
                required
                onChange={(e) => {
                  set("name", e.target.value);
                  if (!slugTouched) set("slug", slugify(e.target.value));
                }}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="plan-slug">Slug</Label>
              <Input
                id="plan-slug"
                value={form.slug}
                maxLength={60}
                required
                onChange={(e) => {
                  setSlugTouched(true);
                  set("slug", e.target.value);
                }}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="plan-description">Description</Label>
            <Input
              id="plan-description"
              value={form.description}
              maxLength={500}
              onChange={(e) => set("description", e.target.value)}
            />
          </div>

          <div className="space-y-3 rounded-lg border p-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <Label htmlFor="plan-custom">Custom pricing</Label>
                <p className="text-xs text-muted-foreground">Shows &quot;Custom&quot; and a contact button instead of a price.</p>
              </div>
              <Switch
                id="plan-custom"
                checked={form.is_custom_pricing}
                onCheckedChange={(v) => set("is_custom_pricing", v)}
              />
            </div>
            {!form.is_custom_pricing && (
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="plan-monthly">Monthly price</Label>
                  <Input id="plan-monthly" type="number" min={0} step="0.01" value={form.price_monthly} onChange={(e) => set("price_monthly", e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="plan-yearly">Yearly price</Label>
                  <Input id="plan-yearly" type="number" min={0} step="0.01" value={form.price_yearly} onChange={(e) => set("price_yearly", e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="plan-currency">Currency</Label>
                  <Input id="plan-currency" maxLength={3} value={form.currency} onChange={(e) => set("currency", e.target.value)} />
                </div>
              </div>
            )}
          </div>

          <div className="space-y-3 rounded-lg border p-4">
            <div>
              <p className="text-sm font-medium">Limits</p>
              <p className="text-xs text-muted-foreground">Leave blank for unlimited. Enforced in the backend.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="plan-max-users">Max users</Label>
                <Input id="plan-max-users" inputMode="numeric" placeholder="Unlimited" value={form.max_users} onChange={(e) => set("max_users", e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="plan-max-jobs">Max job postings</Label>
                <Input id="plan-max-jobs" inputMode="numeric" placeholder="Unlimited" value={form.max_jobs} onChange={(e) => set("max_jobs", e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="plan-max-resumes">Resumes / month</Label>
                <Input id="plan-max-resumes" inputMode="numeric" placeholder="Unlimited" value={form.max_resumes_per_month} onChange={(e) => set("max_resumes_per_month", e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="plan-max-chatbot">AI assistant messages / month</Label>
                <Input id="plan-max-chatbot" inputMode="numeric" placeholder="Unlimited" value={form.max_chatbot_messages_per_month} onChange={(e) => set("max_chatbot_messages_per_month", e.target.value)} />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="plan-highlights">Feature bullets (one per line)</Label>
            <Textarea
              id="plan-highlights"
              rows={5}
              value={form.highlights}
              onChange={(e) => set("highlights", e.target.value)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="plan-cta">Button label</Label>
              <Input id="plan-cta" maxLength={60} placeholder="Start free trial" value={form.cta_label} onChange={(e) => set("cta_label", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="plan-trial">Free trial days</Label>
              <Input id="plan-trial" type="number" min={0} max={365} value={form.trial_days} onChange={(e) => set("trial_days", e.target.value)} />
            </div>
          </div>

          <div className="space-y-3 rounded-lg border p-4">
            {toggles.map((t) => (
              <div key={t.key} className="flex items-center justify-between gap-4">
                <div>
                  <Label htmlFor={`plan-${t.key}`}>{t.label}</Label>
                  <p className="text-xs text-muted-foreground">{t.hint}</p>
                </div>
                <Switch id={`plan-${t.key}`} checked={form[t.key]} onCheckedChange={(v) => set(t.key, v)} />
              </div>
            ))}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : plan ? "Save changes" : "Create plan"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
