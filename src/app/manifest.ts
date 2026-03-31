import type { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ClearChoice",
    short_name: "ClearChoice",
    description:
      "A private decision-support layer that models your life in context and evaluates future choices against stability, capacity, and downstream risk.",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    background_color: "#090d13",
    theme_color: "#090d13",
    orientation: "portrait",
    categories: ["productivity", "finance", "lifestyle"],
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Evaluate decision",
        short_name: "Evaluate",
        url: "/decisions/new",
      },
      {
        name: "Add life update",
        short_name: "Update",
        url: "/updates/new",
      },
      {
        name: "History",
        short_name: "History",
        url: "/history",
      },
    ],
  }
}
