import React from "react";
import DashboardHeader from "@/components/DashboardHeader";
import AuthGuard from "@/components/AuthGuard";
import { UserRole } from "@/types/auth.types";
// import Footer from "@/components/Footer";

export default function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard requiredRole={UserRole.SUPER_ADMIN}>
      <div className="min-h-screen bg-gradient-superadmin">
        <DashboardHeader />
        <main className="pb-10 px-4 lg:px-6 xl:px-8 pt-24">
          {children}
        </main>
        {/* <Footer /> */}
      </div>
    </AuthGuard>
  );
}
