import nodemailer from "nodemailer";
import { logger } from "./lib/logger";

export async function sendMagicLink(to: string, link: string): Promise<void> {
  const user = process.env["SMTP_USER"];
  const pass = process.env["SMTP_PASS"];

  /* Always log the link — admin can copy it from server logs as backup */
  logger.info({ to, link }, "=== MAGIC LINK ===");

  if (!user || !pass) {
    logger.info("No SMTP configured — use the link above from server logs");
    return;
  }

  const transporter = nodemailer.createTransport({
    host: process.env["SMTP_HOST"] ?? "smtp.gmail.com",
    port: Number(process.env["SMTP_PORT"] ?? 587),
    secure: false,
    auth: { user, pass },
  });

  try {
    await transporter.sendMail({
      from: `"MR. DEEK Admin" <${user}>`,
      to,
      subject: "رابط تسجيل الدخول — MR. DEEK",
      html: `
        <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:32px;background:#fff;border-radius:12px;border:2px solid #d2202d">
          <h2 style="color:#d2202d;font-family:'Bebas Neue',Arial;letter-spacing:2px;margin:0 0 8px">MR. DEEK</h2>
          <h3 style="margin:0 0 24px;color:#111">رابط تسجيل الدخول</h3>
          <p style="color:#444;margin-bottom:24px">انقر على الزر أدناه لتسجيل الدخول إلى لوحة الإدارة. الرابط صالح لمدة <strong>15 دقيقة</strong> فقط.</p>
          <a href="${link}" style="display:inline-block;background:#d2202d;color:#fff;text-decoration:none;padding:14px 32px;border-radius:8px;font-weight:bold;font-size:16px;letter-spacing:1px">
            تسجيل الدخول
          </a>
          <p style="color:#999;font-size:12px;margin-top:24px">إذا لم تطلب هذا الرابط، تجاهل هذا الإيميل.</p>
        </div>
      `,
    });
    logger.info({ to }, "Magic link email sent successfully");
  } catch (err) {
    logger.warn({ err }, "SMTP send failed — link still valid, check server logs above");
    /* Don't rethrow: the link was already logged, admin can use it */
  }
}
