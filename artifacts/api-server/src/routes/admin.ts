import { Router } from "express";
import { db, settingsTable } from "@workspace/db";

const router = Router();

async function getAdminPin(): Promise<string> {
  const settings = await db.select().from(settingsTable).limit(1);
  return settings[0]?.adminPin ?? "1234";
}

router.post("/login", async (req, res) => {
  try {
    const { pin } = req.body;
    if (!pin) return res.status(400).json({ error: "PIN required" });
    const adminPin = await getAdminPin();
    if (pin !== adminPin) {
      return res.status(401).json({ error: "Invalid PIN" });
    }
    (req.session as any).adminAuthenticated = true;
    res.json({ authenticated: true });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Login failed" });
  }
});

router.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.json({ success: true });
  });
});

router.get("/me", (req, res) => {
  if ((req.session as any).adminAuthenticated) {
    res.json({ authenticated: true });
  } else {
    res.status(401).json({ authenticated: false });
  }
});

export default router;
