import { Router } from "express";
import crypto from "crypto";
import { db } from "@workspace/db";
import { adminMagicLinksTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { sendMagicLink } from "../email";

const ADMIN_EMAILS = ["77mhll@gmail.com", "mrdeek2025@hotmail.com"];

const router = Router();

/* POST /api/auth/send-link  { email }
   Generates a magic link and emails it to the admin */
router.post("/send-link", async (req, res) => {
  try {
    const { email } = req.body as { email?: string };
    if (!email || !ADMIN_EMAILS.includes(email.trim().toLowerCase())) {
      res.status(403).json({ error: "هذا الإيميل غير مصرح له بالدخول" });
      return;
    }
    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 min
    await db.insert(adminMagicLinksTable).values({
      email: email.trim().toLowerCase(),
      token,
      expiresAt,
    });
    const domain = process.env["REPLIT_DEV_DOMAIN"];
    const base = domain ? `https://${domain}` : "http://localhost:8080";
    const link = `${base}/api/auth/verify?token=${token}`;
    await sendMagicLink(email.trim().toLowerCase(), link);
    req.log.info({ email, link }, "Magic link generated");
    res.json({ success: true });
  } catch (err) {
    req.log.error(err, "Failed to send magic link");
    res.status(500).json({ error: "فشل إرسال الرابط" });
  }
});

/* GET /api/auth/verify?token=xxx
   Verifies the token, sets session, redirects to admin page */
router.get("/verify", async (req, res) => {
  const { token } = req.query;
  if (!token || typeof token !== "string") {
    res.status(400).send("رابط غير صالح");
    return;
  }
  try {
    const rows = await db
      .select()
      .from(adminMagicLinksTable)
      .where(eq(adminMagicLinksTable.token, token));
    const link = rows[0];
    if (!link || link.used || link.expiresAt < new Date()) {
      res.status(400).send("الرابط منتهي الصلاحية أو استُخدم مسبقاً");
      return;
    }
    // Mark as used
    await db
      .update(adminMagicLinksTable)
      .set({ used: true })
      .where(eq(adminMagicLinksTable.id, link.id));
    // Set session
    (req.session as any).adminEmail = link.email;
    const domain = process.env["REPLIT_DEV_DOMAIN"];
    const base = domain ? `https://${domain}` : "http://localhost:3000";
    res.redirect(`${base}/mrdeek/admin`);
  } catch (err) {
    req.log.error(err, "Token verification failed");
    res.status(500).send("خطأ في التحقق");
  }
});

export default router;
