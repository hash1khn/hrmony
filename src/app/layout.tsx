import type { Metadata, Viewport } from "next";
import { Manrope, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { AuthProvider } from "@/contexts/AuthContext";
import { ReduxProvider } from "@/store/ReduxProvider";
import { Toaster } from "@/components/ui/toaster";
import { ConfirmProvider } from "@/components/ui/confirm-provider";
import VirtualHRAssistant from "@/components/VirtualHRAssistant";
import PWARegister from "@/components/PWARegister";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "HRMony: HR management with AI hiring", template: "%s - HRMony" },
  description: "Attendance, leave, shifts, payroll, tickets and AI-assisted hiring in one place.",
  manifest: "/manifest.webmanifest",
  metadataBase: new URL(SITE_URL),
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/logo.svg", type: "image/svg+xml" },
    ],
    shortcut: "/icons/icon-192.png",
    // iOS ignores SVG touch icons.
    apple: { url: "/icons/apple-icon.png", sizes: "180x180", type: "image/png" },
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
    <html lang="en" className={`${manrope.variable} ${geistMono.variable} motion-safe:scroll-smooth`}>
      <body className={`${manrope.className} antialiased`}>
        <ReduxProvider>
          <AuthProvider>
            <ConfirmProvider>{children}</ConfirmProvider>
            <VirtualHRAssistant />
            <PWARegister />
          </AuthProvider>
        </ReduxProvider>
        <Toaster />
        {process.env.VERCEL ? <Analytics /> : null}
      </body>
    </html>
  );
}
