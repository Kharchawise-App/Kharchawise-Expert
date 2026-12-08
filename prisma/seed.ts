import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { PrismaClient, type ProfessionType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const professionals = [
  {
    email: "priya.sharma@example.com",
    name: "Priya Sharma",
    phone: "9820011122",
    professionType: "CHARTERED_ACCOUNTANT" as ProfessionType,
    firmName: "Sharma & Co.",
    membershipNumber: "ICAN-184221",
    headline: "VAT, income tax, and startup compliance for Kathmandu firms.",
    bio: "I work with trading firms and early-stage companies that want their VAT, TDS, and income-tax work explained in plain language. A first call usually covers what is already filed, what is pending, and which return or notice should be handled first.",
    experienceYears: 11,
    city: "Kathmandu",
    state: "Bagmati Province",
    consultationFee: 2500,
    hourlyRate: 3500,
    availability: "WEEKDAYS" as const,
    languages: ["Nepali", "English", "Hindi"],
    specializations: ["VAT returns", "Income tax", "Startup advisory"],
    qualifications: [
      { title: "Chartered Accountant", institution: "Institute of Chartered Accountants of Nepal", year: 2015, credentialId: "184221" },
      { title: "BBS", institution: "Tribhuvan University", year: 2012, credentialId: null },
    ],
    services: [
      { name: "VAT return review", description: "Review of one quarter of VAT workings, with a written list of mismatches.", price: 6000, durationMinutes: 90 },
      { name: "Income-tax filing", description: "Preparation and filing of an individual or proprietor return, including a call to walk through the computation.", price: 4500, durationMinutes: 60 },
    ],
  },
  {
    email: "arjun.kapoor@example.com",
    name: "Arjun Kapoor",
    phone: "9845012345",
    professionType: "CHARTERED_ACCOUNTANT" as ProfessionType,
    firmName: "Kapoor Advisory",
    membershipNumber: "ICAN-221904",
    headline: "Virtual CFO support for Pokhara companies.",
    bio: "I help founder-led companies set up a monthly close, read their numbers, and stay current on VAT and TDS. Engagements start with a working session on the existing books rather than a generic package.",
    experienceYears: 8,
    city: "Pokhara",
    state: "Gandaki Province",
    consultationFee: 3000,
    hourlyRate: 4000,
    availability: "FLEXIBLE" as const,
    languages: ["Nepali", "English"],
    specializations: ["Virtual CFO", "Startup advisory", "VAT returns"],
    qualifications: [
      { title: "Chartered Accountant", institution: "Institute of Chartered Accountants of Nepal", year: 2018, credentialId: "221904" },
    ],
    services: [
      { name: "Virtual CFO introduction", description: "A 90-minute review of monthly reporting, cash, and compliance gaps.", price: 8000, durationMinutes: 90 },
      { name: "Monthly compliance check", description: "A checklist review of VAT, TDS, and payroll filings for one month.", price: 7000, durationMinutes: 60 },
    ],
  },
  {
    email: "fatima.qureshi@example.com",
    name: "Fatima Qureshi",
    phone: "9000012345",
    professionType: "TAX_CONSULTANT" as ProfessionType,
    firmName: null,
    membershipNumber: null,
    headline: "Income-tax and NRN return support from Biratnagar.",
    bio: "I prepare income-tax returns for salaried people, consultants, and non-resident Nepalis who need the foreign-income questions answered before filing. I also help draft replies when a return is picked for clarification.",
    experienceYears: 14,
    city: "Biratnagar",
    state: "Koshi Province",
    consultationFee: 1800,
    hourlyRate: 2500,
    availability: "BY_APPOINTMENT" as const,
    languages: ["Nepali", "English", "Maithili"],
    specializations: ["Income tax", "NRN taxation", "TDS"],
    qualifications: [
      { title: "MBS", institution: "Tribhuvan University", year: 2011, credentialId: null },
    ],
    services: [
      { name: "NRN tax consultation", description: "A focused call on residential status, foreign income, and what needs to be reported.", price: 3500, durationMinutes: 60 },
      { name: "Notice reply draft", description: "Draft of a reply to an income-tax clarification, based on the papers you share.", price: 5000, durationMinutes: 90 },
    ],
  },
  {
    email: "daniel.fernandes@example.com",
    name: "Daniel Fernandes",
    phone: "9881122334",
    professionType: "AUDITOR" as ProfessionType,
    firmName: "Fernandes Audit",
    membershipNumber: "ICAN-109332",
    headline: "Statutory and internal audits for Butwal companies.",
    bio: "I scope audits before the fieldwork starts, so the management team knows which records, samples, and timelines are involved. Most of my work is with manufacturing and trading companies around Butwal.",
    experienceYears: 16,
    city: "Butwal",
    state: "Lumbini Province",
    consultationFee: 4000,
    hourlyRate: 4500,
    availability: "WEEKDAYS" as const,
    languages: ["Nepali", "English"],
    specializations: ["Statutory audit", "Internal audit"],
    qualifications: [
      { title: "Chartered Accountant", institution: "Institute of Chartered Accountants of Nepal", year: 2010, credentialId: "109332" },
    ],
    services: [
      { name: "Audit scoping call", description: "A call to define the audit period, deliverables, and the records your team should keep ready.", price: 5000, durationMinutes: 60 },
    ],
  },
  {
    email: "neha.gupta@example.com",
    name: "Neha Gupta",
    phone: "9810098765",
    professionType: "ACCOUNTANT" as ProfessionType,
    firmName: "Gupta Books",
    membershipNumber: null,
    headline: "Bookkeeping and payroll for Lalitpur teams.",
    bio: "I keep monthly books, payroll, and TDS working papers for small teams that do not have a full-time accountant. You get a short note with what was posted and what is still missing.",
    experienceYears: 6,
    city: "Lalitpur",
    state: "Bagmati Province",
    consultationFee: 1200,
    hourlyRate: 1500,
    availability: "WEEKDAYS" as const,
    languages: ["Nepali", "English"],
    specializations: ["Bookkeeping", "Payroll", "TDS"],
    qualifications: [
      { title: "BBS", institution: "Tribhuvan University", year: 2018, credentialId: null },
    ],
    services: [
      { name: "Monthly bookkeeping", description: "Posting and a one-page summary for one month of sales, purchases, and bank entries.", price: 8000, durationMinutes: 120 },
      { name: "Payroll check", description: "Review of one month of salary workings, deductions, and TDS.", price: 3000, durationMinutes: 45 },
    ],
  },
  {
    email: "sneha.iyer@example.com",
    name: "Sneha Iyer",
    phone: "9444011223",
    professionType: "COMPANY_SECRETARY" as ProfessionType,
    firmName: "Iyer Corporate",
    membershipNumber: "ICSI-A45211",
    headline: "Company registrar filings and board process for Bharatpur companies.",
    bio: "I help private companies keep annual filings, director changes, and board minutes in order. The first meeting is used to list what is already filed and what is overdue.",
    experienceYears: 9,
    city: "Bharatpur",
    state: "Bagmati Province",
    consultationFee: 2200,
    hourlyRate: 3000,
    availability: "BY_APPOINTMENT" as const,
    languages: ["Nepali", "English"],
    specializations: ["OCR compliance", "Company incorporation"],
    qualifications: [
      { title: "Company Secretary", institution: "Institute of Chartered Secretaries of Nepal", year: 2017, credentialId: "A45211" },
    ],
    services: [
      { name: "Company filing review", description: "A review of annual filing status and the forms still required for one company.", price: 4500, durationMinutes: 60 },
    ],
  },
  {
    email: "rohan.mehta@example.com",
    name: "Rohan Mehta",
    phone: "9898012345",
    professionType: "GST_PRACTITIONER" as ProfessionType,
    firmName: null,
    membershipNumber: "VAT-MD-2291",
    headline: "VAT returns for Birgunj traders and importers.",
    bio: "I file VAT returns for trading businesses and help reconcile portal data with the sales register. This profile is waiting for an admin to review the uploaded certificate.",
    experienceYears: 7,
    city: "Birgunj",
    state: "Madhesh Province",
    consultationFee: 1500,
    hourlyRate: 2000,
    availability: "WEEKDAYS" as const,
    languages: ["Nepali", "Bhojpuri", "Hindi"],
    specializations: ["VAT returns"],
    qualifications: [
      { title: "VAT practitioner", institution: "Inland Revenue Department", year: 2019, credentialId: "MD-2291" },
    ],
    services: [
      { name: "Monthly VAT return", description: "Preparation of one month of sales, purchases, and the VAT return.", price: 2500, durationMinutes: 60 },
    ],
    status: "PENDING" as const,
  },
  {
    email: "kabir.singh@example.com",
    name: "Kabir Singh",
    phone: "9414011122",
    professionType: "CHARTERED_ACCOUNTANT" as ProfessionType,
    firmName: null,
    membershipNumber: null,
    headline: "Tax filing for Nepalgunj professionals.",
    bio: "I help salaried professionals and small proprietors file their returns. The last submission was sent back because the certificate file was incomplete.",
    experienceYears: 4,
    city: "Nepalgunj",
    state: "Lumbini Province",
    consultationFee: 1000,
    hourlyRate: null,
    availability: "FLEXIBLE" as const,
    languages: ["Nepali", "English"],
    specializations: ["Income tax"],
    qualifications: [
      { title: "Chartered Accountant", institution: "Institute of Chartered Accountants of Nepal", year: 2022, credentialId: null },
    ],
    services: [
      { name: "Salary return", description: "Filing of one salary income-tax return from Form 16 and investment proofs.", price: 1500, durationMinutes: 45 },
    ],
    status: "REJECTED" as const,
    rejectionReason: "The uploaded certificate was cut off. Please upload a full, readable copy.",
  },
];

async function main() {
  const databaseUrl = process.env.DATABASE_URL ?? "";
  let host = "";
  try {
    host = new URL(databaseUrl).hostname;
  } catch {
    throw new Error("DATABASE_URL is missing or invalid. Seed was not run.");
  }
  if (host !== "localhost" && host !== "127.0.0.1") {
    throw new Error(`Refusing to seed ${host}. Sample data is only for a local database.`);
  }

  await prisma.review.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.document.deleteMany();
  await prisma.qualification.deleteMany();
  await prisma.service.deleteMany();
  await prisma.professional.deleteMany();
  await prisma.adminProfile.deleteMany();
  await prisma.user.deleteMany();

  const professionalPassword = await bcrypt.hash("Professional@12345", 12);
  const clientPassword = await bcrypt.hash("Client@12345", 12);
  const adminPassword = await bcrypt.hash("Admin@12345", 12);

  const admin = await prisma.user.create({
    data: {
      name: "KharchaWise Admin",
      email: "admin@kharchawise.com",
      phone: "9800000000",
      passwordHash: adminPassword,
      role: "ADMIN",
      adminProfile: { create: { title: "Platform administrator" } },
    },
  });

  const created = [];
  for (const item of professionals) {
    const user = await prisma.user.create({
      data: {
        name: item.name,
        email: item.email,
        phone: item.phone,
        passwordHash: professionalPassword,
        role: "PROFESSIONAL",
      },
    });
    const slug = item.name.toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "") + "-" + item.city.toLowerCase();
    const status = "status" in item ? item.status : "APPROVED";
    const professional = await prisma.professional.create({
      data: {
        userId: user.id,
        slug,
        professionType: item.professionType,
        firmName: item.firmName,
        membershipNumber: item.membershipNumber,
        headline: item.headline,
        bio: item.bio,
        experienceYears: item.experienceYears,
        city: item.city,
        state: item.state,
        consultationFee: item.consultationFee,
        hourlyRate: item.hourlyRate,
        availability: item.availability,
        languages: item.languages,
        specializations: item.specializations,
        status,
        rejectionReason: "rejectionReason" in item ? item.rejectionReason : null,
        submittedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 12),
        verifiedAt: status === "APPROVED" ? new Date(Date.now() - 1000 * 60 * 60 * 24 * 10) : null,
        qualifications: { create: item.qualifications },
        services: { create: item.services },
      },
      include: { services: true },
    });

    const storageKey = `${professional.id}/sample-certificate.txt`;
    const absolute = path.join(process.cwd(), "storage", "uploads", storageKey);
    await mkdir(path.dirname(absolute), { recursive: true });
    await writeFile(
      absolute,
      `${item.name}\n${item.professionType}\nSample verification document for the KharchaWise Experts demo.\nCity: ${item.city}\n`,
      "utf8",
    );
    await prisma.document.create({
      data: {
        professionalId: professional.id,
        type: "CERTIFICATE",
        fileName: `${slug}-certificate.txt`,
        storageKey,
        mimeType: "text/plain",
        sizeBytes: 180,
        status: status === "APPROVED" ? "APPROVED" : status === "REJECTED" ? "REJECTED" : "PENDING",
        reviewNote: status === "REJECTED" ? "The file is incomplete." : null,
        reviewedById: status === "PENDING" ? null : admin.id,
        reviewedAt: status === "PENDING" ? null : new Date(),
      },
    });
    created.push(professional);
  }

  const ananya = await prisma.user.create({
    data: {
      name: "Ananya Desai",
      email: "ananya.desai@example.com",
      phone: "9811112233",
      passwordHash: clientPassword,
      role: "CLIENT",
    },
  });
  const vikram = await prisma.user.create({
    data: {
      name: "Vikram Nair",
      email: "vikram.nair@example.com",
      phone: "9847001122",
      passwordHash: clientPassword,
      role: "CLIENT",
    },
  });
  const rahul = await prisma.user.create({
    data: {
      name: "Rahul Menon",
      email: "rahul.menon@example.com",
      phone: "9895012345",
      passwordHash: clientPassword,
      role: "CLIENT",
    },
  });

  const byEmail = Object.fromEntries(created.map((item, index) => [professionals[index].email, item]));
  const priya = byEmail["priya.sharma@example.com"];
  const arjun = byEmail["arjun.kapoor@example.com"];
  const daniel = byEmail["daniel.fernandes@example.com"];
  const neha = byEmail["neha.gupta@example.com"];
  const sneha = byEmail["sneha.iyer@example.com"];

  const completedPriya = await prisma.booking.create({
    data: {
      reference: "KW-184221",
      clientId: ananya.id,
      professionalId: priya.id,
      serviceId: priya.services[0].id,
      scheduledAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 20),
      message: "Please review last quarter's VAT return for a garment trading firm. Two credit notes may be missing.",
      status: "COMPLETED",
    },
  });
  await prisma.review.create({
    data: {
      bookingId: completedPriya.id,
      clientId: ananya.id,
      professionalId: priya.id,
      rating: 5,
      comment: "Priya explained the VAT mismatches in plain language and sent the correction list the same week.",
    },
  });

  await prisma.booking.create({
    data: {
      reference: "KW-220184",
      clientId: ananya.id,
      professionalId: arjun.id,
      serviceId: arjun.services[0].id,
      scheduledAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 4),
      message: "We need a first virtual CFO session before the next board update. The books are in Zoho.",
      status: "ACCEPTED",
    },
  });

  await prisma.booking.create({
    data: {
      reference: "KW-330291",
      clientId: ananya.id,
      professionalId: neha.id,
      serviceId: neha.services[0].id,
      scheduledAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 6),
      message: "Looking for monthly bookkeeping for a four-person studio. Bank statements are ready for April.",
      status: "REQUESTED",
    },
  });

  await prisma.booking.create({
    data: {
      reference: "KW-441002",
      clientId: vikram.id,
      professionalId: daniel.id,
      serviceId: daniel.services[0].id,
      scheduledAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 9),
      message: "We wanted a statutory audit scope for a Butwal unit, but the year-end is still being closed.",
      status: "DECLINED",
      statusNote: "I can take this after the year-end close. Please request a date in the first week of next month.",
    },
  });

  const completedSneha = await prisma.booking.create({
    data: {
      reference: "KW-552110",
      clientId: vikram.id,
      professionalId: sneha.id,
      serviceId: sneha.services[0].id,
      scheduledAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 15),
      message: "Please check whether our private company's annual ROC forms are pending.",
      status: "COMPLETED",
    },
  });
  await prisma.review.create({
    data: {
      bookingId: completedSneha.id,
      clientId: vikram.id,
      professionalId: sneha.id,
      rating: 4,
      comment: "Sneha listed the overdue forms clearly. The follow-up email was easy to share with our directors.",
    },
  });

  const completedDaniel = await prisma.booking.create({
    data: {
      reference: "KW-663401",
      clientId: rahul.id,
      professionalId: daniel.id,
      serviceId: daniel.services[0].id,
      scheduledAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30),
      message: "Need an internal audit scope for inventory at one plant before the statutory audit starts.",
      status: "COMPLETED",
    },
  });
  await prisma.review.create({
    data: {
      bookingId: completedDaniel.id,
      clientId: rahul.id,
      professionalId: daniel.id,
      rating: 5,
      comment: "The scoping note told our plant team exactly which registers to pull. No surprise requests later.",
    },
  });

  for (const professional of [priya, sneha, daniel]) {
    const aggregate = await prisma.review.aggregate({
      where: { professionalId: professional.id },
      _avg: { rating: true },
      _count: { rating: true },
    });
    await prisma.professional.update({
      where: { id: professional.id },
      data: {
        ratingAverage: aggregate._avg.rating ?? 0,
        reviewCount: aggregate._count.rating,
      },
    });
  }

  console.log("Seeded KharchaWise Experts sample data.");
  console.log("Admin: admin@kharchawise.com / Admin@12345");
  console.log("Client: ananya.desai@example.com / Client@12345");
  console.log("Professional: priya.sharma@example.com / Professional@12345");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
