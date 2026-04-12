import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "HRMony",
    short_name: "HRMony",
    description: "AI Based HR management system for efficient workforce management",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#1f5f7a",
    orientation: "portrait",
    icons: [
      {
        src: "/logo.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
