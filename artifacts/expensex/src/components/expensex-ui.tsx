import { type ReactNode, useState } from 'react';
import { Link, useLocation } from 'wouter';
import {
  ArrowDownLeft,
  ArrowUpRight,
  BarChart3,
  Bell,
  Check,
  ChevronRight,
  CircleDollarSign,
  HeartPulse,
  Lightbulb,
  ListFilter,
  Menu,
  Pencil,
  PiggyBank,
  Plus,
  Repeat2,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  WalletCards,
  X,
} from 'lucide-react';
import type { Account, Category, Insight, Transaction } from '@workspace/api-client-react';

export const navItems = [
  { href: '/', label: 'Overview', icon: CircleDollarSign },
  { href: '/transactions', label: 'Transactions', icon: WalletCards },
  { href: '/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/recommendations', label: 'Recommendations', icon: Lightbulb },
  { href: '/recurring', label: 'Recurring', icon: Repeat2 },
  { href: '/budgets', label: 'Budgets', icon: PiggyBank },
];

export const formatMoney = (amount: number, compact = false) => {
  const value = Math.abs(amount);
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: compact ? 0 : 2 }).format(value);
};

export const formatDate = (date: string) => new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short' }).format(new Date(date));
export const formatLongDate = (date: string) => new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(date));

export function AppShell({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [noticeOpen, setNoticeOpen] = useState(false);
  return (
    <div className="expensex-shell min-h-[100dvh] md:flex">
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[258px] flex-col bg-sidebar px-5 py-6 text-sidebar-foreground shadow-xl transition-transform duration-300 md:sticky md:top-0 md:h-[100dvh] md:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="mb-10 flex items-center justify-between px-2">
          <Link href="/" className="flex items-center gap-3" data-testid="link-brand">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"><Sparkles size={18} /></span>
            <span className="display text-[1.35rem] tracking-tight">Expense<span className="text-sidebar-primary">X</span></span>
          </Link>
          <button className="rounded-lg p-1 text-sidebar-foreground/60 hover:bg-sidebar-accent md:hidden" onClick={() => setMobileOpen(false)} data-testid="button-close-menu"><X size={18} /></button>
        </div>
        <p className="eyebrow mb-3 px-3 text-sidebar-foreground/45">Your money, clearly</p>
        <nav className="space-y-1">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = href === '/' ? location === '/' : location.startsWith(href);
            return <Link key={href} href={href} onClick={() => setMobileOpen(false)} className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[.88rem] font-medium ${active ? 'bg-sidebar-primary text-sidebar-primary-foreground shadow-sm' : 'text-sidebar-foreground/67 hover:bg-sidebar-accent hover:text-sidebar-foreground'}`} data-testid={`link-nav-${label.toLowerCase()}`}>
              <Icon size={17} strokeWidth={active ? 2.2 : 1.8} /><span>{label}</span>{active && <ChevronRight size={15} className="ml-auto opacity-60" />}
            </Link>;
          })}
        </nav>
        <div className="mt-auto space-y-1">
          <Link href="/settings" className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[.88rem] font-medium ${location.startsWith('/settings') ? 'bg-sidebar-primary text-sidebar-primary-foreground' : 'text-sidebar-foreground/67 hover:bg-sidebar-accent hover:text-sidebar-foreground'}`} data-testid="link-nav-settings"><Settings size={17} /><span>Settings</span></Link>
          <div className="mt-5 rounded-2xl border border-sidebar-border bg-sidebar-accent/60 p-4">
            <div className="mb-2 flex items-center gap-2 text-[.72rem] text-sidebar-foreground/55"><ShieldCheck size={14} /> Private by default</div>
            <p className="text-[.76rem] leading-relaxed text-sidebar-foreground/78">No judgment. Just a clearer next step.</p>
          </div>
          <div className="flex items-center gap-3 px-3 pt-4">
            <div className="grid h-8 w-8 place-items-center rounded-full bg-sidebar-primary/20 text-xs font-semibold text-sidebar-primary">EX</div>
            <div><p className="text-xs font-semibold">ExpenseX</p><p className="text-[.68rem] text-sidebar-foreground/45">Personal space</p></div>
          </div>
        </div>
      </aside>
      {mobileOpen && <button aria-label="Close navigation" className="fixed inset-0 z-30 bg-foreground/25 backdrop-blur-sm md:hidden" onClick={() => setMobileOpen(false)} data-testid="button-overlay-menu" />}
      <main className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex h-[70px] items-center justify-between border-b border-border/70 bg-background/85 px-5 backdrop-blur-md md:px-10">
          <button className="rounded-xl p-2 text-muted-foreground hover:bg-muted md:hidden" onClick={() => setMobileOpen(true)} data-testid="button-open-menu"><Menu size={20} /></button>
          <div className="hidden md:block"><p className="eyebrow text-muted-foreground">{new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date())}</p></div>
          <div className="ml-auto flex items-center gap-3">
            <div className="relative"><button onClick={() => setNoticeOpen((value) => !value)} className="relative rounded-xl p-2 text-muted-foreground hover:bg-muted hover:text-foreground" data-testid="button-notifications" title="Notifications"><Bell size={18} /><span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-accent" /></button>{noticeOpen && <div className="absolute right-0 top-12 w-64 rounded-2xl border border-border bg-card p-4 shadow-lg" data-testid="popover-notifications"><p className="eyebrow text-primary">A quiet inbox</p><p className="mt-2 text-sm font-semibold">Nothing needs your attention.</p><p className="mt-1 text-xs leading-5 text-muted-foreground">We'll keep an eye on the patterns so you don't have to.</p></div>}</div>
            <Link href="/transactions/new" className="hidden items-center gap-2 rounded-xl bg-primary px-3.5 py-2 text-sm font-semibold text-primary-foreground shadow-sm hover:-translate-y-0.5 sm:flex" data-testid="link-quick-add"><Plus size={16} /> Add transaction</Link>
          </div>
        </header>
        <div className="mx-auto w-full max-w-[1440px] px-5 py-8 md:px-10 md:py-10">{children}</div>
      </main>
    </div>
  );
}

