"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Mail, ArrowRight, User, Building, Phone } from "lucide-react";
import { useSignup } from "@/hooks/useAuth";
import { PasswordField } from "@/components/auth/PasswordField";
import { PASSWORD_MIN_LENGTH } from "@/lib/passwordChange";
import { LEGAL_LINKS } from "@/lib/legal";
import { AuthShell, authButtonClass, authInputClass, authLabelClass, authLinkClass } from "@/components/auth/AuthShell";

const iconClass = "absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[#5f7079]";

function AwaitingApproval({ organization, email }: { organization: string; email: string }) {
  const panelRef = useRef<HTMLDivElement>(null);

  // The form this replaces is long: bring the message into view and announce it.
  useEffect(() => {
    window.scrollTo(0, 0);
    panelRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <AuthShell
      image="/images/landing/auth-signup.jpg"
      imageAlt="A smiling employee working at a laptop in a colorful office"
      tagline="Set up HR for your whole team in one afternoon."
      title="Awaiting approval"
      subtitle="Thanks for signing up. We review every new organization before it opens."
    >
      <div ref={panelRef} tabIndex={-1} className="space-y-6 outline-none">
        <p className="text-[16px] leading-relaxed text-[#2c3d46]">
          <strong className="text-[#0e1a20]">{organization}</strong> is waiting for approval. Once it is approved, sign in
          with <strong className="break-words text-[#0e1a20]">{email}</strong> and the password you just chose.
        </p>
        <p className="text-[15px] leading-relaxed text-[#2c3d46]">
          Already had an account with this email? Sign in with your existing password, or{" "}
          <Link href="/forgot-password" className={authLinkClass}>
            reset it
          </Link>
          .
        </p>
        <Button asChild className={authButtonClass}>
          <Link href="/login">Go to sign in</Link>
        </Button>
        <p className="text-[15px] text-[#2c3d46]">
          <Link href="/" className={authLinkClass}>
            Back to the home page
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}

export default function SignUpPage() {
  const [submitted, setSubmitted] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ password?: string; confirm?: string }>({});
  const [error, setError] = useState<string>("");
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    organization: "",
    password: "",
    confirmPassword: "",
    agreeToTerms: false,
  });

  const { signup, isLoading } = useSignup();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Shown next to the field: the form is long and the banner above it can be off screen.
    const invalid: typeof fieldErrors = {};
    if (formData.password.length < PASSWORD_MIN_LENGTH) invalid.password = `Use at least ${PASSWORD_MIN_LENGTH} characters.`;
    else if (formData.password !== formData.confirmPassword) invalid.confirm = "The passwords do not match.";
    setFieldErrors(invalid);
    if (invalid.password || invalid.confirm) {
      document.getElementById(invalid.password ? "password" : "confirmPassword")?.focus();
      return;
    }

    if (!formData.agreeToTerms) {
      setError("Please agree to the terms and conditions.");
      return;
    }

    // Plan chosen on the pricing page (?plan=<slug>); the backend ignores unknown slugs.
    const planParam = new URLSearchParams(window.location.search).get("plan");
    const planSlug =
      planParam && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(planParam) ? planParam : undefined;

    const result = await signup({
      email: formData.email,
      password: formData.password,
      first_name: formData.firstName,
      last_name: formData.lastName,
      phone: formData.phone,
      organization_name: formData.organization,
      plan_slug: planSlug,
      // Role will be assigned by backend - not sent from frontend for security
    });

    if (!result.success) {
      setError(result.error || "Signup failed. Please try again.");
      return;
    }
    setSubmitted(true);
  };

  if (submitted) {
    return <AwaitingApproval organization={formData.organization.trim()} email={formData.email.trim()} />;
  }

  return (
    <AuthShell
      image="/images/landing/auth-signup.jpg"
      imageAlt="A smiling employee working at a laptop in a colorful office"
      tagline="Set up HR for your whole team in one afternoon."
      title="Create your account"
      subtitle="Start managing attendance, leave and hiring in one place."
    >
      {error && (
        <div role="alert" className="mb-5 rounded-lg border border-red-300 bg-red-50 p-3 text-sm font-semibold text-red-800">
          {error}
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="firstName" className={authLabelClass}>
              First name
            </Label>
            <div className="relative">
              <User className={iconClass} aria-hidden="true" />
              <Input
                id="firstName"
                type="text"
                autoComplete="given-name"
                placeholder="Ayesha"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                className={authInputClass}
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="lastName" className={authLabelClass}>
              Last name
            </Label>
            <div className="relative">
              <User className={iconClass} aria-hidden="true" />
              <Input
                id="lastName"
                type="text"
                autoComplete="family-name"
                placeholder="Khan"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                className={authInputClass}
                required
              />
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="email" className={authLabelClass}>
            Email address
          </Label>
          <div className="relative">
            <Mail className={iconClass} aria-hidden="true" />
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className={authInputClass}
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone" className={authLabelClass}>
            Phone number <span className="font-normal text-[#4a5b64]">(optional)</span>
          </Label>
          <div className="relative">
            <Phone className={iconClass} aria-hidden="true" />
            <Input
              id="phone"
              type="tel"
              autoComplete="tel"
              placeholder="+92 300 1234567"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className={authInputClass}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="organization" className={authLabelClass}>
            Organization name
          </Label>
          <div className="relative">
            <Building className={iconClass} aria-hidden="true" />
            <Input
              id="organization"
              type="text"
              autoComplete="organization"
              placeholder="Your Company Ltd."
              value={formData.organization}
              onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
              className={authInputClass}
              required
            />
          </div>
        </div>

        <PasswordField
          id="password"
          label="Password"
          placeholder="Create a password"
          value={formData.password}
          onChange={(password) => { setFieldErrors({}); setFormData({ ...formData, password }); }}
          hint={`At least ${PASSWORD_MIN_LENGTH} characters.`}
          error={fieldErrors.password}
        />
        <PasswordField
          id="confirmPassword"
          label="Confirm password"
          placeholder="Repeat your password"
          value={formData.confirmPassword}
          onChange={(confirmPassword) => { setFieldErrors({}); setFormData({ ...formData, confirmPassword }); }}
          error={fieldErrors.confirm}
        />

        <div className="flex items-start gap-2.5">
          <Checkbox
            id="terms"
            className="mt-0.5"
            checked={formData.agreeToTerms}
            onCheckedChange={(checked) => setFormData({ ...formData, agreeToTerms: checked as boolean })}
            required
          />
          <label htmlFor="terms" className="cursor-pointer text-sm leading-snug text-[#2c3d46]">
            I agree to the{" "}
            <Link href={LEGAL_LINKS[0].href} target="_blank" rel="noopener noreferrer" className={authLinkClass}>
              {LEGAL_LINKS[0].label}
              <span className="sr-only"> (opens in a new tab)</span>
            </Link>{" "}
            and{" "}
            <Link href={LEGAL_LINKS[1].href} target="_blank" rel="noopener noreferrer" className={authLinkClass}>
              {LEGAL_LINKS[1].label}
              <span className="sr-only"> (opens in a new tab)</span>
            </Link>
          </label>
        </div>

        <Button type="submit" disabled={isLoading} className={authButtonClass}>
          {isLoading ? (
            <span>Creating account...</span>
          ) : (
            <>
              <span>Create account</span>
              <ArrowRight className="ml-2 h-5 w-5" aria-hidden="true" />
            </>
          )}
        </Button>
      </form>

      <p className="mt-8 text-[15px] text-[#2c3d46]">
        Already have an account?{" "}
        <Link href="/login" className={authLinkClass}>
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
