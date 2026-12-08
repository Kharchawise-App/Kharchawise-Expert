export type PublicService = {
  id: string;
  name: string;
  description: string;
  price: number;
  durationMinutes: number;
};

export type PublicQualification = {
  id: string;
  title: string;
  institution: string;
  year: number;
  credentialId: string | null;
};

export type PublicReview = {
  id: string;
  rating: number;
  comment: string;
  author: string;
  createdAt: string;
};

export type ProfessionalSummary = {
  id: string;
  slug: string;
  name: string;
  professionType: string;
  firmName: string | null;
  headline: string;
  city: string;
  state: string;
  experienceYears: number;
  consultationFee: number | null;
  availability: string;
  languages: string[];
  specializations: string[];
  ratingAverage: number;
  reviewCount: number;
  startingPrice: number | null;
};

export type PublicProfessional = ProfessionalSummary & {
  bio: string;
  membershipNumber: string | null;
  hourlyRate: number | null;
  services: PublicService[];
  qualifications: PublicQualification[];
  reviews: PublicReview[];
};

export type PracticeDocument = {
  id: string;
  type: string;
  fileName: string;
  status: string;
  reviewNote: string | null;
  createdAt: string;
};

export type PracticeService = {
  id: string;
  name: string;
  description: string;
  price: number;
  durationMinutes: number;
};

export type PracticeQualification = {
  id: string;
  title: string;
  institution: string;
  year: string;
  credentialId: string;
};

export type PracticeData = {
  id: string;
  slug: string;
  status: string;
  rejectionReason: string | null;
  professionType: string;
  firmName: string;
  membershipNumber: string;
  headline: string;
  bio: string;
  experienceYears: number;
  city: string;
  state: string;
  consultationFee: string;
  hourlyRate: string;
  availability: string;
  languages: string[];
  specializations: string[];
  qualifications: PracticeQualification[];
  services: PracticeService[];
  documents: PracticeDocument[];
};

export type BookingView = {
  id: string;
  reference: string;
  status: string;
  scheduledAt: string;
  message: string;
  statusNote: string | null;
  serviceName: string | null;
  price: number | null;
  counterpartName: string;
  counterpartSlug: string | null;
  counterpartMeta: string;
  review: { rating: number; comment: string } | null;
  actions: Array<"accept" | "decline" | "cancel" | "complete" | "review">;
};

export type AdminProfessionalRow = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  slug: string;
  city: string;
  state: string;
  professionType: string;
  status: string;
  submittedAt: string | null;
  documentCount: number;
  pendingDocuments: number;
};

export type SessionView = {
  id: string;
  name: string;
  role: "CLIENT" | "PROFESSIONAL" | "ADMIN";
};
