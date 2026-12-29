"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { apiClient } from "@/lib/api";
import { PASSWORD_MIN_LENGTH } from "@/lib/passwordChange";
import { PasswordField } from "@/components/auth/PasswordField";
import { AuthShell, authButtonClass, authErrorClass, authLinkClass } from "@/components/auth/AuthShell";

const shell = {
  image: "/images/landing/auth-login.jpg",
  imageAlt: "",
  tagline: "Sign in to your HRMony workspace.",
};

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ password?: string; confirm?: string }>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const next: typeof fieldErrors = {};
    if (password.length < PASSWORD_MIN_LENGTH) next.password = `Use at least ${PASSWORD_MIN_LENGTH} characters.`;
    else if (password !== confirmPassword) next.confirm = "The passwords do not match.";
    setFieldErrors(next);
    if (next.password || next.confirm) return;

    setIsLoading(true);
    try {
      await apiClient.resetPassword(token, password);
      setCompleted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "The password could not be changed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (!token) {
    return (
      <AuthShell {...shell} title="This link does not work" subtitle="It is missing its reset code. Ask for a new link to continue.">
        <Button asChild className={authButtonClass}>
          <Link href="/forgot-password">Get a new link</Link>
        </Button>
      </AuthShell>
    );
  }

  if (completed) {
    return (
      <AuthShell {...shell} title="Password updated" subtitle="You can now sign in with your new password.">
        <Button asChild className={authButtonClass}>
          <Link href="/login">Go to sign in</Link>
        </Button>
      </AuthShell>
    );
  }

  return (
    <AuthShell {...shell} title="Choose a new password" subtitle="You will use it the next time you sign in.">
      {error && (
        <div role="alert" className={authErrorClass}>
          {error}
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-5">
        <PasswordField
          id="password"
          label="New password"
          value={password}
          onChange={(v) => { setPassword(v); setFieldErrors({}); }}
          hint={`At least ${PASSWORD_MIN_LENGTH} characters.`}
          error={fieldErrors.password}
        />
        <PasswordField
          id="confirm-password"
          label="Confirm password"
          value={confirmPassword}
          onChange={(v) => { setConfirmPassword(v); setFieldErrors({}); }}
          error={fieldErrors.confirm}
        />
        <Button type="submit" disabled={isLoading} className={authButtonClass}>
          {isLoading ? "Updating..." : "Update password"}
        </Button>
      </form>
      <p className="mt-8 text-[15px] text-[#2c3d46]">
        <Link href="/login" className={authLinkClass}>
          Back to sign in
        </Link>
      </p>
    </AuthShell>
  );
}

export default function ResetPasswordPage() {
  // useSearchParams requires a Suspense boundary for static rendering
  return (
    <Suspense fallback={null}>
      <ResetPasswordForm />
    </Suspense>
  );
}
