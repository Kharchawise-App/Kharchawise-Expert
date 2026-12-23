import { CITIES, PROFESSION_TYPES } from "@/lib/constants";
import { FAQS, STEPS } from "@/lib/content";
import { absoluteUrl } from "@/lib/seo";

function link(title: string, path: string, description: string) {
  return `- [${title}](${absoluteUrl(path)}): ${description}`;
}

export function GET() {
  const body = [
    "# KharchaWise Experts",
    "",
    "> A booking marketplace for accountants, Chartered Accountants, tax consultants, auditors, and related professionals in Nepal. Clients compare document-reviewed profiles and fees, then request a consultation.",
    "",
    "Anyone can browse profiles without an account. Sending a booking request needs a free client account. Fees are in Nepalese rupees and times are in Nepal Time.",
    "",
    "## Main pages",
    "",
    link("Home", "/", "Overview and featured professionals"),
    link("Browse professionals", "/professionals", "Directory of approved professionals, searchable by city, profession, and specialisation"),
    link("How it works", "/how-it-works", "How document review and booking work for clients"),
    link("For professionals", "/for-professionals", "How to list a practice and receive booking requests"),
    "",
    "## Professionals by practice",
    "",
    ...PROFESSION_TYPES.map((item) =>
      link(item.plural, `/professionals/practice/${item.slug}`, item.description),
    ),
    "",
    "## Professionals by city",
    "",
    ...CITIES.map((city) =>
      link(city.name, `/professionals/city/${city.slug}`, `Professionals in ${city.name}, ${city.state}`),
    ),
    "",
    "## How a booking works",
    "",
    ...STEPS.map((step, index) => `${index + 1}. **${step.title}**: ${step.text}`),
    "",
    "## Frequently asked questions",
    "",
    ...FAQS.flatMap((faq) => [`### ${faq.question}`, "", faq.answer, ""]),
    "## Optional",
    "",
    link("Sitemap", "/sitemap.xml", "All public pages, including individual professional profiles"),
    "",
  ].join("\n");

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