export function PageHeader({ eyebrow, title, description, action }: { eyebrow: string; title: string; description?: string; action?: ReactNode }) {
  return <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end"><div className="animate-rise"><p className="eyebrow mb-2 text-primary">{eyebrow}</p><h1 className="display text-4xl leading-tight tracking-[-.03em] text-foreground md:text-5xl">{title}</h1>{description && <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>}</div>{action && <div className="animate-rise stagger-1">{action}</div>}</div>;
}

export function StatCard({ label, value, caption, tone = 'plain', icon: Icon }: { label: string; value: string; caption?: string; tone?: 'plain' | 'teal' | 'gold' | 'peach'; icon?: typeof CircleDollarSign }) {
  const toneClass = tone === 'teal' ? 'bg-primary text-primary-foreground border-primary' : tone === 'gold' ? 'bg-accent/70 border-accent/70' : tone === 'peach' ? 'bg-[hsl(14_63%_61%/_.12)] border-[hsl(14_63%_61%/_.28)]' : 'bg-card';
  return <div className={`hover-elevate rounded-2xl border p-5 ${toneClass}`}><div className="mb-5 flex items-center justify-between"><span className={`eyebrow ${tone === 'teal' ? 'text-primary-foreground/65' : 'text-muted-foreground'}`}>{label}</span>{Icon && <Icon size={18} className={tone === 'teal' ? 'text-primary-foreground/70' : 'text-primary'} />}</div><p className="money text-2xl font-medium tracking-tight md:text-[1.72rem]">{value}</p>{caption && <p className={`mt-2 text-xs ${tone === 'teal' ? 'text-primary-foreground/65' : 'text-muted-foreground'}`}>{caption}</p>}</div>;
}

