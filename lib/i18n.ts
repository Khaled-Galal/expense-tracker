export type Lang = "ar" | "en";

export const CATEGORIES = [
  { id: "food", emoji: "🍔", ar: "طعام وشراب", en: "Food & Drink" },
  { id: "transport", emoji: "🚗", ar: "مواصلات", en: "Transport" },
  { id: "shopping", emoji: "🛍️", ar: "تسوّق", en: "Shopping" },
  { id: "bills", emoji: "🧾", ar: "فواتير", en: "Bills" },
  { id: "health", emoji: "💊", ar: "صحة", en: "Health" },
  { id: "entertainment", emoji: "🎮", ar: "ترفيه", en: "Entertainment" },
  { id: "education", emoji: "📚", ar: "تعليم", en: "Education" },
  { id: "home", emoji: "🏠", ar: "منزل", en: "Home" },
  { id: "other", emoji: "➕", ar: "أخرى", en: "Other" },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

export function categoryById(id: string) {
  return CATEGORIES.find((c) => c.id === id);
}

export function categoryLabel(id: string, lang: Lang): string {
  const c = categoryById(id);
  if (!c) return id;
  return lang === "ar" ? c.ar : c.en;
}

export const CURRENCIES = [
  { code: "SAR", ar: "ريال سعودي", en: "Saudi Riyal" },
  { code: "EGP", ar: "جنيه مصري", en: "Egyptian Pound" },
  { code: "AED", ar: "درهم إماراتي", en: "UAE Dirham" },
  { code: "KWD", ar: "دينار كويتي", en: "Kuwaiti Dinar" },
  { code: "QAR", ar: "ريال قطري", en: "Qatari Riyal" },
  { code: "USD", ar: "دولار أمريكي", en: "US Dollar" },
  { code: "EUR", ar: "يورو", en: "Euro" },
  { code: "GBP", ar: "جنيه إسترليني", en: "British Pound" },
] as const;

export type CurrencyCode = (typeof CURRENCIES)[number]["code"];

export function isCurrencyCode(v: unknown): v is CurrencyCode {
  return (
    typeof v === "string" && CURRENCIES.some((c) => c.code === v)
  );
}

export function currencyLabel(code: string, lang: Lang): string {
  const c = CURRENCIES.find((x) => x.code === code);
  if (!c) return code;
  return lang === "ar" ? c.ar : c.en;
}

export const translations = {
  ar: {
    appTitle: "مصاريفي",
    subtitle: "تابِع مصروفاتك بسهولة",
    thisMonth: "هذا الشهر",
    allTime: "الإجمالي الكلي",
    transactions: "عملية",
    transactionsLabel: "عدد العمليات",
    monthlyBudget: "الميزانية الشهرية",
    setBudget: "تحديد ميزانية",
    editBudget: "تعديل الميزانية",
    spent: "المصروف",
    remaining: "المتبقّي",
    ofBudget: "من الميزانية",
    overBudget: "تجاوزت ميزانية الشهر!",
    overBudgetBy: "تجاوزت بـ",
    nearBudget: "اقتربت من حدّ الميزانية",
    budgetHint: "حدّد ميزانية شهرية لمتابعة إنفاقك.",
    save: "حفظ",
    exportCsv: "تصدير CSV",
    currency: "العملة",
    monthlyChart: "الإنفاق الشهري",
    chartHint: "آخر الشهور · اضغط على عمود لفلترة الشهر",
    noChartData: "سجّل بعض المصروفات لعرض الرسم البياني.",
    addExpense: "إضافة مصروف",
    editExpense: "تعديل المصروف",
    amount: "المبلغ",
    amountPlaceholder: "0.00",
    category: "الفئة",
    date: "التاريخ",
    note: "ملاحظة",
    notePlaceholder: "مثال: غداء مع الأصدقاء",
    add: "إضافة",
    saveChanges: "حفظ التعديل",
    cancel: "إلغاء",
    delete: "حذف",
    edit: "تعديل",
    byCategory: "حسب الفئة",
    recentExpenses: "المصروفات",
    noExpensesTitle: "لا توجد مصروفات بعد",
    noExpensesHint: "أضف أول مصروف من الفورم بالأعلى.",
    noResults: "لا توجد نتائج مطابقة للبحث.",
    searchPlaceholder: "ابحث في الملاحظات أو الفئات…",
    allCategories: "كل الفئات",
    allMonths: "كل الشهور",
    filterMonth: "الشهر",
    toggleTheme: "تبديل المظهر",
    switchLang: "English",
    invalidAmount: "من فضلك أدخل مبلغًا صحيحًا أكبر من صفر.",
  },
  en: {
    appTitle: "My Expenses",
    subtitle: "Track your spending with ease",
    thisMonth: "This month",
    allTime: "All time",
    transactions: "entries",
    transactionsLabel: "Entries",
    monthlyBudget: "Monthly budget",
    setBudget: "Set budget",
    editBudget: "Edit budget",
    spent: "Spent",
    remaining: "Remaining",
    ofBudget: "of budget",
    overBudget: "You're over this month's budget!",
    overBudgetBy: "Over by",
    nearBudget: "You're close to your budget limit",
    budgetHint: "Set a monthly budget to track your spending.",
    save: "Save",
    exportCsv: "Export CSV",
    currency: "Currency",
    monthlyChart: "Monthly spending",
    chartHint: "Recent months · tap a bar to filter",
    noChartData: "Add some expenses to see the chart.",
    addExpense: "Add expense",
    editExpense: "Edit expense",
    amount: "Amount",
    amountPlaceholder: "0.00",
    category: "Category",
    date: "Date",
    note: "Note",
    notePlaceholder: "e.g. Lunch with friends",
    add: "Add",
    saveChanges: "Save changes",
    cancel: "Cancel",
    delete: "Delete",
    edit: "Edit",
    byCategory: "By category",
    recentExpenses: "Expenses",
    noExpensesTitle: "No expenses yet",
    noExpensesHint: "Add your first expense from the form above.",
    noResults: "No results match your search.",
    searchPlaceholder: "Search notes or categories…",
    allCategories: "All categories",
    allMonths: "All months",
    filterMonth: "Month",
    toggleTheme: "Toggle theme",
    switchLang: "عربي",
    invalidAmount: "Please enter a valid amount greater than zero.",
  },
} as const;

export type TKey = keyof (typeof translations)["en"];
