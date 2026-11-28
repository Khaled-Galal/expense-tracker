import type { CategoryId, Lang } from "./i18n";

export interface Expense {
  id: string;
  amount: number;
  category: CategoryId;
  date: string; // YYYY-MM-DD
  note?: string;
  createdAt: number;
}

const STORAGE_KEY = "masareef:expenses:v1";

export function loadExpenses(): Expense[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (e) =>
        e &&
        typeof e.id === "string" &&
        typeof e.amount === "number" &&
        typeof e.date === "string",
    );
  } catch {
    return [];
  }
}

export function saveExpenses(items: Expense[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    /* storage unavailable — ignore */
  }
}

const BUDGET_KEY = "masareef:budget:v1";

export function loadBudget(): number | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(BUDGET_KEY);
    if (!raw) return null;
    const n = Number(JSON.parse(raw));
    return Number.isFinite(n) && n > 0 ? n : null;
  } catch {
    return null;
  }
}

export function saveBudget(value: number | null): void {
  if (typeof window === "undefined") return;
  try {
    if (value == null) window.localStorage.removeItem(BUDGET_KEY);
    else window.localStorage.setItem(BUDGET_KEY, JSON.stringify(value));
  } catch {
    /* storage unavailable — ignore */
  }
}

export function uid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function todayISO(): string {
  const d = new Date();
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

export function monthKey(dateISO: string): string {
  return dateISO.slice(0, 7); // YYYY-MM
}

function localeFor(lang: Lang): string {
  return lang === "ar" ? "ar-EG" : "en-US";
}

export function formatCurrency(
  amount: number,
  lang: Lang,
  currency = "SAR",
): string {
  try {
    return new Intl.NumberFormat(localeFor(lang), {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency}`;
  }
}

export function formatDate(dateISO: string, lang: Lang): string {
  const d = new Date(`${dateISO}T00:00:00`);
  try {
    return new Intl.DateTimeFormat(localeFor(lang), {
      day: "numeric",
      month: "short",
      year: "numeric",
      calendar: "gregory",
    }).format(d);
  } catch {
    return dateISO;
  }
}

export function formatMonthLabel(key: string, lang: Lang): string {
  const d = new Date(`${key}-01T00:00:00`);
  try {
    return new Intl.DateTimeFormat(localeFor(lang), {
      month: "long",
      year: "numeric",
      calendar: "gregory",
    }).format(d);
  } catch {
    return key;
  }
}
