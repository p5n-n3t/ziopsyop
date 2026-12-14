import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ZIOPSYOP — Signal From Noise",
    short_name: "ZIOPSYOP",
    description:
      "Open-source counter-propaganda platform analyzing 1.47M+ messages across 20 multilingual news channels, Reddit, and Discord to document Israeli information operations in the Lebanon conflict.",
    start_url: "/",
    display: "standalone",
    background_color: "#060608",
    theme_color: "#060608",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
