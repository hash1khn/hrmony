import React from "react";
import DashboardHeader from "@/components/DashboardHeader";
// import Footer from "@/components/Footer";

export default function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gradient-superadmin">
      <DashboardHeader />
      <main className="pb-10 px-4 lg:px-6 xl:px-8 pt-24">
        {children}
      </main>
      {/* <Footer /> */}
    </div>
  );
}
