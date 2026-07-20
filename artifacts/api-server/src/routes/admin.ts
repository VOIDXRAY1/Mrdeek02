import { Router } from "express";

const ADMIN_EMAILS = ["77mhll@gmail.com", "mrdeek2025@hotmail.com"];

const router = Router();

router.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.json({ success: true });
  });
});

router.get("/me", (req, res) => {
  const email = (req.session as any).adminEmail as string | undefined;
  if (email && ADMIN_EMAILS.includes(email)) {
    res.json({ authenticated: true, email });
  } else {
    res.status(401).json({ authenticated: false });
  }
});

export default router;
