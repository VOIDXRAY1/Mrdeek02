import { Router } from "express";
import { db, settingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

async function ensureSettings() {
  const existing = await db.select().from(settingsTable).limit(1);
  if (existing.length === 0) {
    const [s] = await db.insert(settingsTable).values({}).returning();
    return s;
  }
  return existing[0];
}

router.get("/", async (req, res) => {
  try {
    const settings = await ensureSettings();
    res.json(settings);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to fetch settings" });
  }
});

router.patch("/", async (req, res) => {
  try {
    const settings = await ensureSettings();
    const [updated] = await db
      .update(settingsTable)
      .set({ ...req.body, updatedAt: new Date() })
      .where(eq(settingsTable.id, settings.id))
      .returning();
    res.json(updated);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to update settings" });
  }
});

export default router;
