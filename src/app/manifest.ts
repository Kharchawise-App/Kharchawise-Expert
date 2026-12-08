import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "KharchaWise Experts",
    short_name: "KW Experts",
    description: "Book a document-reviewed accountant, CA, tax consultant, or auditor.",
    start_url: "/",
    display: "standalone",
    background_color: "#f4f0e7",
    theme_color: "#1c4536",
    lang: "en-NP",
  };
}
