export const PROFESSION_TYPES = [
  {
    value: "CHARTERED_ACCOUNTANT",
    label: "Chartered Accountant",
    plural: "Chartered Accountants",
    slug: "chartered-accountants",
    description:
      "ICAN-qualified Chartered Accountants for tax, audit, compliance, and business advisory.",
  },
  {
    value: "SEMI_QUALIFIED_CA",
    label: "Semi-qualified CA",
    plural: "Semi-qualified CAs",
    slug: "semi-qualified-cas",
    description:
      "CA students and part-qualified accountants for bookkeeping, tax filing, and compliance support.",
  },
  {
    value: "ACCOUNTANT",
    label: "Accountant",
    plural: "Accountants",
    slug: "accountants",
    description: "Day-to-day bookkeeping, payroll, and management accounts.",
  },
  {
    value: "TAX_CONSULTANT",
    label: "Tax consultant",
    plural: "Tax consultants",
    slug: "tax-consultants",
    description: "Income-tax planning, return filing, and notice replies.",
  },
  {
    value: "AUDITOR",
    label: "Auditor",
    plural: "Auditors",
    slug: "auditors",
    description: "Registered auditors for statutory, internal, and tax audits with a clear scope.",
  },
  {
    value: "COMPANY_SECRETARY",
    label: "Company Secretary",
    plural: "Company Secretaries",
    slug: "company-secretaries",
    description: "Office of the Company Registrar filings, board process, and company law compliance.",
  },
  {
    value: "GST_PRACTITIONER",
    label: "VAT practitioner",
    plural: "VAT practitioners",
    slug: "vat-practitioners",
    description: "VAT registration, returns, reconciliations, and notices.",
  },
  {
    value: "OTHER",
    label: "Other accounting professional",
    plural: "Accounting professionals",
    slug: "accounting-professionals",
    description: "Specialist finance help that does not fit the roles above.",
  },
] as const;

export const PROFESSION_VALUES = PROFESSION_TYPES.map((item) => item.value) as [
  (typeof PROFESSION_TYPES)[number]["value"],
  ...(typeof PROFESSION_TYPES)[number]["value"][],
];

export type ProfessionValue = (typeof PROFESSION_TYPES)[number]["value"];

export const AVAILABILITY_OPTIONS = [
  { value: "WEEKDAYS", label: "Weekdays" },
  { value: "WEEKENDS", label: "Weekends" },
  { value: "FLEXIBLE", label: "Flexible hours" },
  { value: "BY_APPOINTMENT", label: "By appointment" },
] as const;

export const AVAILABILITY_VALUES = AVAILABILITY_OPTIONS.map((item) => item.value) as [
  (typeof AVAILABILITY_OPTIONS)[number]["value"],
  ...(typeof AVAILABILITY_OPTIONS)[number]["value"][],
];

export const DOCUMENT_TYPES = [
  { value: "LICENSE", label: "Practice licence" },
  { value: "CERTIFICATE", label: "Certificate" },
  { value: "MEMBERSHIP", label: "Membership card or letter" },
  { value: "ID_PROOF", label: "Identity proof" },
  { value: "OTHER", label: "Other supporting document" },
] as const;

export const DOCUMENT_VALUES = DOCUMENT_TYPES.map((item) => item.value) as [
  (typeof DOCUMENT_TYPES)[number]["value"],
  ...(typeof DOCUMENT_TYPES)[number]["value"][],
];

export const SPECIALIZATIONS = [
  "VAT returns",
  "Income tax",
  "TDS",
  "Statutory audit",
  "Internal audit",
  "Bookkeeping",
  "Payroll",
  "Company incorporation",
  "OCR compliance",
  "Virtual CFO",
  "NRN taxation",
  "Startup advisory",
] as const;

export const LANGUAGES = [
  "Nepali",
  "English",
  "Hindi",
  "Maithili",
  "Bhojpuri",
  "Nepal Bhasa",
  "Tharu",
  "Tamang",
  "Magar",
  "Gurung",
] as const;

export const STATES = [
  "Koshi Province",
  "Madhesh Province",
  "Bagmati Province",
  "Gandaki Province",
  "Lumbini Province",
  "Karnali Province",
  "Sudurpashchim Province",
] as const;

