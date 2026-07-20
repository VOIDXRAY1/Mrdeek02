import { Router } from "express";
import { db, offersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const activeOnly = req.query.activeOnly === "true";
    const all = await db.select().from(offersTable).orderBy(offersTable.sortOrder);
    res.json(activeOnly ? all.filter((o) => o.active) : all);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to fetch offers" });
  }
});

router.post("/", async (req, res) => {
  try {
    const [offer] = await db.insert(offersTable).values(req.body).returning();
    res.status(201).json(offer);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to create offer" });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }
    const [offer] = await db.update(offersTable).set(req.body).where(eq(offersTable.id, id)).returning();
    if (!offer) { res.status(404).json({ error: "Not found" }); return; }
    res.json(offer);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to update offer" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }
    await db.delete(offersTable).where(eq(offersTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to delete offer" });
  }
});

export default router;
