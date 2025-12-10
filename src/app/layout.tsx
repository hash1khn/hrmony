import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { AuthProvider } from "@/contexts/AuthContext";
import { ReduxProvider } from "@/store/ReduxProvider";
import { Toaster } from "@/components/ui/toaster";
import VirtualHRAssistant from "@/components/VirtualHRAssistant";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "HRMony - AI Powered HR Management System",
  description: "AI Based HR management system for efficient workforce management",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ReduxProvider>
          <AuthProvider>
            {children}
            <VirtualHRAssistant />
          </AuthProvider>
        </ReduxProvider>
        <Toaster />
        <Analytics />
      </body>
    </html>
  );
}
