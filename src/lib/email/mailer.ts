import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { prisma } from "@/lib/prisma";

export type EmailMessage = {
  to: string;
  subject: string;
  text: string;
  type: string;
  userId?: string;
};

const fromAddress = () => process.env.EMAIL_FROM_ADDRESS || process.env.SMTP_USER || "app.kharcha@gmail.com";
const fromName = () => process.env.EMAIL_FROM_NAME || "Kharchawise";
const opsInbox = () => process.env.EMAIL_ROUTE_ADDRESS || process.env.NOTIFY_EMAIL || "support@kharchawise.com";
const smtpPassword = () => process.env.EMAIL_API_KEY || process.env.SMTP_PASS || "";

let transport: Transporter | null = null;

function getTransport() {
  if (transport) return transport;
  const port = Number(process.env.SMTP_PORT || 587);
  transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port,
    secure: port === 465,
    auth: {
      user: fromAddress(),
      pass: smtpPassword(),
    },
    connectionTimeout: 8000,
    socketTimeout: 8000,
  });
  return transport;
}

export function opsAddress() {
  return opsInbox();
}

export async function deliver(message: EmailMessage) {
  let sent = false;
  let error: string | null = null;
  const configured = Boolean(smtpPassword());

  if (!configured) {
    error = "Email is not configured. The notification was saved for the admin log.";
  } else {
    try {
      await getTransport().sendMail({
        from: process.env.SMTP_FROM || `"${fromName()}" <${fromAddress()}>`,
        replyTo: opsInbox(),
        to: message.to,
        subject: message.subject,
        text: message.text,
      });
      sent = true;
    } catch (reason) {
      error = reason instanceof Error ? reason.message : "Email could not be sent.";
      console.error("Email delivery failed", error);
    }
  }

  await prisma.notification.create({
    data: {
      userId: message.userId,
      type: message.type,
      subject: message.subject,
      body: message.text,
      toEmail: message.to,
      sent,
      error,
    },
  });
}

export async function deliverAll(messages: EmailMessage[]) {
  for (const message of messages) {
    await deliver(message);
  }
}
