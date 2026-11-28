"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import {
  Wallet,
  Plus,
  Trash2,
  Pencil,
  Sun,
  Moon,
  Languages,
  Search,
  X,
  CalendarRange,
  Receipt,
  TrendingUp,
  PiggyBank,
  AlertTriangle,
  Download,
  BarChart3,
} from "lucide-react";

import { useLanguage } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  CATEGORIES,
  categoryById,
  categoryLabel,
  CURRENCIES,
  currencyLabel,
  type CategoryId,
  type CurrencyCode,
  type TKey,
} from "@/lib/i18n";
import {
  type Expense,
  loadExpenses,
  saveExpenses,
  loadBudget,
  saveBudget,
  uid,
  todayISO,
  monthKey,
  formatCurrency,
  formatDate,
  formatMonthLabel,
} from "@/lib/expenses";

const inputClass =
  "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export function ExpenseTracker() {
  const { t, lang, mounted, toggleLang, currency, setCurrency } =
    useLanguage();
  const { resolvedTheme, setTheme } = useTheme();

  const money = React.useCallback(
    (n: number) => formatCurrency(n, lang, currency),
    [lang, currency],
  );

  const [expenses, setExpenses] = React.useState<Expense[]>([]);
  const [currentMonth, setCurrentMonth] = React.useState("");
  const [budget, setBudgetState] = React.useState<number | null>(null);

  // Load once on mount. `new Date()` is read here (an effect), never during
  // render, so it stays compatible with Next's prerender constraints.
  React.useEffect(() => {
    setExpenses(loadExpenses());
    setBudgetState(loadBudget());
    const today = todayISO();
    setCurrentMonth(monthKey(today));
    setDate((d) => d || today);
  }, []);

  // Persist on every mutation (not via a render effect, to avoid clobbering).
  const persist = React.useCallback((next: Expense[]) => {
    setExpenses(next);
    saveExpenses(next);
  }, []);

  const persistBudget = React.useCallback((value: number | null) => {
    setBudgetState(value);
    saveBudget(value);
  }, []);

  // ---- Form state ----
  const [amount, setAmount] = React.useState("");
  const [category, setCategory] = React.useState<CategoryId>("food");
  const [date, setDate] = React.useState("");
  const [note, setNote] = React.useState("");
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  // ---- Filters ----
  const [monthFilter, setMonthFilter] = React.useState<string>("all");
  const [categoryFilter, setCategoryFilter] = React.useState<string>("all");
  const [search, setSearch] = React.useState("");

  const resetForm = () => {
    setAmount("");
    setCategory("food");
    setDate(todayISO());
    setNote("");
    setEditingId(null);
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const value = parseFloat(amount);
    if (!Number.isFinite(value) || value <= 0) {
      setError(t("invalidAmount"));
      return;
    }
    if (editingId) {
      persist(
        expenses.map((item) =>
          item.id === editingId
            ? { ...item, amount: value, category, date, note: note.trim() }
            : item,
        ),
      );
    } else {
      const next: Expense = {
        id: uid(),
        amount: value,
        category,
        date,
        note: note.trim(),
        createdAt: Date.now(),
      };
      persist([next, ...expenses]);
    }
    resetForm();
  };

  const startEdit = (item: Expense) => {
    setEditingId(item.id);
    setAmount(String(item.amount));
    setCategory(item.category);
    setDate(item.date);
    setNote(item.note ?? "");
    setError(null);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const remove = (id: string) => {
    persist(expenses.filter((item) => item.id !== id));
    if (editingId === id) resetForm();
  };

  // ---- Derived data ----
  const months = React.useMemo(() => {
    const set = new Set(expenses.map((e) => monthKey(e.date)));
    if (currentMonth) set.add(currentMonth);
    return Array.from(set).sort().reverse();
  }, [expenses, currentMonth]);

  const monthTotal = React.useMemo(
    () =>
      expenses
        .filter((e) => monthKey(e.date) === currentMonth)
        .reduce((sum, e) => sum + e.amount, 0),
    [expenses, currentMonth],
  );
  const grandTotal = React.useMemo(
    () => expenses.reduce((sum, e) => sum + e.amount, 0),
    [expenses],
  );
  const monthCount = React.useMemo(
    () => expenses.filter((e) => monthKey(e.date) === currentMonth).length,
    [expenses, currentMonth],
  );

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return expenses
      .filter((e) => (monthFilter === "all" ? true : monthKey(e.date) === monthFilter))
      .filter((e) => (categoryFilter === "all" ? true : e.category === categoryFilter))
      .filter((e) => {
        if (!q) return true;
        const label = `${categoryLabel(e.category, "ar")} ${categoryLabel(e.category, "en")}`;
        return (
          (e.note ?? "").toLowerCase().includes(q) ||
          label.toLowerCase().includes(q)
        );
      })
      .sort((a, b) =>
        a.date === b.date ? b.createdAt - a.createdAt : a.date < b.date ? 1 : -1,
      );
  }, [expenses, monthFilter, categoryFilter, search]);

  const breakdown = React.useMemo(() => {
    const scope = expenses.filter((e) =>
      monthFilter === "all" ? true : monthKey(e.date) === monthFilter,
    );
    const totals = new Map<string, number>();
    for (const e of scope) {
      totals.set(e.category, (totals.get(e.category) ?? 0) + e.amount);
    }
    const sum = Array.from(totals.values()).reduce((a, b) => a + b, 0);
    return {
      sum,
      rows: Array.from(totals.entries())
        .map(([cat, value]) => ({ cat, value, pct: sum > 0 ? value / sum : 0 }))
        .sort((a, b) => b.value - a.value),
    };
  }, [expenses, monthFilter]);

  // Spending per month, oldest → newest, limited to the most recent 6 months.
  const monthlySeries = React.useMemo(() => {
    const totals = new Map<string, number>();
    for (const e of expenses) {
      const k = monthKey(e.date);
      totals.set(k, (totals.get(k) ?? 0) + e.amount);
    }
    if (currentMonth) totals.set(currentMonth, totals.get(currentMonth) ?? 0);
    const sorted = Array.from(totals.entries()).sort(([a], [b]) =>
      a < b ? -1 : a > b ? 1 : 0,
    );
    const recent = sorted.slice(-6);
    const max = recent.reduce((m, [, v]) => Math.max(m, v), 0);
    return recent.map(([month, value]) => ({
      month,
      value,
      pct: max > 0 ? value / max : 0,
    }));
  }, [expenses, currentMonth]);

  const handleExport = () => {
    if (filtered.length === 0) return;
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const header = [
      t("date"),
      t("category"),
      t("note"),
      `${t("amount")} (${currency})`,
    ];
    const rows = filtered.map((e) => [
      e.date,
      categoryLabel(e.category, lang),
      e.note ?? "",
      e.amount.toFixed(2),
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((c) => esc(String(c))).join(","))
      .join("\r\n");
    // Prepend a UTF-8 BOM so Excel renders Arabic text correctly.
    const blob = new Blob([`﻿${csv}`], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `masareef-${todayISO()}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (!mounted) {
    return (
      <div className="grid min-h-screen place-items-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-muted border-t-brand" />
      </div>
    );
  }

  const isDark = resolvedTheme === "dark";

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:py-10">
      {/* Header */}
      <header className="mb-8 flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-brand/10 text-brand ring-1 ring-brand/20">
            <Wallet className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold leading-tight sm:text-2xl">
              {t("appTitle")}
            </h1>
            <p className="text-sm text-muted-foreground">{t("subtitle")}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
            aria-label={t("currency")}
            className="h-9 rounded-md border border-input bg-background px-2 text-xs font-semibold outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            {CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code} · {currencyLabel(c.code, lang)}
              </option>
            ))}
          </select>
          <Button
            variant="outline"
            size="sm"
            onClick={toggleLang}
            aria-label="switch language"
            className="gap-1.5"
          >
            <Languages className="h-4 w-4" />
            <span className="text-xs font-semibold">{t("switchLang")}</span>
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setTheme(isDark ? "light" : "dark")}
            aria-label={t("toggleTheme")}
          >
            {isDark ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </Button>
        </div>
      </header>

      {/* Summary cards */}
      <section className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <SummaryCard
          icon={<TrendingUp className="h-4 w-4" />}
          label={t("thisMonth")}
          value={money(monthTotal)}
          accent
        />
        <SummaryCard
          icon={<Wallet className="h-4 w-4" />}
          label={t("allTime")}
          value={money(grandTotal)}
        />
        <SummaryCard
          icon={<Receipt className="h-4 w-4" />}
          label={t("transactionsLabel")}
          value={new Intl.NumberFormat(lang === "ar" ? "ar-EG" : "en-US").format(
            monthCount,
          )}
        />
      </section>

      {/* Monthly spending chart */}
      <MonthlyChart
        series={monthlySeries}
        currentMonth={currentMonth}
        activeMonth={monthFilter}
        onPick={(m) => setMonthFilter((prev) => (prev === m ? "all" : m))}
        money={money}
        lang={lang}
        t={t}
      />

      {/* Monthly budget */}
      <BudgetCard
        budget={budget}
        spent={monthTotal}
        money={money}
        currency={currency}
        t={t}
        onSave={persistBudget}
      />

      {/* Add / edit form */}
      <section className="mb-6 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
        <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold">
          {editingId ? (
            <Pencil className="h-4 w-4 text-brand" />
          ) : (
            <Plus className="h-4 w-4 text-brand" />
          )}
          {editingId ? t("editExpense") : t("addExpense")}
        </h2>
        <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-2">
          <Field label={t("amount")}>
            <input
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder={t("amountPlaceholder")}
              className={inputClass}
              required
            />
          </Field>
          <Field label={t("category")}>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as CategoryId)}
              className={cn(inputClass, "appearance-none")}
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.emoji} {categoryLabel(c.id, lang)}
                </option>
              ))}
            </select>
          </Field>
          <Field label={t("date")}>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={inputClass}
              required
            />
          </Field>
          <Field label={t("note")}>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t("notePlaceholder")}
              className={inputClass}
              maxLength={120}
            />
          </Field>
          {error && (
            <p className="sm:col-span-2 text-sm font-medium text-destructive">
              {error}
            </p>
          )}
          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" className="gap-1.5">
              {editingId ? <Pencil className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              {editingId ? t("saveChanges") : t("add")}
            </Button>
            {editingId && (
              <Button type="button" variant="ghost" onClick={resetForm}>
                {t("cancel")}
              </Button>
            )}
          </div>
        </form>
      </section>

      {/* Category breakdown */}
      {breakdown.rows.length > 0 && (
        <section className="mb-6 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
          <h2 className="mb-4 text-sm font-semibold">{t("byCategory")}</h2>
          <div className="space-y-3">
            {breakdown.rows.map((row) => {
              const c = categoryById(row.cat);
              return (
                <div key={row.cat}>
                  <div className="mb-1 flex items-center justify-between gap-2 text-sm">
                    <span className="flex items-center gap-2">
                      <span aria-hidden>{c?.emoji}</span>
                      <span className="font-medium">
                        {categoryLabel(row.cat, lang)}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {Math.round(row.pct * 100)}%
                      </span>
                    </span>
                    <span className="font-semibold">
                      {money(row.value)}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-brand transition-all"
                      style={{ width: `${Math.max(row.pct * 100, 2)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Filters */}
      <section className="mb-4 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground [inset-inline-start:0.75rem]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("searchPlaceholder")}
            className={cn(inputClass, "[padding-inline-start:2.25rem]")}
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground [inset-inline-end:0.75rem]"
              aria-label="clear"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <select
          value={monthFilter}
          onChange={(e) => setMonthFilter(e.target.value)}
          className={cn(inputClass, "appearance-none sm:w-auto")}
        >
          <option value="all">{t("allMonths")}</option>
          {months.map((m) => (
            <option key={m} value={m}>
              {formatMonthLabel(m, lang)}
            </option>
          ))}
        </select>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className={cn(inputClass, "appearance-none sm:w-auto")}
        >
          <option value="all">{t("allCategories")}</option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.emoji} {categoryLabel(c.id, lang)}
            </option>
          ))}
        </select>
      </section>

      {/* Expense list */}
      <section>
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
            <CalendarRange className="h-4 w-4" />
            {t("recentExpenses")}
          </h2>
          {filtered.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleExport}
              className="gap-1.5"
            >
              <Download className="h-4 w-4" />
              <span className="text-xs">{t("exportCsv")}</span>
            </Button>
          )}
        </div>

        {expenses.length === 0 ? (
          <EmptyState title={t("noExpensesTitle")} hint={t("noExpensesHint")} />
        ) : filtered.length === 0 ? (
          <EmptyState title={t("noResults")} />
        ) : (
          <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            {filtered.map((item) => {
              const c = categoryById(item.category);
              return (
                <li
                  key={item.id}
                  className="group flex items-center gap-3 px-4 py-3"
                >
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-muted text-lg">
                    <span aria-hidden>{c?.emoji ?? "💸"}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {item.note?.trim()
                        ? item.note
                        : categoryLabel(item.category, lang)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {categoryLabel(item.category, lang)} ·{" "}
                      {formatDate(item.date, lang)}
                    </p>
                  </div>
                  <div className="shrink-0 text-sm font-semibold tabular-nums">
                    {money(item.amount)}
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => startEdit(item)}
                      className="grid h-8 w-8 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
                      aria-label={t("edit")}
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(item.id)}
                      className="grid h-8 w-8 place-items-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                      aria-label={t("delete")}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

function MonthlyChart({
  series,
  currentMonth,
  activeMonth,
  onPick,
  money,
  lang,
  t,
}: {
  series: { month: string; value: number; pct: number }[];
  currentMonth: string;
  activeMonth: string;
  onPick: (month: string) => void;
  money: (n: number) => string;
  lang: "ar" | "en";
  t: (k: TKey) => string;
}) {
  const hasData = series.some((s) => s.value > 0);
  const shortMonth = (key: string) => {
    const d = new Date(`${key}-01T00:00:00`);
    try {
      return new Intl.DateTimeFormat(lang === "ar" ? "ar-EG" : "en-US", {
        month: "short",
        calendar: "gregory",
      }).format(d);
    } catch {
      return key.slice(5);
    }
  };

  return (
    <section className="mb-6 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <BarChart3 className="h-4 w-4 text-brand" />
          {t("monthlyChart")}
        </h2>
        {hasData && (
          <span className="hidden text-xs text-muted-foreground sm:inline">
            {t("chartHint")}
          </span>
        )}
      </div>

      {!hasData ? (
        <p className="py-6 text-center text-sm text-muted-foreground">
          {t("noChartData")}
        </p>
      ) : (
        <div
          className="flex items-end justify-between gap-2 sm:gap-3"
          style={{ height: "11rem" }}
        >
          {series.map((s) => {
            const isCurrent = s.month === currentMonth;
            const isActive = s.month === activeMonth;
            return (
              <button
                key={s.month}
                type="button"
                onClick={() => onPick(s.month)}
                title={`${formatMonthLabel(s.month, lang)} · ${money(s.value)}`}
                className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5 outline-none"
              >
                <span
                  className={cn(
                    "max-w-full truncate text-[0.65rem] font-semibold tabular-nums transition-colors",
                    isActive ? "text-brand" : "text-muted-foreground",
                  )}
                >
                  {s.value > 0 ? money(s.value) : ""}
                </span>
                <div
                  className={cn(
                    "w-full max-w-[3rem] rounded-t-md transition-all group-hover:opacity-80 group-focus-visible:ring-2 group-focus-visible:ring-ring group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-background",
                    isActive || isCurrent
                      ? "bg-brand"
                      : "bg-brand/35 dark:bg-brand/45",
                  )}
                  style={{ height: `${Math.max(s.pct * 100, s.value > 0 ? 4 : 0)}%` }}
                />
                <span
                  className={cn(
                    "text-[0.7rem] font-medium transition-colors",
                    isActive
                      ? "text-brand"
                      : isCurrent
                        ? "text-foreground"
                        : "text-muted-foreground",
                  )}
                >
                  {shortMonth(s.month)}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}

function BudgetCard({
  budget,
  spent,
  money,
  currency,
  t,
  onSave,
}: {
  budget: number | null;
  spent: number;
  money: (n: number) => string;
  currency: string;
  t: (k: TKey) => string;
  onSave: (v: number | null) => void;
}) {
  const [editing, setEditing] = React.useState(false);
  const [value, setValue] = React.useState("");

  React.useEffect(() => {
    if (editing) setValue(budget != null ? String(budget) : "");
  }, [editing, budget]);

  const commit = () => {
    const n = parseFloat(value);
    onSave(Number.isFinite(n) && n > 0 ? n : null);
    setEditing(false);
  };

  if (editing) {
    return (
      <div className="mb-6 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold">
          <PiggyBank className="h-4 w-4 text-brand" />
          {t("monthlyBudget")}
        </h2>
        <div className="flex flex-wrap items-end gap-2">
          <label className="flex min-w-[140px] flex-1 flex-col gap-1.5">
            <span className="text-xs font-medium text-muted-foreground">
              {t("monthlyBudget")} ({currency})
            </span>
            <input
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0"
              autoFocus
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") commit();
              }}
              placeholder="0.00"
              className={inputClass}
            />
          </label>
          <Button onClick={commit}>{t("save")}</Button>
          <Button variant="ghost" onClick={() => setEditing(false)}>
            {t("cancel")}
          </Button>
        </div>
      </div>
    );
  }

  if (budget == null) {
    return (
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-border bg-card/50 p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand/10 text-brand">
            <PiggyBank className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold">{t("monthlyBudget")}</p>
            <p className="text-xs text-muted-foreground">{t("budgetHint")}</p>
          </div>
        </div>
        <Button size="sm" onClick={() => setEditing(true)}>
          {t("setBudget")}
        </Button>
      </div>
    );
  }

  const pct = budget > 0 ? spent / budget : 0;
  const over = spent > budget;
  const near = !over && pct >= 0.8;
  const remaining = budget - spent;
  const barColor = over ? "bg-destructive" : near ? "bg-amber-500" : "bg-brand";

  return (
    <div className="mb-6 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <PiggyBank className="h-4 w-4 text-brand" />
          {t("monthlyBudget")}
        </h2>
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold tabular-nums">
            {money(budget)}
          </span>
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label={t("editBudget")}
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="mb-2 h-2.5 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={cn("h-full rounded-full transition-all", barColor)}
          style={{ width: `${Math.min(Math.max(pct * 100, 0), 100)}%` }}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
        <span className="text-muted-foreground">
          {t("spent")}:{" "}
          <span className="font-semibold text-foreground">
            {money(spent)}
          </span>{" "}
          · {Math.round(pct * 100)}% {t("ofBudget")}
        </span>
        <span
          className={cn(
            "font-semibold",
            over ? "text-destructive" : "text-muted-foreground",
          )}
        >
          {over
            ? `${t("overBudgetBy")} ${money(spent - budget)}`
            : `${t("remaining")}: ${money(remaining)}`}
        </span>
      </div>

      {(over || near) && (
        <div
          className={cn(
            "mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium",
            over
              ? "bg-destructive/10 text-destructive"
              : "bg-amber-500/10 text-amber-600 dark:text-amber-400",
          )}
        >
          <AlertTriangle className="h-4 w-4 shrink-0" />
          {over ? t("overBudget") : t("nearBudget")}
        </div>
      )}
    </div>
  );
}

function SummaryCard({
  icon,
  label,
  value,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border p-4 shadow-sm",
        accent
          ? "border-brand/20 bg-brand/5"
          : "border-border bg-card",
      )}
    >
      <div className="mb-2 flex items-center gap-2 text-xs font-medium text-muted-foreground">
        <span className={cn(accent && "text-brand")}>{icon}</span>
        {label}
      </div>
      <div
        className={cn(
          "text-xl font-bold tabular-nums",
          accent && "text-brand",
        )}
      >
        {value}
      </div>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}

function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="grid place-items-center rounded-2xl border border-dashed border-border bg-card/50 px-6 py-12 text-center">
      <Receipt className="mb-3 h-8 w-8 text-muted-foreground" />
      <p className="font-medium">{title}</p>
      {hint && <p className="mt-1 text-sm text-muted-foreground">{hint}</p>}
    </div>
  );
}
