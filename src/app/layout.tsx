import type { Metadata, Viewport } from "next";
import { Manrope, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { AuthProvider } from "@/contexts/AuthContext";
import { ReduxProvider } from "@/store/ReduxProvider";
import { Toaster } from "@/components/ui/toaster";
import VirtualHRAssistant from "@/components/VirtualHRAssistant";
import PWARegister from "@/components/PWARegister";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "HRMony - AI Powered HR Management System",
  description: "AI Based HR management system for efficient workforce management",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/logo.svg",
    shortcut: "/logo.svg",
    apple: "/logo.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#1f5f7a",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="motion-safe:scroll-smooth">
      <body className={`${manrope.className} ${geistMono.variable} antialiased`}>
        <ReduxProvider>
          <AuthProvider>
            {children}
            <VirtualHRAssistant />
            <PWARegister />
          </AuthProvider>
        </ReduxProvider>
        <Toaster />
        <Analytics />
      </body>
    </html>
  );
}
