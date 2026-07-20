import { Router } from "express";
import { db, menuItemsTable, categoriesTable } from "@workspace/db";
import { eq, and, sql } from "drizzle-orm";
import { insertMenuItemSchema } from "@workspace/db";

const router = Router();

router.get("/summary", async (req, res) => {
  try {
    const [totals] = await db
      .select({
        totalItems: sql<number>`count(*)::int`,
        featuredItems: sql<number>`count(*) filter (where ${menuItemsTable.featured} = true)::int`,
      })
      .from(menuItemsTable);

    const [catCount] = await db
      .select({ totalCategories: sql<number>`count(*)::int` })
      .from(categoriesTable);

    const categoryCounts = await db
      .select({
        categoryId: menuItemsTable.categoryId,
        categoryNameAr: categoriesTable.nameAr,
        categoryNameEn: categoriesTable.nameEn,
        count: sql<number>`count(*)::int`,
      })
      .from(menuItemsTable)
      .leftJoin(categoriesTable, eq(menuItemsTable.categoryId, categoriesTable.id))
      .groupBy(menuItemsTable.categoryId, categoriesTable.nameAr, categoriesTable.nameEn);

    res.json({
      totalItems: totals?.totalItems ?? 0,
      featuredItems: totals?.featuredItems ?? 0,
      totalCategories: catCount?.totalCategories ?? 0,
      categoryCounts,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to fetch summary" });
  }
});

router.get("/", async (req, res) => {
  try {
    const categoryId = req.query.categoryId
      ? parseInt(req.query.categoryId as string)
      : undefined;
    const available =
      req.query.available !== undefined
        ? req.query.available === "true"
        : undefined;

    const conditions = [];
    if (categoryId !== undefined) conditions.push(eq(menuItemsTable.categoryId, categoryId));
    if (available !== undefined) conditions.push(eq(menuItemsTable.available, available));

    const items = await db
      .select({
        id: menuItemsTable.id,
        nameAr: menuItemsTable.nameAr,
        nameEn: menuItemsTable.nameEn,
        descriptionAr: menuItemsTable.descriptionAr,
        descriptionEn: menuItemsTable.descriptionEn,
        price: menuItemsTable.price,
        imageUrl: menuItemsTable.imageUrl,
        categoryId: menuItemsTable.categoryId,
        categoryNameAr: categoriesTable.nameAr,
        categoryNameEn: categoriesTable.nameEn,
        available: menuItemsTable.available,
        featured: menuItemsTable.featured,
        sortOrder: menuItemsTable.sortOrder,
        createdAt: menuItemsTable.createdAt,
      })
      .from(menuItemsTable)
      .leftJoin(categoriesTable, eq(menuItemsTable.categoryId, categoriesTable.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(menuItemsTable.sortOrder, menuItemsTable.id);

    res.json(items);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to fetch menu items" });
  }
});

router.post("/", async (req, res) => {
  try {
    const parsed = insertMenuItemSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid input" });
    }
    const [item] = await db
      .insert(menuItemsTable)
      .values(parsed.data)
      .returning();

    const [fullItem] = await db
      .select({
        id: menuItemsTable.id,
        nameAr: menuItemsTable.nameAr,
        nameEn: menuItemsTable.nameEn,
        descriptionAr: menuItemsTable.descriptionAr,
        descriptionEn: menuItemsTable.descriptionEn,
        price: menuItemsTable.price,
        imageUrl: menuItemsTable.imageUrl,
        categoryId: menuItemsTable.categoryId,
        categoryNameAr: categoriesTable.nameAr,
        categoryNameEn: categoriesTable.nameEn,
        available: menuItemsTable.available,
        featured: menuItemsTable.featured,
        sortOrder: menuItemsTable.sortOrder,
        createdAt: menuItemsTable.createdAt,
      })
      .from(menuItemsTable)
      .leftJoin(categoriesTable, eq(menuItemsTable.categoryId, categoriesTable.id))
      .where(eq(menuItemsTable.id, item.id));

    res.status(201).json(fullItem);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to create menu item" });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid ID" });

    await db
      .update(menuItemsTable)
      .set(req.body)
      .where(eq(menuItemsTable.id, id));

    const [fullItem] = await db
      .select({
        id: menuItemsTable.id,
        nameAr: menuItemsTable.nameAr,
        nameEn: menuItemsTable.nameEn,
        descriptionAr: menuItemsTable.descriptionAr,
        descriptionEn: menuItemsTable.descriptionEn,
        price: menuItemsTable.price,
        imageUrl: menuItemsTable.imageUrl,
        categoryId: menuItemsTable.categoryId,
        categoryNameAr: categoriesTable.nameAr,
        categoryNameEn: categoriesTable.nameEn,
        available: menuItemsTable.available,
        featured: menuItemsTable.featured,
        sortOrder: menuItemsTable.sortOrder,
        createdAt: menuItemsTable.createdAt,
      })
      .from(menuItemsTable)
      .leftJoin(categoriesTable, eq(menuItemsTable.categoryId, categoriesTable.id))
      .where(eq(menuItemsTable.id, id));

    if (!fullItem) return res.status(404).json({ error: "Not found" });
    res.json(fullItem);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to update menu item" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid ID" });
    await db.delete(menuItemsTable).where(eq(menuItemsTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to delete menu item" });
  }
});

export default router;
