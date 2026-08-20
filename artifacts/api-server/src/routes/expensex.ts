import { Router, type IRouter } from "express";
import { and, desc, eq, gte, ilike, lte, or } from "drizzle-orm";
import { db, accountsTable, categoriesTable, transactionsTable } from "@workspace/db";
import {
  CreateTransactionBody,
  CreateTransactionResponse,
  DeleteTransactionParams,
  GetDashboardQueryParams,
  GetDashboardResponse,
  ListAccountsResponse,
  ListCategoriesResponse,
  ListTransactionsQueryParams,
  ListTransactionsResponse,
  UpdateTransactionParams,
  UpdateTransactionBody,
  UpdateTransactionResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

const categories = [
  ["Food", "🍲", "#d9855d"], ["Transport", "↗", "#6f8fb4"],
  ["Bills & Utilities", "⌁", "#a886c7"], ["Shopping", "□", "#d0a35f"],
  ["Entertainment", "✦", "#7d9b82"], ["Housing", "⌂", "#bb806f"],
  ["Health", "+", "#6fa49c"], ["Financial", "₹", "#7186ad"],
  ["Education", "◇", "#bd9465"], ["Travel", "↗", "#668f9c"],
  ["Personal", "○", "#9b7eaa"], ["Other", "•", "#88908d"],
] as const;

function calendarDate(value: string | Date): string {
  return value instanceof Date ? value.toISOString().slice(0, 10) : value;
}

async function ensureSeed(): Promise<void> {
  const existing = await db.select({ id: categoriesTable.id }).from(categoriesTable).limit(1);
  if (existing.length) return;
  const insertedCategories = await db.insert(categoriesTable).values(
    categories.map(([name, icon, color]) => ({ name, icon, color })),
  ).returning();
  const [bank, card] = await db.insert(accountsTable).values([
    { name: "HDFC Bank", type: "BANK", balance: "0" },
    { name: "ICICI Credit Card", type: "CREDIT_CARD", balance: "0" },
  ]).returning();
  const byName = new Map(insertedCategories.map((category) => [category.name, category.id]));
  const sample = [
    ["2026-08-19", "320", "EXPENSE", "Swiggy", "Food", bank.id, "UPI"],
    ["2026-08-18", "780", "EXPENSE", "Amazon", "Shopping", card.id, "CREDIT_CARD"],
    ["2026-08-17", "250", "EXPENSE", "Uber", "Transport", bank.id, "UPI"],
    ["2026-08-15", "649", "EXPENSE", "Netflix", "Entertainment", card.id, "CREDIT_CARD"],
    ["2026-08-05", "12000", "EXPENSE", "Rent", "Housing", bank.id, "BANK_TRANSFER"],
    ["2026-08-01", "65000", "INCOME", "Salary", "Financial", bank.id, "BANK_TRANSFER"],
    ["2026-07-19", "440", "EXPENSE", "Zomato", "Food", bank.id, "UPI"],
    ["2026-07-12", "1200", "EXPENSE", "Myntra", "Shopping", card.id, "CREDIT_CARD"],
  ] as const;
  await db.insert(transactionsTable).values(sample.map(([date, amount, type, merchant, category, accountId, paymentMethod]) => ({
    transactionDate: date,
    amount,
    type,
    merchant,
    categoryId: byName.get(category)!,
    accountId,
    paymentMethod,
  })));
}

async function transactionDto(id: number) {
  const rows = await db.select({
    id: transactionsTable.id,
    date: transactionsTable.transactionDate,
    amount: transactionsTable.amount,
    type: transactionsTable.type,
    merchant: transactionsTable.merchant,
    description: transactionsTable.description,
    notes: transactionsTable.notes,
    paymentMethod: transactionsTable.paymentMethod,
    category: categoriesTable,
    account: accountsTable,
  }).from(transactionsTable)
    .innerJoin(categoriesTable, eq(transactionsTable.categoryId, categoriesTable.id))
    .innerJoin(accountsTable, eq(transactionsTable.accountId, accountsTable.id))
    .where(eq(transactionsTable.id, id));
  return rows[0] ? { ...rows[0], amount: Number(rows[0].amount), category: { ...rows[0].category, parentId: rows[0].category.parentId, color: rows[0].category.color }, account: { ...rows[0].account, balance: Number(rows[0].account.balance) } } : undefined;
}

router.get("/dashboard", async (req, res): Promise<void> => {
  await ensureSeed();
  const parsed = GetDashboardQueryParams.safeParse(req.query);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const asOf = String(parsed.data.asOf ?? new Date().toISOString().slice(0, 10));
  const start = `${asOf.slice(0, 8)}01`;
  const [year, month] = asOf.split("-").map(Number);
  const end = new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10);
  const rows = await db.select({
    id: transactionsTable.id, date: transactionsTable.transactionDate,
    amount: transactionsTable.amount, type: transactionsTable.type,
    merchant: transactionsTable.merchant, description: transactionsTable.description,
    notes: transactionsTable.notes, paymentMethod: transactionsTable.paymentMethod,
    category: categoriesTable, account: accountsTable,
  }).from(transactionsTable)
    .innerJoin(categoriesTable, eq(transactionsTable.categoryId, categoriesTable.id))
    .innerJoin(accountsTable, eq(transactionsTable.accountId, accountsTable.id))
    .where(and(gte(transactionsTable.transactionDate, start), lte(transactionsTable.transactionDate, end)))
    .orderBy(desc(transactionsTable.transactionDate));
  const income = rows.filter((r) => r.type === "INCOME").reduce((sum, r) => sum + Number(r.amount), 0);
  const expenses = rows.filter((r) => r.type === "EXPENSE").reduce((sum, r) => sum + Number(r.amount), 0);
  const daysInMonth = Number(end.slice(-2));
  const remainingDays = Math.max(1, daysInMonth - Number(asOf.slice(-2)) + 1);
  const plannedSavings = Math.round(income * 0.2);
  const safeToSpend = Math.max(0, income - expenses - plannedSavings);
  const grouped = new Map<string, { amount: number; color: string }>();
  rows.filter((r) => r.type === "EXPENSE").forEach((r) => {
    const current = grouped.get(r.category.name) ?? { amount: 0, color: r.category.color };
    current.amount += Number(r.amount); grouped.set(r.category.name, current);
  });
  const categorySpend = [...grouped.entries()].sort((a, b) => b[1].amount - a[1].amount).map(([category, value]) => ({
    category, amount: value.amount, percent: expenses ? Math.round((value.amount / expenses) * 1000) / 10 : 0, color: value.color,
  }));
  const mapped = rows.slice(0, 6).map((r) => ({
    id: r.id, date: r.date, amount: Number(r.amount), type: r.type, merchant: r.merchant,
    description: r.description, notes: r.notes, paymentMethod: r.paymentMethod,
    category: { ...r.category, parentId: r.category.parentId },
    account: { ...r.account, balance: Number(r.account.balance) },
  }));
  const response = {
    cycleLabel: `${asOf.slice(0, 7)} cycle`, cycleStart: start, cycleEnd: end,
    income, expenses, remaining: income - expenses, savings: income - expenses,
    savingsRate: income ? Math.round(((income - expenses) / income) * 1000) / 10 : 0,
    safeToSpend, safeDaily: Math.round((safeToSpend / remainingDays) * 100) / 100, remainingDays,
    categorySpend, recentTransactions: mapped,
    insights: [
      { id: "safe-rate", severity: "GOOD", title: "Your spending pace is steady", description: `You have ₹${safeToSpend.toLocaleString("en-IN")} available after this cycle's expenses and savings target.`, metric: null },
      ...(categorySpend[0] ? [{ id: "top-category", severity: "INFO", title: `${categorySpend[0].category} is your biggest category`, description: `${categorySpend[0].category} accounts for ${categorySpend[0].percent}% of spending this cycle.`, metric: `₹${categorySpend[0].amount.toLocaleString("en-IN")}` }] : []),
    ],
  };
  res.json(GetDashboardResponse.parse(response));
});

