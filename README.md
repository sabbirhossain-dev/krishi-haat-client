# KrishiHaat — Farm-to-Home Harvest Pre-Order Platform (Frontend)

**KrishiHaat** is a full-stack, role-based platform where verified Bangladeshi farmer groups (Operators) sell upcoming harvests directly to city buyers before they are picked.

## Live Demo
- **Live URL:** `https://krishi-haat-frontend.vercel.app`
- **Backend API URL:** `https://krishi-haat-backend.vercel.app`

## Key Features
- **3 Role-Based Dashboards:** Buyer (`user`), Farmer Group (`operator`), and Platform `admin` with reload-safe route protection.
- **Server-Side Search, Filter, Sort & Pagination:** MongoDB-powered filtering and 9-per-page pagination on `/batches` synced with URL query params.
- **Stripe Checkout Integration:** Server-calculated BDT totals, server-side session verification, and atomic conditional stock updates to prevent overselling.
- **Gemini AI Features:** Buyer Harvest Assistant (`/ai-assistant`) + Operator AI Batch Description Writer using live MongoDB inventory.
- **Printable PDF Invoice:** Buyers can view and print/save PDF invoices for paid orders.
- **Dark / Light Mode & Bangla / English Toggle:** Full theme switching and bilingual public UI.

## Test Credentials (Seed Data)
- **Admin:** `admin@krishihaat.com` / `Admin123`
- **Verified Operator:** `rahim.farm@krishihaat.com` / `Operator123`
- **Buyer (User):** `buyer@krishihaat.com` / `Buyer123`

## Environment Variables (`.env.local`)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:5000
NEXT_PUBLIC_IMGBB_API_KEY=your_imgbb_api_key
```

## Installed Packages
`next`, `react`, `react-dom`, `better-auth`, `framer-motion`, `lucide-react`, `sonner`, `recharts`, `next-themes`, `clsx`, `tailwind-merge`, `class-variance-authority`, `tailwindcss`, `@tailwindcss/postcss`, `typescript`
