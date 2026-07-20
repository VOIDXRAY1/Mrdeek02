import { Router } from "express";
import { db, ordersTable } from "@workspace/db";
import { eq, desc, gte } from "drizzle-orm";
import { sql } from "drizzle-orm";

const router = Router();

// GET /api/orders - list orders (admin, optionally filtered by date)
router.get("/", async (req, res) => {
  try {
    const todayOnly = req.query.todayOnly === "true";
    let query = db.select().from(ordersTable).orderBy(desc(ordersTable.createdAt));
    if (todayOnly) {
      // Filter to today (midnight local)
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      const orders = await db.select().from(ordersTable)
        .where(gte(ordersTable.createdAt, todayStart))
        .orderBy(desc(ordersTable.createdAt));
      return res.json(orders);
    }
    const orders = await query;
    res.json(orders);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to fetch orders" });
  }
});

// POST /api/orders - create order (public — called from checkout)
router.post("/", async (req, res) => {
  try {
    const { customerName, customerPhone, orderType, deliveryAddress, notes, items, totalPrice } = req.body;
    if (!customerName || !customerPhone || !items || !totalPrice) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    const [order] = await db.insert(ordersTable).values({
      customerName,
      customerPhone,
      orderType: orderType ?? "delivery",
      deliveryAddress: deliveryAddress ?? null,
      notes: notes ?? null,
      items,
      totalPrice,
      status: "new",
    }).returning();
    res.status(201).json(order);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to create order" });
  }
});

// PATCH /api/orders/:id — update status (admin)
router.patch("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }
    const [order] = await db.update(ordersTable)
      .set({ status: req.body.status })
      .where(eq(ordersTable.id, id))
      .returning();
    if (!order) { res.status(404).json({ error: "Not found" }); return; }
    res.json(order);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to update order" });
  }
});

// GET /api/orders/stats — today's stats (admin)
router.get("/stats", async (req, res) => {
  try {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const [stats] = await db.select({
      totalOrders: sql<number>`count(*)::int`,
      totalRevenue: sql<number>`coalesce(sum(total_price), 0)::int`,
    }).from(ordersTable).where(gte(ordersTable.createdAt, todayStart));
    res.json(stats ?? { totalOrders: 0, totalRevenue: 0 });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});

export default router;
