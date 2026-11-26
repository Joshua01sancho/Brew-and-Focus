import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

const transporter = env.smtpConfigured
  ? nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASSWORD },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  })
  : null;

export async function sendPasswordResetEmail(email, token) {
  if (!transporter) return false;
  const resetUrl = new URL(env.PASSWORD_RESET_URL);
  resetUrl.searchParams.set('token', token);

  await transporter.sendMail({
    from: env.SMTP_FROM,
    to: email,
    subject: 'Reset your Brew & Focus password',
    text: `Use this one-time link to reset your password. It expires in 30 minutes.\n\n${resetUrl.toString()}`,
  });
  return true;
}