router.get("/transactions", async (req, res): Promise<void> => {
  await ensureSeed();
  const parsed = ListTransactionsQueryParams.safeParse(req.query);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const { from, to, search, type, categoryId, limit } = parsed.data;
  const conditions = [
    from ? gte(transactionsTable.transactionDate, calendarDate(from)) : undefined,
    to ? lte(transactionsTable.transactionDate, calendarDate(to)) : undefined,
    type ? eq(transactionsTable.type, type) : undefined,
    categoryId ? eq(transactionsTable.categoryId, categoryId) : undefined,
    search ? or(ilike(transactionsTable.merchant, `%${search}%`), ilike(transactionsTable.description, `%${search}%`)) : undefined,
  ].filter(Boolean);
  const rows = await db.select({
    id: transactionsTable.id, date: transactionsTable.transactionDate, amount: transactionsTable.amount, type: transactionsTable.type,
    merchant: transactionsTable.merchant, description: transactionsTable.description, notes: transactionsTable.notes, paymentMethod: transactionsTable.paymentMethod,
    category: categoriesTable, account: accountsTable,
  }).from(transactionsTable).innerJoin(categoriesTable, eq(transactionsTable.categoryId, categoriesTable.id)).innerJoin(accountsTable, eq(transactionsTable.accountId, accountsTable.id))
    .where(conditions.length ? and(...conditions) : undefined).orderBy(desc(transactionsTable.transactionDate)).limit(limit ?? 50);
  res.json(ListTransactionsResponse.parse(rows.map((r) => ({ ...r, amount: Number(r.amount), category: r.category, account: { ...r.account, balance: Number(r.account.balance) } }))));
});

