import type { Metadata, Viewport } from "next";
import { Fraunces, Outfit } from "next/font/google";
import { siteUrl } from "@/lib/seo";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "KharchaWise Experts | Book a verified Chartered Accountant",
    template: "%s | KharchaWise Experts",
  },
  description:
    "Compare accountants, Chartered Accountants, tax consultants, and auditors in Nepal. Read their fees, specialisations, and document-reviewed profiles, then request a booking.",
  applicationName: "KharchaWise Experts",
  authors: [{ name: "KharchaWise" }],
  creator: "KharchaWise",
  category: "finance",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_NP",
    siteName: "KharchaWise Experts",
    title: "KharchaWise Experts | Book a verified Chartered Accountant",
    description:
      "Find an accountant or CA whose licence has been reviewed, compare fees, and request a consultation.",
  },
  twitter: {
    card: "summary_large_image",
    title: "KharchaWise Experts",
    description: "Book a document-reviewed accountant, CA, tax consultant, or auditor.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#1c4536",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NP" className={`${outfit.variable} ${fraunces.variable} h-full antialiased`}>
      <body className="min-h-full font-sans text-ink">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-forest focus:px-4 focus:py-2 focus:text-paper"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
