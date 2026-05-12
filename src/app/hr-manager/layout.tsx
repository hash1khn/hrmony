import React from "react";
import DashboardHeader from "@/components/DashboardHeader";
import AuthGuard from "@/components/AuthGuard";
import ThemeApplier from "@/components/ThemeApplier";
import { UserRole } from "@/types/auth.types";
// import Footer from "@/components/Footer";

export default function HRManagerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard requiredRole={[UserRole.HR_MANAGER, UserRole.ADMIN]}>
      <ThemeApplier roleClass="bg-gradient-hr-manager" />
      <div className="min-h-screen bg-gradient-hr-manager">
        <DashboardHeader />
        <main className="pb-10 px-4 sm:px-6 lg:px-8 xl:px-10 pt-20">
          {children}
        </main>
        {/* <Footer /> */}
      </div>
    </AuthGuard>
  );
}
