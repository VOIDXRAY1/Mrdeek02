import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const categoriesTable = pgTable("categories", {
  id: serial("id").primaryKey(),
  nameAr: text("name_ar").notNull(),
  nameEn: text("name_en").notNull(),
  icon: text("icon"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const menuItemsTable = pgTable("menu_items", {
  id: serial("id").primaryKey(),
  nameAr: text("name_ar").notNull(),
  nameEn: text("name_en").notNull(),
  descriptionAr: text("description_ar"),
  descriptionEn: text("description_en"),
  price: integer("price").notNull(),
  imageUrl: text("image_url"),
  categoryId: integer("category_id").notNull().references(() => categoriesTable.id),
  available: boolean("available").notNull().default(true),
  featured: boolean("featured").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const offersTable = pgTable("offers", {
  id: serial("id").primaryKey(),
  titleAr: text("title_ar").notNull(),
  titleEn: text("title_en").notNull(),
  descriptionAr: text("description_ar"),
  descriptionEn: text("description_en"),
  price: integer("price"),
  badgeText: text("badge_text"),
  imageUrl: text("image_url"),
  active: boolean("active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const ordersTable = pgTable("orders", {
  id: serial("id").primaryKey(),
  customerName: text("customer_name").notNull(),
  customerPhone: text("customer_phone").notNull(),
  orderType: text("order_type").notNull().default("delivery"), // delivery | pickup
  deliveryAddress: text("delivery_address"),
  notes: text("notes"),
  items: jsonb("items").notNull(), // [{nameAr, nameEn, quantity, price}]
  totalPrice: integer("total_price").notNull(),
  status: text("status").notNull().default("new"), // new | confirmed | ready | delivered | cancelled
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const settingsTable = pgTable("settings", {
  id: serial("id").primaryKey(),
  whatsappNumber: text("whatsapp_number").notNull().default("76610104"),
  instagramHandle: text("instagram_handle").notNull().default("mrdeek.lb"),
  restaurantNameAr: text("restaurant_name_ar").notNull().default("MR. DEEK"),
  restaurantNameEn: text("restaurant_name_en").notNull().default("MR. DEEK"),
  branchAddress: text("branch_address").notNull().default("Zefta, Nabatieh"),
  adminPin: text("admin_pin").notNull().default("1234"),
  heroImageUrl: text("hero_image_url"),
  // Hero text
  heroTitleLine1Ar: text("hero_title_line1_ar").notNull().default("مقرمش."),
  heroTitleLine1En: text("hero_title_line1_en").notNull().default("CRISPY."),
  heroTitleLine2Ar: text("hero_title_line2_ar").notNull().default("حار."),
  heroTitleLine2En: text("hero_title_line2_en").notNull().default("SPICY."),
  heroTitleLine3Ar: text("hero_title_line3_ar").notNull().default("لا يُقاوَم."),
  heroTitleLine3En: text("hero_title_line3_en").notNull().default("IRRESISTIBLE."),
  heroSubtitleAr: text("hero_subtitle_ar").notNull().default("أفضل دجاج مقلي في زفتا والجنوب. جرب الطعم الأصلي الذي لا يُنسى."),
  heroSubtitleEn: text("hero_subtitle_en").notNull().default("The best fried chicken in Zefta and the South. Taste the unforgettable original flavor."),
  heroCTATextAr: text("hero_cta_text_ar").notNull().default("اكتشف القائمة"),
  heroCTATextEn: text("hero_cta_text_en").notNull().default("Explore Menu"),
  // Marquee + offers section
  marqueeTextAr: text("marquee_text_ar").notNull().default("مقرمش × حار × لذيذ × MR. DEEK × زفتا ×"),
  marqueeTextEn: text("marquee_text_en").notNull().default("CRISPY × SPICY × TASTY × MR. DEEK × ZEFTA ×"),
  offersSectionTitleAr: text("offers_section_title_ar").notNull().default("عروض ناااار"),
  offersSectionTitleEn: text("offers_section_title_en").notNull().default("HOT OFFERS"),
  // Footer
  footerTaglineAr: text("footer_tagline_ar").notNull().default("مقرمش. حار. لا يُقاوَم."),
  footerTaglineEn: text("footer_tagline_en").notNull().default("CRISPY. SPICY. IRRESISTIBLE."),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const adminMagicLinksTable = pgTable("admin_magic_links", {
  id: serial("id").primaryKey(),
  email: text("email").notNull(),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  used: boolean("used").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertCategorySchema = createInsertSchema(categoriesTable).omit({ id: true, createdAt: true });
export const insertMenuItemSchema = createInsertSchema(menuItemsTable).omit({ id: true, createdAt: true });
export const insertOfferSchema = createInsertSchema(offersTable).omit({ id: true, createdAt: true });
export const insertOrderSchema = createInsertSchema(ordersTable).omit({ id: true, createdAt: true });
export const insertSettingsSchema = createInsertSchema(settingsTable).omit({ id: true, updatedAt: true });

export type Category = typeof categoriesTable.$inferSelect;
export type InsertCategory = z.infer<typeof insertCategorySchema>;
export type MenuItem = typeof menuItemsTable.$inferSelect;
export type InsertMenuItem = z.infer<typeof insertMenuItemSchema>;
export type Offer = typeof offersTable.$inferSelect;
export type InsertOffer = z.infer<typeof insertOfferSchema>;
export type Order = typeof ordersTable.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Settings = typeof settingsTable.$inferSelect;
export type InsertSettings = z.infer<typeof insertSettingsSchema>;
