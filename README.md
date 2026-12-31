# 🌱 KrishiHaat — Farm-to-Home Harvest Pre-Order Platform (Frontend)

**KrishiHaat** is a full-stack, role-based agricultural pre-order platform built for Bangladesh. Verified farmer groups (**Operators**) publish upcoming seasonal harvest batches, city **Buyers** pre-order produce in kilograms with **Stripe Checkout**, and **Admins** manage master crops, operator verification, and platform analytics.

---

## 🔗 Live Links & Repositories
- **Live Website:** [https://krishi-haat-frontend.vercel.app](https://krishi-haat-frontend.vercel.app)
- **Live Backend API:** [https://krishi-haat-backend.vercel.app](https://krishi-haat-backend.vercel.app)
- **Client Repository:** [krishi-haat-client](https://github.com/sabbirhossain-dev/krishi-haat-client)
- **Server Repository:** [krishi-haat-server](https://github.com/sabbirhossain-dev/krishi-haat-server)

---

## ✨ Key Features
- **3 Role-Based Dashboards:**
  - **Buyer (`/dashboard/user`):** Overview stats, order tracking with status filters, payment history with one-click Transaction ID copy, and **Printable PDF Invoice** for paid orders.
  - **Operator (`/dashboard/operator`):** Verification-gated batch creation, edit/delete guards, fulfillment workflow (`open → dispatched → delivered` & `cancelled` with `refund_pending`), and per-batch buyer order manifests.
  - **Admin (`/dashboard/admin`):** MongoDB aggregation analytics + `Recharts` category revenue chart, full Crop CRUD, User management (Verify/Unverify, Edit, Delete), all-batches overview, and platform transactions.
- **Server-Side Search, Filter, Sort & Pagination (`/batches`):** URL-synced search, category/district filters, sorting (`price-asc`, `price-desc`, `harvest-asc`), and 9-per-page pagination powered by MongoDB.
- **Reload-Safe Authentication:** BetterAuth (Email/Password + Google OAuth) + JWT (`Authorization: Bearer <token>`) with cross-domain reload fallback.
- **Stripe Checkout Integration:** Server-calculated BDT totals, server-side session verification, and atomic conditional stock updates (`availableKg`) to prevent overselling.
- **Google Gemini AI Features:**
  - **Harvest Assistant (`/ai-assistant`):** Bilingual (English & Bangla) buyer chatbot recommending live open batches and active crops from MongoDB.
  - **AI Batch Description Writer:** Helps verified operators generate harvest descriptions on the Add Batch page.
- **UI & UX Polish:** Unique emerald-amber agricultural theme, **Dark / Light Mode**, **Bangla / English Language Toggle** across public pages & dashboards, Framer Motion animations, custom SVG favicon, and mobile-responsive card views.

---

## 🔐 Test Credentials (Seed Data)
| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@krishihaat.com` | `Admin123` |
| **Operator (Verified)** | `rahim.farm@krishihaat.com` | `Operator123` |
| **Buyer (User)** | `buyer@krishihaat.com` | `Buyer123` |

> **Stripe Test Card:** `4242 4242 4242 4242` (any future expiry date & 3-digit CVC)

---

## ⚙️ Local Setup
```bash
git clone https://github.com/sabbirhossain-dev/krishi-haat-client.git
cd krishi-haat-client
npm install
cp .env.example .env.local
npm run dev
```

### Environment Variables (`.env.local`)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:5000
NEXT_PUBLIC_IMGBB_API_KEY=your_imgbb_api_key
```

---

## 📦 Installed Packages
`next`, `react`, `react-dom`, `better-auth`, `framer-motion`, `lucide-react`, `sonner`, `recharts`, `next-themes`, `clsx`, `tailwind-merge`, `class-variance-authority`, `tailwindcss`, `@tailwindcss/postcss`, `typescript`
