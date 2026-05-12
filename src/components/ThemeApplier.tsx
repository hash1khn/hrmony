"use client";

import { useEffect } from "react";

interface ThemeApplierProps {
  roleClass: string;
}

/**
 * Applies the role-based CSS class to document.body so that
 * Radix UI Dialog/Sheet portals (which render into body) also
 * inherit the correct CSS custom property overrides (--primary, etc.)
 */
export default function ThemeApplier({ roleClass }: ThemeApplierProps) {
  useEffect(() => {
    const allRoleClasses = [
      "bg-gradient-admin",
      "bg-gradient-hr-manager",
      "bg-gradient-employee",
      "bg-gradient-superadmin",
    ];
    // Remove any previously applied role class
    document.body.classList.remove(...allRoleClasses);
    // Apply the current role class
    document.body.classList.add(roleClass);

    return () => {
      document.body.classList.remove(roleClass);
    };
  }, [roleClass]);

  return null;
}
