# 🌸 Raksha's Wedding Funds Management PWA (विवाह बजट)

> A modern, mobile-first Progressive Web App (PWA) designed for seamless Indian wedding budget management, cash advance tracking, family ledger reconciliation, and ceremony-wise expenses.

[![Next.js](https://img.shields.io/badge/Next.js-16.4-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3-blue?logo=react)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.0-38bdf8?logo=tailwindcss)](https://tailwindcss.com/)
[![SQLite](https://img.shields.io/badge/SQLite-WAL%20Mode-003B57?logo=sqlite)](https://www.sqlite.org/)
[![PWA](https://img.shields.io/badge/PWA-Installable-purple)](https://web.dev/progressive-web-apps/)

---

## 🎯 The Real-World Wedding Workflow

During an Indian wedding, cash moves fast across multiple family members. This PWA puts **Om in complete control as the Single Master Manager**:

```
                  ┌──────────────────────────────┐
                  │ Overall Budget: ₹25,00,000  │
                  │     (Configurable by Om)     │
                  └──────────────┬───────────────┘
                                 │
         ┌───────────────────────┴───────────────────────┐
         ▼                                               ▼
┌──────────────────────────────┐             ┌──────────────────────────────┐
│  Family Cash Advances        │             │  Ceremonies & Programs       │
│  • Dad gives ₹1L to Om       │             │  • Haldi Ceremony            │
│  • Dad gives ₹50k to Mama Ji │             │  • Mehendi Ceremony          │
│  • Dad gives ₹20k to Cousin  │             │  • Sangeet & DJ Night        │
└──────────────┬───────────────┘             │  • Wedding Mandap Ceremony   │
               │                             │  • Reception Dinner          │
               │                             │  • Catering & Sweets         │
               │                             └──────────────┬───────────────┘
               ▼                                            ▼
      ┌────────────────────────────────────────────────────────────┐
      │               Expense Logged by Om (5 Seconds)             │
      │   e.g. ₹15,000 for Haldi Flowers (Paid by Om in Cash)      │
      └────────────────────────────┬───────────────────────────────┘
                                   │
              ┌────────────────────┴────────────────────┐
              ▼                                         ▼
  [ Om's Pocket Balance ]                    [ Wedding Master Budget ]
  Drops: ₹1,00,000 ➔ ₹85,000                 Remaining: Drops by ₹15,000
```

---

## ✨ Key Features

1. **Configurable Overall Budget:**
   * Default ₹25,00,000 (can be updated to ₹20L, ₹30L, or any custom amount in Settings with 1 tap).
   * Live budget progress bar, total spent, and safe remaining balance.

2. **Dynamic Person / Family Wallets:**
   * Add any number of people (*Om, Dad, Mama Ji, Cousin Rohit, Aunt, Friend*).
   * **Give Advance:** Track cash handed out (*e.g. Dad ➔ Om: ₹1,00,000*).
   * **Individual Passbook:** Tap any person's card to view their complete statement of cash received, spent, and remaining in pocket.
   * **1-Tap Settlement:** When a person returns leftover cash, record it and close the ledger.

3. **Ceremony / Program Breakdown:**
   * Pre-configured with Haldi, Mehendi, Sangeet, Mandap, Reception, Catering, Outfits, Photography, and Misc.
   * Add custom ceremonies anytime.
   * Compare estimated budget vs actual expenses per function.

4. **Fast 5-Second Mobile Expense Logging:**
   * Large amount input with quick preset buttons (+500, +2k, +5k, +10k).
   * Quick payment mode selection (Cash, UPI, Bank Transfer, Card).
   * Categorization (Decor, Food & Sweets, Transport, Tips & Shagun, Attire, Pooja items).

5. **Family WhatsApp Update Generator:**
   * With 1 tap, generate a formatted update with emojis.
   * Copy to clipboard or directly launch WhatsApp to post in the family group.

6. **Excel / CSV Export:**
   * Download a full transaction ledger CSV with 1 click for offline backup or printing.

7. **Progressive Web App (PWA):**
   * Works on iPhone, Android, and Desktop.
   * Full offline support via Service Worker caching.
   * Add to Home Screen prompt.

---

## 🚀 Getting Started

### 1. Clone & Install
```bash
git clone https://github.com/omshinde04/raksha-shinde.git
cd raksha-shinde
npm install
```

### 2. Run the Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) on your phone or browser.

### 3. Build for Production
```bash
npm run build
npm run start
```

---

## 📱 How to Install on Mobile

### Android (Chrome)
1. Open the app link in Google Chrome.
2. Tap the **"Install"** banner at the top, or tap the three dots `⋮` ➔ **"Add to Home screen"** / **"Install app"**.

### iPhone (Safari)
1. Open the app link in Safari.
2. Tap the **Share** button (box with an arrow pointing up).
3. Scroll down and tap **"Add to Home Screen"**.

---

## 📂 Project Structure

```
raksha-shinde/
├── data/                  # SQLite database (auto-created on launch)
├── public/                # PWA manifest, service worker, icons
│   ├── manifest.json
│   ├── sw.js
│   ├── icon-192.png
│   └── icon-512.png
├── src/
│   ├── app/
│   │   ├── api/           # Next.js Server Route Handlers
│   │   │   ├── stats/
│   │   │   ├── people/
│   │   │   ├── events/
│   │   │   ├── transactions/
│   │   │   ├── settings/
│   │   │   └── export/
│   │   ├── globals.css    # Tailwind CSS 4 styling
│   │   ├── layout.tsx     # Fonts, PWA viewport, metadata
│   │   └── page.tsx       # Main Single-Page PWA Dashboard
│   ├── components/        # Mobile-first interactive components
│   │   ├── DashboardView.tsx
│   │   ├── PeopleView.tsx
│   │   ├── EventsView.tsx
│   │   ├── TransactionsView.tsx
│   │   ├── AddExpenseModal.tsx
│   │   ├── GiveAdvanceModal.tsx
│   │   ├── SettleModal.tsx
│   │   ├── PersonPassbookModal.tsx
│   │   ├── AddPersonModal.tsx
│   │   ├── AddEventModal.tsx
│   │   ├── SettingsModal.tsx
│   │   ├── WhatsAppShareModal.tsx
│   │   ├── BottomNav.tsx
│   │   └── Navbar.tsx
│   └── lib/
│       ├── db.ts          # SQLite schema, queries, calculations
│       └── utils.ts       # Currency formatters & WhatsApp generator
```

---

*Made with love for Raksha's Wedding by Om Shinde.* 🌸💍
