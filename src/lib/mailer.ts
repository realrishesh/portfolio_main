import nodemailer from "nodemailer";
import { getEnv } from "./env";

export async function sendContactNotificationEmail(params: {
  name: string;
  email: string;
  subject: string;
  body: string;
}): Promise<{ sent: boolean; skipped?: boolean }> {
  const env = getEnv();
  if (!env.SMTP_HOST || !env.CONTACT_NOTIFY_EMAIL || !env.SMTP_FROM) {
    return { sent: false, skipped: true };
  }

  const transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE,
    auth:
      env.SMTP_USER && env.SMTP_PASS
        ? { user: env.SMTP_USER, pass: env.SMTP_PASS }
        : undefined,
  });

  await transporter.sendMail({
    from: env.SMTP_FROM,
    to: env.CONTACT_NOTIFY_EMAIL,
    replyTo: params.email,
    subject: `[Portfolio Contact] ${params.subject}`,
    text: `From: ${params.name} <${params.email}>\n\n${params.body}`,
  });

  return { sent: true };
}