export const CITIES = [
  {
    slug: "kathmandu",
    name: "Kathmandu",
    state: "Bagmati Province",
    blurb:
      "Trading firms, startups, and family businesses in Kathmandu book CAs here for VAT, audit, and tax notices.",
  },
  {
    slug: "lalitpur",
    name: "Lalitpur",
    state: "Bagmati Province",
    blurb:
      "Find accountants in Lalitpur for payroll, bookkeeping, and income-tax filing for professionals and small companies.",
  },
  {
    slug: "bhaktapur",
    name: "Bhaktapur",
    state: "Bagmati Province",
    blurb:
      "Bhaktapur professionals list fees, languages, and document status before you request a time.",
  },
  {
    slug: "pokhara",
    name: "Pokhara",
    state: "Gandaki Province",
    blurb:
      "Hotels, startups, and family firms in Pokhara use this list to compare virtual CFO and compliance support.",
  },
  {
    slug: "bharatpur",
    name: "Bharatpur",
    state: "Bagmati Province",
    blurb:
      "Company secretaries and accountants in Bharatpur help with Office of the Company Registrar filings and routine compliance.",
  },
  {
    slug: "biratnagar",
    name: "Biratnagar",
    state: "Koshi Province",
    blurb:
      "Biratnagar professionals on KharchaWise cover income tax, VAT, and ongoing tax advisory.",
  },
  {
    slug: "birgunj",
    name: "Birgunj",
    state: "Madhesh Province",
    blurb:
      "VAT practitioners in Birgunj support traders and importers with returns and reconciliations.",
  },
  {
    slug: "janakpur",
    name: "Janakpur",
    state: "Madhesh Province",
    blurb:
      "Compare Chartered Accountants in Janakpur for tax filing, business setup, and local compliance.",
  },
  {
    slug: "butwal",
    name: "Butwal",
    state: "Lumbini Province",
    blurb:
      "Manufacturing and trading firms in Butwal book auditors here for statutory and internal audit scopes.",
  },
  {
    slug: "nepalgunj",
    name: "Nepalgunj",
    state: "Lumbini Province",
    blurb:
      "Book a Nepalgunj accountant for income tax, TDS, and bookkeeping with the fee shown before you write.",
  },
  {
    slug: "dhangadhi",
    name: "Dhangadhi",
    state: "Sudurpashchim Province",
    blurb:
      "Professionals in Dhangadhi list their fees, languages, and document status before you request a time.",
  },
  {
    slug: "dharan",
    name: "Dharan",
    state: "Koshi Province",
    blurb:
      "Dharan accountants and tax consultants help with returns, payroll, and day-to-day books.",
  },
] as const;

export const VERIFICATION_LABELS: Record<string, string> = {
  DRAFT: "Draft",
  PENDING: "Under review",
  APPROVED: "Approved",
  REJECTED: "Needs changes",
  SUSPENDED: "Paused",
};

export const BOOKING_LABELS: Record<string, string> = {
  REQUESTED: "Waiting for a reply",
  ACCEPTED: "Confirmed",
  DECLINED: "Declined",
  CANCELLED: "Cancelled",
  COMPLETED: "Completed",
};

export const DOCUMENT_STATUS_LABELS: Record<string, string> = {
  PENDING: "Waiting for review",
  APPROVED: "Accepted",
  REJECTED: "Needs a new file",
};

export function professionByValue(value: string) {
  return PROFESSION_TYPES.find((item) => item.value === value);
}

export function professionBySlug(slug: string) {
  return PROFESSION_TYPES.find((item) => item.slug === slug);
}

export function cityBySlug(slug: string) {
  return CITIES.find((city) => city.slug === slug);
}

export function cityByName(name: string) {
  return CITIES.find((city) => city.name.toLowerCase() === name.toLowerCase());
}

export function availabilityLabel(value: string) {
  return AVAILABILITY_OPTIONS.find((item) => item.value === value)?.label ?? value;
}

export function documentTypeLabel(value: string) {
  return DOCUMENT_TYPES.find((item) => item.value === value)?.label ?? value;
}