router.post("/transactions", async (req, res): Promise<void> => {
  const parsed = CreateTransactionBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [created] = await db.insert(transactionsTable).values({
    transactionDate: calendarDate(parsed.data.date), amount: String(parsed.data.amount), type: parsed.data.type, merchant: parsed.data.merchant,
    description: parsed.data.description ?? null, categoryId: parsed.data.categoryId, accountId: parsed.data.accountId,
    paymentMethod: parsed.data.paymentMethod, notes: parsed.data.notes ?? null,
  }).returning({ id: transactionsTable.id });
  const dto = await transactionDto(created.id);
  res.status(201).json(CreateTransactionResponse.parse({ ...dto, amount: Number(dto!.amount) }));
});

router.put("/transactions/:id", async (req, res): Promise<void> => {
  const params = UpdateTransactionParams.safeParse(req.params);
  const parsed = UpdateTransactionBody.safeParse(req.body);
  if (!params.success || !parsed.success) { res.status(400).json({ error: "Invalid transaction" }); return; }
  const updated = await db.update(transactionsTable).set({
    transactionDate: calendarDate(parsed.data.date), amount: String(parsed.data.amount), type: parsed.data.type, merchant: parsed.data.merchant,
    description: parsed.data.description ?? null, categoryId: parsed.data.categoryId, accountId: parsed.data.accountId,
    paymentMethod: parsed.data.paymentMethod, notes: parsed.data.notes ?? null, updatedAt: new Date(),
  }).where(eq(transactionsTable.id, params.data.id)).returning({ id: transactionsTable.id });
  if (!updated[0]) { res.status(404).json({ error: "Transaction not found" }); return; }
  const dto = await transactionDto(updated[0].id);
  res.json(UpdateTransactionResponse.parse({ ...dto, amount: Number(dto!.amount) }));
});

router.delete("/transactions/:id", async (req, res): Promise<void> => {
  const params = DeleteTransactionParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const deleted = await db.delete(transactionsTable).where(eq(transactionsTable.id, params.data.id)).returning({ id: transactionsTable.id });
  if (!deleted[0]) { res.status(404).json({ error: "Transaction not found" }); return; }
  res.sendStatus(204);
});

router.get("/categories", async (_req, res): Promise<void> => {
  await ensureSeed();
  const rows = await db.select().from(categoriesTable);
  res.json(ListCategoriesResponse.parse(rows));
});

router.get("/accounts", async (_req, res): Promise<void> => {
  await ensureSeed();
  const rows = await db.select().from(accountsTable);
  res.json(ListAccountsResponse.parse(rows.map((r) => ({ ...r, balance: Number(r.balance) }))));
});

export default router;