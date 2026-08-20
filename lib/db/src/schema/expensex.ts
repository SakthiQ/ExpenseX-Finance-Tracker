import {
  date,
  integer,
  numeric,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const categoriesTable = pgTable("expensex_categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  parentId: integer("parent_id"),
  icon: text("icon"),
  color: text("color").notNull().default("#6b8f71"),
  active: text("active").notNull().default("true"),
});

export const accountsTable = pgTable("expensex_accounts", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  balance: numeric("balance", { precision: 19, scale: 4 }).notNull().default("0"),
});

export const transactionsTable = pgTable("expensex_transactions", {
  id: serial("id").primaryKey(),
  transactionDate: date("transaction_date", { mode: "string" }).notNull(),
  amount: numeric("amount", { precision: 19, scale: 4 }).notNull(),
  type: text("type").notNull(),
  merchant: text("merchant").notNull(),
  description: text("description"),
  categoryId: integer("category_id").notNull(),
  accountId: integer("account_id").notNull(),
  paymentMethod: text("payment_method").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertCategorySchema = createInsertSchema(categoriesTable).omit({ id: true });
export const insertAccountSchema = createInsertSchema(accountsTable).omit({ id: true });
export const insertTransactionSchema = createInsertSchema(transactionsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type Category = typeof categoriesTable.$inferSelect;
export type Account = typeof accountsTable.$inferSelect;
export type Transaction = typeof transactionsTable.$inferSelect;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;