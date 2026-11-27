import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { getServerEnv } from "./env";
import { logger } from "./logger";

let transporter: Transporter | undefined;

function getTransporter(): Transporter | null {
  const env = getServerEnv();
  if (!env.SMTP_HOST) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE === "true",
      auth:
        env.SMTP_USER && env.SMTP_PASSWORD
          ? { user: env.SMTP_USER, pass: env.SMTP_PASSWORD }
          : undefined,
    });
  }
  return transporter;
}

export type AppointmentMail = {
  referenceCode: string;
  fullName: string;
  phone: string;
  email?: string | null;
  projectName: string;
  interest: string;
  preferredDate: string;
  preferredTime: string;
};

export async function sendAppointmentEmails(appointment: AppointmentMail): Promise<void> {
  const env = getServerEnv();
  const transport = getTransporter();
  if (!transport) {
    logger.info("SMTP not configured; skipping appointment notifications.");
    return;
  }

  const lines = [
    `Reference: ${appointment.referenceCode}`,
    `Name: ${appointment.fullName}`,
    `Phone: ${appointment.phone}`,
    `Email: ${appointment.email || "Not provided"}`,
    `Project: ${appointment.projectName}`,
    `Interest: ${appointment.interest}`,
    `Preferred date: ${appointment.preferredDate}`,
    `Preferred time: ${appointment.preferredTime}`,
  ];
  const text = `New appointment request\n\n${lines.join("\n")}`;

  try {
    await transport.sendMail({
      from: env.SMTP_FROM,
      to: env.ADMIN_NOTIFICATION_EMAIL ?? env.SMTP_USER ?? env.SMTP_FROM,
      subject: `New appointment request ${appointment.referenceCode}`,
      text,
    });
    if (appointment.email) {
      await transport.sendMail({
        from: env.SMTP_FROM,
        to: appointment.email,
        subject: "We received your appointment request",
        text: `Thank you, ${appointment.fullName}.\n\nWe received your request for ${appointment.projectName} on ${appointment.preferredDate} at ${appointment.preferredTime}. Our team will contact you to confirm.`,
      });
    }
  } catch (error) {
    logger.error({ err: error }, "Appointment email delivery failed; request was still saved.");
  }
}
