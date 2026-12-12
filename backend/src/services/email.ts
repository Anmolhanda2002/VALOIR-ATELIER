import nodemailer, { Transporter } from 'nodemailer';
import { config } from '../config';

let transporter: Transporter | null = null;

export const isEmailConfigured = () => Boolean(config.mail.host);

function getTransporter(): Transporter {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: config.mail.host,
      port: config.mail.port,
      secure: config.mail.secure,
      auth: config.mail.user ? { user: config.mail.user, pass: config.mail.pass } : undefined,
    });
  }
  return transporter;
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

function layout(title: string, bodyHtml: string) {
  return `<!doctype html><html><body style="margin:0;background:#F9F6F0;font-family:Georgia,serif;color:#0A0A0B">
  <div style="max-width:520px;margin:0 auto;padding:40px 28px">
    <div style="letter-spacing:6px;font-size:13px;color:#8C7325">VALOIR ATELIER</div>
    <h1 style="font-weight:normal;font-size:24px;margin:18px 0">${escapeHtml(title)}</h1>
    ${bodyHtml}
    <p style="font-size:12px;color:#6B6B6B;margin-top:40px">If you did not expect this email, you can ignore it.</p>
  </div></body></html>`;
}

/**
 * Sends an email. Without SMTP settings, development/test builds print the
 * message to the server console instead; production refuses (checked at start-up).
 */
export async function sendEmail(to: string, subject: string, text: string, html?: string) {
  if (!isEmailConfigured()) {
    if (config.isProduction) throw new Error('Email is not configured');
    if (!config.isTest) {
      console.log(`\n[email:dev] SMTP not configured, printing instead\n  To: ${to}\n  Subject: ${subject}\n  ${text.replace(/\n/g, '\n  ')}\n`);
    }
    return;
  }
  await getTransporter().sendMail({ from: config.mail.from, to, subject, text, html });
}

export async function sendPasswordResetCode(to: string, name: string, code: string) {
  const text = `Hello ${name},\n\nYour VALOIR ATELIER password reset code is: ${code}\n\nIt expires in 15 minutes.`;
  const html = layout(
    'Reset your password',
    `<p>Hello ${escapeHtml(name)},</p><p>Use this code to reset your password. It expires in 15 minutes.</p>
     <p style="font-size:32px;letter-spacing:10px;font-family:monospace;margin:24px 0">${code}</p>`
  );
  await sendEmail(to, 'Your password reset code', text, html);
}

export async function sendOrderConfirmation(
  to: string,
  name: string,
  order: { orderNumber: string; designTitle?: string | null; price: number; currency?: string | null }
) {
  const price = `${order.currency || 'USD'} ${order.price.toLocaleString('en-US')}`;
  const text =
    `Hello ${name},\n\nWe received your commission request ${order.orderNumber} for "${order.designTitle}".\n` +
    `Quoted price: ${price}.\n\nOur atelier will review your design and contact you to confirm the final price and payment before production begins.`;
  const html = layout(
    `Commission ${order.orderNumber} received`,
    `<p>Hello ${escapeHtml(name)},</p>
     <p>We received your commission request for <strong>${escapeHtml(order.designTitle || 'your design')}</strong>.</p>
     <p>Quoted price: <strong>${escapeHtml(price)}</strong></p>
     <p>Our atelier will review your design and contact you to confirm the final price and payment before production begins.</p>`
  );
  await sendEmail(to, `Commission ${order.orderNumber} received`, text, html);
}
