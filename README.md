# مصاريفي · My Expenses

A clean, bilingual (Arabic / English) personal **expense tracker** built with Next.js. All data lives in your browser — no account, no backend.

تطبيق بسيط لتتبّع المصاريف الشخصية، يدعم العربية والإنجليزية. كل البيانات تُحفظ محليًا في متصفّحك — بدون تسجيل دخول وبدون خادم.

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

## License

MIT