export function SectionCard({ title, eyebrow, action, children, className = '' }: { title: string; eyebrow?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-card-border bg-card p-5 shadow-xs md:p-6 ${className}`}><div className="mb-5 flex items-start justify-between gap-4"><div>{eyebrow && <p className="eyebrow mb-1 text-muted-foreground">{eyebrow}</p>}<h2 className="display text-xl tracking-tight">{title}</h2></div>{action}</div>{children}</section>;
}

export function LoadingState({ rows = 4 }: { rows?: number }) {
  return <div className="space-y-3" data-testid="status-loading">{Array.from({ length: rows }).map((_, i) => <div key={i} className="h-14 animate-pulse rounded-xl bg-muted" />)}</div>;
}

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  return <div className="rounded-2xl border border-[hsl(var(--destructive)/.25)] bg-[hsl(var(--destructive)/.06)] p-8 text-center" data-testid="status-error"><HeartPulse className="mx-auto mb-3 text-destructive" size={26} /><h2 className="display text-xl">The numbers took a breather.</h2><p className="mt-1 text-sm text-muted-foreground">We couldn't reach your money story just now.</p><button onClick={onRetry} className="mt-5 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground" data-testid="button-retry">Try again</button></div>;
}

export function EmptyState({ title, copy, action }: { title: string; copy: string; action?: ReactNode }) {
  return <div className="rounded-2xl border border-dashed border-border bg-card/50 p-10 text-center" data-testid="status-empty"><Sparkles className="mx-auto mb-3 text-accent-foreground/60" size={26} /><h2 className="display text-xl">{title}</h2><p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">{copy}</p>{action && <div className="mt-5">{action}</div>}</div>;
}

export function TransactionRow({ transaction, onEdit, onDelete }: { transaction: Transaction; onEdit?: (transaction: Transaction) => void; onDelete?: (transaction: Transaction) => void }) {
  const isIncome = transaction.type === 'INCOME';
  return <div className="group grid grid-cols-[1fr_auto] items-center gap-3 border-b border-border/65 py-3.5 last:border-0 sm:grid-cols-[minmax(180px,1fr)_130px_120px_120px_auto]">
    <div className="flex min-w-0 items-center gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-sm" style={{ backgroundColor: `${transaction.category.color}20`, color: transaction.category.color }}>{isIncome ? <ArrowDownLeft size={17} /> : <ArrowUpRight size={17} />}</span><div className="min-w-0"><p className="truncate text-sm font-semibold" data-testid={`text-merchant-${transaction.id}`}>{transaction.merchant}</p><p className="truncate text-xs text-muted-foreground">{transaction.description || transaction.category.name}</p></div></div>
    <div className="hidden text-sm text-muted-foreground sm:block">{formatDate(transaction.date)}</div><div className="hidden sm:block"><span className="rounded-full bg-muted px-2.5 py-1 text-[.68rem] font-medium text-muted-foreground">{transaction.category.name}</span></div><div className={`text-right text-sm font-semibold sm:text-left ${isIncome ? 'text-primary' : ''}`} data-testid={`text-amount-${transaction.id}`}>{isIncome ? '+' : '−'}{formatMoney(transaction.amount)}</div>
    {(onEdit || onDelete) && <div className="flex justify-end gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100">{onEdit && <button onClick={() => onEdit(transaction)} className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground" title="Edit transaction" data-testid={`button-edit-transaction-${transaction.id}`}><Pencil size={14} /></button>}{onDelete && <button onClick={() => onDelete(transaction)} className="rounded-lg p-2 text-muted-foreground hover:bg-[hsl(var(--destructive)/.1)] hover:text-destructive" title="Delete transaction" data-testid={`button-delete-transaction-${transaction.id}`}><Trash2 size={14} /></button>}</div>}
  </div>;
}

export function TransactionTable({ transactions, onEdit, onDelete }: { transactions: Transaction[]; onEdit?: (transaction: Transaction) => void; onDelete?: (transaction: Transaction) => void }) {
  return <div><div className="mb-2 hidden grid-cols-[minmax(180px,1fr)_130px_120px_120px_auto] gap-3 px-1 text-[.68rem] font-semibold uppercase tracking-[.12em] text-muted-foreground sm:grid"><span>Merchant</span><span>Date</span><span>Category</span><span>Amount</span><span /></div>{transactions.map((transaction) => <TransactionRow key={transaction.id} transaction={transaction} onEdit={onEdit} onDelete={onDelete} />)}</div>;
}

export function TransactionModal({ open, onClose, transaction, categories, accounts, onSubmit, pending }: { open: boolean; onClose: () => void; transaction?: Transaction | null; categories: Category[]; accounts: Account[]; onSubmit: (data: Record<string, unknown>) => void; pending?: boolean }) {
  const [form, setForm] = useState(() => ({ date: transaction?.date?.slice(0, 10) || new Date().toISOString().slice(0, 10), amount: transaction?.amount?.toString() || '', type: transaction?.type || 'EXPENSE', merchant: transaction?.merchant || '', description: transaction?.description || '', categoryId: transaction?.category.id?.toString() || categories[0]?.id?.toString() || '', accountId: transaction?.account.id?.toString() || accounts[0]?.id?.toString() || '', paymentMethod: transaction?.paymentMethod || 'UPI', notes: transaction?.notes || '' }));
  if (!open) return null;
  const update = (key: string, value: string) => setForm((old) => ({ ...old, [key]: value }));
  return <div className="fixed inset-0 z-50 grid place-items-center bg-foreground/25 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" data-testid="dialog-transaction"><div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-border bg-card p-6 shadow-2xl md:p-8"><div className="mb-6 flex items-start justify-between"><div><p className="eyebrow text-primary">{transaction ? 'Refine a detail' : 'A quick note'}</p><h2 className="display mt-1 text-3xl">{transaction ? 'Edit transaction' : 'Add transaction'}</h2></div><button onClick={onClose} className="rounded-xl p-2 text-muted-foreground hover:bg-muted" data-testid="button-close-transaction"><X size={18} /></button></div>
    <form onSubmit={(event) => { event.preventDefault(); onSubmit({ ...form, amount: Number(form.amount), categoryId: Number(form.categoryId), accountId: Number(form.accountId) }); }} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2"><Field label="Date"><input required type="date" value={form.date} onChange={(e) => update('date', e.target.value)} data-testid="input-transaction-date" /></Field><Field label="Amount"><input required min="0.01" step="0.01" type="number" value={form.amount} onChange={(e) => update('amount', e.target.value)} placeholder="0.00" data-testid="input-transaction-amount" /></Field></div>
      <Field label="Merchant"><input required value={form.merchant} onChange={(e) => update('merchant', e.target.value)} placeholder="Who did you pay?" data-testid="input-transaction-merchant" /></Field>
      <div className="grid gap-4 sm:grid-cols-2"><Field label="Type"><select value={form.type} onChange={(e) => update('type', e.target.value)} data-testid="select-transaction-type"><option value="EXPENSE">Expense</option><option value="INCOME">Income</option><option value="TRANSFER">Transfer</option></select></Field><Field label="Payment method"><select value={form.paymentMethod} onChange={(e) => update('paymentMethod', e.target.value)} data-testid="select-transaction-payment"><option value="UPI">UPI</option><option value="DEBIT_CARD">Debit card</option><option value="CREDIT_CARD">Credit card</option><option value="CASH">Cash</option><option value="BANK_TRANSFER">Bank transfer</option><option value="OTHER">Other</option></select></Field></div>
      <div className="grid gap-4 sm:grid-cols-2"><Field label="Category"><select required value={form.categoryId} onChange={(e) => update('categoryId', e.target.value)} data-testid="select-transaction-category">{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></Field><Field label="Account"><select required value={form.accountId} onChange={(e) => update('accountId', e.target.value)} data-testid="select-transaction-account">{accounts.map((account) => <option key={account.id} value={account.id}>{account.name}</option>)}</select></Field></div>
      <Field label="Description"><input value={form.description} onChange={(e) => update('description', e.target.value)} placeholder="Optional context" data-testid="input-transaction-description" /></Field>
      <Field label="Notes"><textarea value={form.notes} onChange={(e) => update('notes', e.target.value)} placeholder="A useful detail for future you" rows={3} data-testid="input-transaction-notes" /></Field>
      <div className="flex justify-end gap-3 border-t border-border pt-5"><button type="button" onClick={onClose} className="rounded-xl px-4 py-2.5 text-sm font-semibold text-muted-foreground hover:bg-muted" data-testid="button-cancel-transaction">Cancel</button><button disabled={pending} type="submit" className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-50" data-testid="button-save-transaction">{pending ? 'Saving…' : transaction ? 'Save changes' : 'Save transaction'}</button></div>
    </form>
  </div></div>;
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block"><span className="mb-1.5 block text-xs font-semibold text-muted-foreground">{label}</span>{children}</label>;
}

export function InsightCard({ insight, onDone }: { insight: Insight; onDone?: () => void }) {
  const isGood = insight.severity === 'GOOD'; const isWarn = insight.severity === 'WARNING';
  return <div className={`rounded-2xl border p-5 ${isGood ? 'border-primary/20 bg-primary/[.06]' : isWarn ? 'border-accent/40 bg-accent/[.12]' : 'border-border bg-card'}`}><div className="mb-4 flex items-center justify-between"><span className={`rounded-full px-2.5 py-1 text-[.65rem] font-semibold uppercase tracking-[.1em] ${isGood ? 'bg-primary/10 text-primary' : isWarn ? 'bg-accent/30 text-accent-foreground' : 'bg-muted text-muted-foreground'}`}>{isGood ? 'On track' : isWarn ? 'Worth noticing' : 'A thought'}</span>{insight.metric && <span className="money text-sm font-medium text-primary">{insight.metric}</span>}</div><h3 className="display text-lg leading-snug">{insight.title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{insight.description}</p>{onDone && <button onClick={onDone} className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:gap-2.5" data-testid={`button-dismiss-insight-${insight.id}`}>Mark as understood <Check size={14} /></button>}</div>;
}

export function SearchBar({ value, onChange, placeholder = 'Search your money story' }: { value: string; onChange: (value: string) => void; placeholder?: string }) {
  return <div className="relative"><Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" size={17} /><input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="h-11 w-full rounded-xl border border-input bg-card pl-10 pr-4 text-sm outline-none placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/15" data-testid="input-search" /></div>;
}

export function FilterButton({ active, onClick }: { active?: boolean; onClick: () => void }) {
  return <button onClick={onClick} className={`inline-flex h-11 items-center gap-2 rounded-xl border px-3.5 text-sm font-semibold ${active ? 'border-primary bg-primary/10 text-primary' : 'border-input bg-card text-muted-foreground hover:text-foreground'}`} data-testid="button-toggle-filters"><ListFilter size={16} /> Filter</button>;
}

export function EmptyTransactionsAction() {
  return <Link href="/transactions/new" className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground" data-testid="link-empty-add"><Plus size={16} /> Add first transaction</Link>;
}