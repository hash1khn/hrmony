"use client";

import { useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authInputClass, authLabelClass } from "@/components/auth/AuthShell";

interface PasswordFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  error?: string;
  placeholder?: string;
}

/** New-password input with a show/hide button, the rule under it and its own error. */
export function PasswordField({ id, label, value, onChange, hint, error, placeholder }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const noteId = `${id}-note`;
  const note = error ?? hint;
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className={authLabelClass}>
        {label}
      </Label>
      <div className="relative">
        <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[#5f7079]" aria-hidden="true" />
        <Input
          id={id}
          type={visible ? "text" : "password"}
          autoComplete="new-password"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={note ? noteId : undefined}
          className={`${authInputClass} pr-12`}
          required
        />
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
          className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-md text-[#5f7079] hover:text-[#0e1a20] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f5f7a]"
        >
          {visible ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
        </button>
      </div>
      {note && (
        <p id={noteId} role={error ? "alert" : undefined} className={`text-sm ${error ? "font-semibold text-red-800" : "text-[#4a5b64]"}`}>
          {note}
        </p>
      )}
    </div>
  );
}
