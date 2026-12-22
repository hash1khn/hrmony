import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "HRMony",
    short_name: "HRMony",
    description: "Attendance, leave, shifts, payroll, tickets and AI-assisted hiring in one place.",
    start_url: "/",
    display: "standalone",
    // Matches the landing background so the splash screen does not flash white.
    background_color: "#f5f6f2",
    theme_color: "#1f5f7a",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/logo.svg", sizes: "any", type: "image/svg+xml" },
    ],
  };
}
