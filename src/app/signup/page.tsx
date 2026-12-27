"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Mail, Lock, Eye, EyeOff, ArrowRight, User, Building, Phone, Globe } from "lucide-react";
import { useSignup } from "@/hooks/useAuth";
import { SUBDOMAIN_REQUIRES_ORGANIZATION, TENANT_BASE_DOMAIN, subdomainError } from "@/lib/tenant-host";
import { AuthShell, authButtonClass, authInputClass, authLabelClass } from "@/components/auth/AuthShell";

const iconClass = "absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[#5f7079]";
const eyeButtonClass =
  "absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-md text-[#5f7079] hover:text-[#0e1a20] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f5f7a]";
const linkClass = "rounded-sm font-bold text-[#1f5f7a] underline underline-offset-4 hover:text-[#0e1a20]";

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
      subtitle="Your account is created. We review every new organization before it opens."
    >
      <div ref={panelRef} tabIndex={-1} className="space-y-6 outline-none">
        <p className="text-[16px] leading-relaxed text-[#2c3d46]">
          <strong className="text-[#0e1a20]">{organization}</strong> is waiting for approval. Once it is approved, sign in
          with <strong className="break-words text-[#0e1a20]">{email}</strong> and the password you just chose.
        </p>
        <Button asChild className={authButtonClass}>
          <Link href="/login">Go to sign in</Link>
        </Button>
        <p className="text-[15px] text-[#2c3d46]">
          <Link href="/" className={linkClass}>
            Back to the home page
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}

export default function SignUpPage() {
  const [submitted, setSubmitted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string>("");
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    organization: "",
    subdomain: "",
    password: "",
    confirmPassword: "",
    agreeToTerms: false,
  });

  const { signup, isLoading } = useSignup();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords don't match!");
      return;
    }

    if (!formData.agreeToTerms) {
      setError("Please agree to the terms and conditions.");
      return;
    }

    const subdomain = formData.subdomain.trim().toLowerCase();
    if (TENANT_BASE_DOMAIN && subdomain) {
      if (!formData.organization.trim()) {
        setError(SUBDOMAIN_REQUIRES_ORGANIZATION);
        return;
      }
      const addressError = subdomainError(subdomain);
      if (addressError) {
        setError(addressError);
        return;
      }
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
      subdomain: subdomain || undefined,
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
                placeholder="John"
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
                placeholder="Doe"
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

        {TENANT_BASE_DOMAIN && (
          <div className="space-y-2">
            <Label htmlFor="subdomain" className={authLabelClass}>
              Workspace address <span className="font-normal text-[#4a5b64]">(optional)</span>
            </Label>
            <div className="flex items-center gap-2">
              <div className="relative min-w-0 flex-1">
                <Globe className={iconClass} aria-hidden="true" />
                <Input
                  id="subdomain"
                  type="text"
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="your-company"
                  aria-describedby="subdomain-suffix"
                  value={formData.subdomain}
                  onChange={(e) => setFormData({ ...formData, subdomain: e.target.value })}
                  className={authInputClass}
                />
              </div>
              <span id="subdomain-suffix" className="shrink-0 text-sm font-semibold text-[#2c3d46]">
                .{TENANT_BASE_DOMAIN}
              </span>
            </div>
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="password" className={authLabelClass}>
            Password
          </Label>
          <div className="relative">
            <Lock className={iconClass} aria-hidden="true" />
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Create a password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className={`${authInputClass} pr-12`}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className={eyeButtonClass}
            >
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirmPassword" className={authLabelClass}>
            Confirm password
          </Label>
          <div className="relative">
            <Lock className={iconClass} aria-hidden="true" />
            <Input
              id="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Repeat your password"
              value={formData.confirmPassword}
              onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
              className={`${authInputClass} pr-12`}
              required
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              aria-label={showConfirmPassword ? "Hide confirmed password" : "Show confirmed password"}
              className={eyeButtonClass}
            >
              {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
        </div>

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
            <Link href="/terms" className={linkClass}>
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className={linkClass}>
              Privacy Policy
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
        <Link href="/login" className={linkClass}>
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
