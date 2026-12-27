"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mail } from "lucide-react";
import { apiClient } from "@/lib/api";
import { AuthShell, authButtonClass, authErrorClass, authInputClass, authLabelClass, authLinkClass } from "@/components/auth/AuthShell";

const shell = {
  image: "/images/landing/auth-login.jpg",
  imageAlt: "",
  tagline: "Sign in to your HRMony workspace.",
};

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    try {
      await apiClient.forgotPassword(email);
      setSubmitted(true);
    } catch {
      setError("The reset link could not be sent. Check your connection and try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (submitted) {
    return (
      <AuthShell {...shell} title="Check your email" subtitle="Open the link in the email to choose a new password.">
        <div role="status" className="space-y-4 text-[16px] leading-relaxed text-[#2c3d46]">
          <p>
            If an account exists for <strong className="break-words text-[#0e1a20]">{email}</strong>, a reset link is on its way.
          </p>
          <p>
            Nothing after a few minutes? Check your spam folder, or{" "}
            <button type="button" onClick={() => setSubmitted(false)} className={authLinkClass}>
              try again
            </button>
            .
          </p>
        </div>
        <Button asChild className={`mt-8 ${authButtonClass}`}>
          <Link href="/login">Back to sign in</Link>
        </Button>
      </AuthShell>
    );
  }

  return (
    <AuthShell {...shell} title="Forgot your password?" subtitle="Enter your work email and we'll send you a link to reset it.">
      {error && (
        <div role="alert" className={authErrorClass}>
          {error}
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="email" className={authLabelClass}>
            Email address
          </Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[#5f7079]" aria-hidden="true" />
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              value={email}
              onChange={(e) => { setError(""); setEmail(e.target.value); }}
              className={authInputClass}
              required
            />
          </div>
        </div>
        <Button type="submit" disabled={isLoading} className={authButtonClass}>
          {isLoading ? "Sending..." : "Send reset link"}
        </Button>
      </form>
      <p className="mt-8 text-[15px] text-[#2c3d46]">
        Remembered it?{" "}
        <Link href="/login" className={authLinkClass}>
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
