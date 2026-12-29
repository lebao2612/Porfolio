import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Le Bao — Midnight Atelier 3D Interactive Portfolio",
    short_name: "Le Bao 3D",
    description:
      "Interactive 3D Midnight Atelier studio desk, achievements vault, developer journal, and tactile 3D portfolio monograph by Le Bao.",
    start_url: "/",
    display: "standalone",
    background_color: "#070a14",
    theme_color: "#070a14",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "48x48",
        type: "image/x-icon",
      },
    ],
  };
}
