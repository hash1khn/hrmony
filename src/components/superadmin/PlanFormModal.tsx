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
import { FieldError, errorProps } from "@/components/ui/field-error";
import { validatePlanForm, type PlanField, type PlanFormState as FormState } from "@/lib/plan-form";
import type { CreatePlanDto, Plan } from "@/types/plan.types";

interface PlanFormModalProps {
  isOpen: boolean;
  plan: Plan | null;
  onClose: () => void;
  onSubmit: (data: CreatePlanDto) => Promise<void>;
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

const FIELD_ID: Record<PlanField, string> = {
  name: "plan-name",
  slug: "plan-slug",
  price_monthly: "plan-monthly",
  price_yearly: "plan-yearly",
  max_users: "plan-max-users",
  max_jobs: "plan-max-jobs",
  max_resumes_per_month: "plan-max-resumes",
  max_chatbot_messages_per_month: "plan-max-chatbot",
  trial_days: "plan-trial",
  is_default: "plan-is_default",
};
/** Top to bottom, as shown in the form. */
const FIELD_ORDER = Object.keys(FIELD_ID) as PlanField[];

export default function PlanFormModal({ isOpen, plan, onClose, onSubmit }: PlanFormModalProps) {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [slugTouched, setSlugTouched] = useState(false);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState<Partial<Record<PlanField, string>>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setForm(plan ? fromPlan(plan) : EMPTY);
    setSlugTouched(!!plan);
    setError("");
    setErrors({});
  }, [isOpen, plan]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  /** Error wiring for one field: spread `props` on the control and render `message` under it. */
  const fieldError = (field: PlanField) => {
    const id = `${FIELD_ID[field]}-error`;
    return { props: errorProps(id, errors[field]), message: <FieldError id={id} message={errors[field]} /> };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const { errors: found, limits, monthly, yearly } = validatePlanForm(form);
    setErrors(found);
    const firstInvalid = FIELD_ORDER.find((field) => found[field]);
    if (firstInvalid) {
      document.getElementById(FIELD_ID[firstInvalid])?.focus();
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
      max_users: limits.max_users,
      max_jobs: limits.max_jobs,
      max_resumes_per_month: limits.max_resumes_per_month,
      max_chatbot_messages_per_month: limits.max_chatbot_messages_per_month,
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

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="plan-name">Name</Label>
              <Input
                id="plan-name"
                {...fieldError("name").props}
                value={form.name}
                maxLength={50}
                required
                onChange={(e) => {
                  set("name", e.target.value);
                  if (!slugTouched) set("slug", slugify(e.target.value));
                }}
              />
              {fieldError("name").message}
            </div>
            <div className="space-y-2">
              <Label htmlFor="plan-slug">Slug</Label>
              <Input
                id="plan-slug"
                {...fieldError("slug").props}
                value={form.slug}
                maxLength={60}
                required
                onChange={(e) => {
                  setSlugTouched(true);
                  set("slug", e.target.value);
                }}
              />
              {fieldError("slug").message}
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
                  <Input id="plan-monthly" {...fieldError("price_monthly").props} type="number" min={0} step="0.01" value={form.price_monthly} onChange={(e) => set("price_monthly", e.target.value)} />
                  {fieldError("price_monthly").message}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="plan-yearly">Yearly price</Label>
                  <Input id="plan-yearly" {...fieldError("price_yearly").props} type="number" min={0} step="0.01" value={form.price_yearly} onChange={(e) => set("price_yearly", e.target.value)} />
                  {fieldError("price_yearly").message}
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
                <Input id="plan-max-users" {...fieldError("max_users").props} inputMode="numeric" placeholder="Unlimited" value={form.max_users} onChange={(e) => set("max_users", e.target.value)} />
                {fieldError("max_users").message}
              </div>
              <div className="space-y-2">
                <Label htmlFor="plan-max-jobs">Max job postings</Label>
                <Input id="plan-max-jobs" {...fieldError("max_jobs").props} inputMode="numeric" placeholder="Unlimited" value={form.max_jobs} onChange={(e) => set("max_jobs", e.target.value)} />
                {fieldError("max_jobs").message}
              </div>
              <div className="space-y-2">
                <Label htmlFor="plan-max-resumes">Resumes / month</Label>
                <Input id="plan-max-resumes" {...fieldError("max_resumes_per_month").props} inputMode="numeric" placeholder="Unlimited" value={form.max_resumes_per_month} onChange={(e) => set("max_resumes_per_month", e.target.value)} />
                {fieldError("max_resumes_per_month").message}
              </div>
              <div className="space-y-2">
                <Label htmlFor="plan-max-chatbot">AI assistant messages / month</Label>
                <Input id="plan-max-chatbot" {...fieldError("max_chatbot_messages_per_month").props} inputMode="numeric" placeholder="Unlimited" value={form.max_chatbot_messages_per_month} onChange={(e) => set("max_chatbot_messages_per_month", e.target.value)} />
                {fieldError("max_chatbot_messages_per_month").message}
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
              <Input id="plan-trial" {...fieldError("trial_days").props} type="number" min={0} max={365} value={form.trial_days} onChange={(e) => set("trial_days", e.target.value)} />
              {fieldError("trial_days").message}
            </div>
          </div>

          <div className="space-y-3 rounded-lg border p-4">
            {toggles.map((t) => (
              <div key={t.key} className="flex items-center justify-between gap-4">
                <div>
                  <Label htmlFor={`plan-${t.key}`}>{t.label}</Label>
                  <p className="text-xs text-muted-foreground">{t.hint}</p>
                  {t.key === "is_default" && fieldError("is_default").message}
                </div>
                <Switch id={`plan-${t.key}`} {...(t.key === "is_default" ? fieldError("is_default").props : {})} checked={form[t.key]} onCheckedChange={(v) => set(t.key, v)} />
              </div>
            ))}
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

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
