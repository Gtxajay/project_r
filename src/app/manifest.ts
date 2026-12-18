import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Project_R — Academic Study-Material Hub",
    short_name: "Project_R",
    description:
      "CSE department academic study-material hub with unit-wise notes, CAT 1 and CAT 2 preparation topics, and verified PDFs.",
    start_url: "/",
    display: "standalone",
    background_color: "#faf9f6",
    theme_color: "#1e3a5f",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
