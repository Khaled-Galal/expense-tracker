# مصاريفي · My Expenses

A clean, bilingual (Arabic / English) personal **expense tracker** built with Next.js. All data lives in your browser — no account, no backend.

تطبيق بسيط لتتبّع المصاريف الشخصية، يدعم العربية والإنجليزية. كل البيانات تُحفظ محليًا في متصفّحك — بدون تسجيل دخول وبدون خادم.

### 🔗 Live demo · تجربة مباشرة

**[expense-tracker-zeta-two-44.vercel.app](https://expense-tracker-zeta-two-44.vercel.app/)**

It's a PWA — open the link on your phone and choose **"Add to Home Screen"** to install it as an app.
التطبيق يدعم التثبيت: افتح اللينك على موبايلك واختَر **«إضافة إلى الشاشة الرئيسية»** عشان تثبّته كأبليكيشن.

## ✨ Features

- ➕ Add, edit, and delete expenses with 9 categories
- 📊 Monthly summary + spending-by-category breakdown
- 📈 Monthly spending bar chart (tap a bar to filter that month)
- 🐷 Monthly budget with an over-budget / near-limit alert
- 💱 Currency picker (SAR, EGP, AED, KWD, QAR, USD, EUR, GBP)
- 🔍 Search and filter by month and category
- 🌐 Arabic / English toggle with full RTL ↔ LTR support
- 🌙 Dark / light theme
- 📥 Export to CSV (UTF-8 BOM, opens correctly in Excel with Arabic)
- 📱 Installable PWA — add to your home screen and use it like a native app
- 💾 Persists in `localStorage` — your data stays on your device

## 🛠️ Tech stack

- [Next.js 16](https://nextjs.org/) (App Router, Turbopack)
- React + TypeScript
- Tailwind CSS v3 + [shadcn/ui](https://ui.shadcn.com/)
- [lucide-react](https://lucide.dev/) icons
- [next-themes](https://github.com/pacocoursey/next-themes)

## 🚀 Getting started

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

## 📦 Build

```bash
npm run build
npm run start
```

## 📲 Install as an app (PWA)

1. Open the [live demo](https://expense-tracker-zeta-two-44.vercel.app/) in Chrome (Android) or Safari (iOS).
2. Open the browser menu → **Add to Home Screen**.
3. Launch it from your home screen — it opens full-screen, with its own icon, and works offline.

## ☁️ Deploy your own

Push the repo to GitHub and import it on [Vercel](https://vercel.com/new) — it auto-detects Next.js, no configuration needed. Every push to `master` redeploys automatically.

## License

MIT
