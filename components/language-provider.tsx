"use client";

import * as React from "react";
import {
  translations,
  isCurrencyCode,
  type Lang,
  type TKey,
  type CurrencyCode,
} from "@/lib/i18n";

interface LanguageContextValue {
  lang: Lang;
  dir: "rtl" | "ltr";
  mounted: boolean;
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  setLang: (l: Lang) => void;
  toggleLang: () => void;
  t: (key: TKey) => string;
}

const LanguageContext = React.createContext<LanguageContextValue | null>(null);
const LANG_KEY = "masareef:lang";
const CURRENCY_KEY = "masareef:currency:v1";

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = React.useState<Lang>("ar");
  const [currency, setCurrencyState] = React.useState<CurrencyCode>("SAR");
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    const stored = window.localStorage.getItem(LANG_KEY);
    if (stored === "ar" || stored === "en") setLangState(stored);
    const storedCurrency = window.localStorage.getItem(CURRENCY_KEY);
    if (isCurrencyCode(storedCurrency)) setCurrencyState(storedCurrency);
    setMounted(true);
  }, []);

  React.useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  const setLang = React.useCallback((l: Lang) => {
    setLangState(l);
    try {
      window.localStorage.setItem(LANG_KEY, l);
    } catch {
      /* ignore */
    }
  }, []);

  const toggleLang = React.useCallback(
    () => setLang(lang === "ar" ? "en" : "ar"),
    [lang, setLang],
  );

  const setCurrency = React.useCallback((c: CurrencyCode) => {
    setCurrencyState(c);
    try {
      window.localStorage.setItem(CURRENCY_KEY, c);
    } catch {
      /* ignore */
    }
  }, []);

  const t = React.useCallback(
    (key: TKey) => translations[lang][key] ?? key,
    [lang],
  );

  const value: LanguageContextValue = {
    lang,
    dir: lang === "ar" ? "rtl" : "ltr",
    mounted,
    currency,
    setCurrency,
    setLang,
    toggleLang,
    t,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = React.useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}
