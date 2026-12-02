# JOVIT — E-Commerce Platform

A full-featured cosmetics e-commerce web application built with **Next.js 16 (App Router)**, **TypeScript**, **MongoDB (Mongoose)**, **NextAuth**, **Monnify** payments, **Cloudinary** image management, and **Resend** transactional email.

## Brand Identity

JOVIT uses a navy + orange color scheme:
- **Primary (navy):** `#1E3A8A`
- **Accent (orange):** `#F7931E`

## Tech Stack

| Concern | Technology |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) |
| Language | TypeScript |
| Styling | Tailwind CSS 3 |
| State | Zustand |
| Database | MongoDB + Mongoose |
| Auth | NextAuth v5 (credentials provider) + JWT |
| Payments | Monnify (webhook-driven) |
| Email | Resend |
| Images | Cloudinary |
| Carousel | Swiper / Embla |
| Charts | Recharts |
| Forms/Icons | lucide-react, react-icons |

## Environment Setup

1. Copy `.env.example` to `.env` and fill in all values.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the dev server (starts automatically in Bolt):
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   ```

### Required Environment Variables

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | JWT signing secret |
| `NEXTAUTH_SECRET` | NextAuth session secret |
| `ADMIN_REGISTRATION_SECRET` | Secret required for admin account creation |
| `RESEND_API_KEY` | Resend email API key |
| `RESEND_SENDER_EMAIL` | From-address for transactional emails |
| `MONNIFY_BASE_URL` | Monnify API base URL (sandbox or live) |
| `MONNIFY_API_KEY` / `MONNIFY_CLIENT_SECRET` / `MONNIFY_SECRET_KEY` | Monnify credentials |
| `MONNIFY_CONTRACT_CODE` | Monnify merchant contract code |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` / `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` | Cloudinary upload config |
| `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Cloudinary server-side credentials |
| `NEXT_PUBLIC_APP_URL` | Public app URL (used in email links) |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | (Optional) Google OAuth |

---

## Website Flow

### 1. Public Pages (no auth required)

| Route | Description |
|---|---|
| `/` | Homepage — welcome slider, featured products, categories, brands, trending beauty, promo ad, latest products |
| `/products` | All products with filters (category, brand, price, search) |
| `/products/[slug]` | Single product detail with images, variants, add-to-cart, wishlist |
| `/category/[slug]` | Products filtered by category |
| `/brand/[slug]` | Products filtered by brand |
| `/checkout` | Guest + logged-in checkout — shipping address, order summary, Monnify payment init |
| `/checkout/success` | Post-payment confirmation page (reads transaction ref from URL) |
| `/about` | About JOVIT |
| `/help` | Help center / FAQ |
| `/shipping` | Shipping policy |
| `/returns` | Returns & refund policy |
| `/terms` | Terms of service |
| `/privacy` | Privacy policy |

**Cart** is a slide-out drawer (Zustand store) available on every public page. **Wishlist** is similarly state-managed and synced to the backend for logged-in users.

### 2. Authentication

| Route | Description |
|---|---|
| `/auth/login` | User login (email + password via NextAuth credentials provider) |
| `/auth/admin/login` | Admin login |
| `/auth/admin/register` | Admin registration (requires `ADMIN_REGISTRATION_SECRET`) |

Auth APIs under `/api/auth/*` handle login, register, verify-email, forgot-password, reset-password, and delete-account. JWT is used for email verification and password reset tokens.

### 3. User Dashboard (auth required)

| Route | Description |
|---|---|
| `/dashboard` | Overview — recent orders, quick links |
| `/dashboard/orders` | Order history with status, tracking, and order details |
| `/dashboard/profile` | Personal details, saved addresses, payment methods |
| `/dashboard/wishlist` | Saved wishlist items |
| `/dashboard/ticket` | Support tickets — create and view tickets, send/receive messages |

User APIs under `/api/user/*` cover profile, addresses, payment-methods, orders, wishlist, and tickets.

### 4. Admin Dashboard (admin auth required)

| Route | Description |
|---|---|
| `/admin` | Admin overview — stats, recent activity |
| `/admin/products` | Product CRUD (create, edit, delete, list) |
| `/admin/products/bulk` | Bulk product upload via Excel |
| `/admin/categories` | Category CRUD |
| `/admin/orders` | Order management — view, update status, tracking |
| `/admin/users` | User management — view, edit, delete |
| `/admin/payments` | Payment records — verify, view transactions |
| `/admin/tickets` | Support ticket management — respond, close |

Admin APIs under `/api/admin/*` mirror these capabilities.

### 5. Payment Flow (Monnify)

1. User completes checkout → `/api/payments/monnify/init` initializes a Monnify transaction and returns a payment link.
2. User pays on Monnify's hosted checkout.
3. Monnify sends a webhook to `/api/webhooks/monnify`:
   - Verifies the webhook signature.
   - Finds the order by `transactionRef`.
   - Marks `payment.status = "paid"`, sets `paidAt` and `amountPaid`.
   - Moves `order.status` to `processing`.
   - **Sends an order confirmation email** to the customer via Resend (order number, items, total, shipping address, track-order link).
4. User is redirected to `/checkout/success` with the transaction reference.
5. Order is visible in `/dashboard/orders` and admin `/admin/orders`.

### 6. API Documentation

Swagger UI is available at `/api-doc` (powered by `next-swagger-doc`).

---

## Project Structure

```
app/
├── (public pages)        page.tsx, about/, help/, shipping/, returns/, terms/, privacy/
├── products/             products listing + [slug] detail
├── category/[slug]/      category-filtered products
├── brand/[slug]/         brand-filtered products
├── checkout/             checkout + success
├── auth/                 user + admin login/register
├── dashboard/            user dashboard (orders, profile, wishlist, ticket)
├── admin/                admin dashboard (products, categories, orders, users, payments, tickets)
├── api/                  API routes (admin, auth, user, payments, webhooks, etc.)
├── components/           shared components (Homepage/, AdminOrders/, AdminProducts/, etc.)
├── lib/                  auth, db, resend, logger, swagger, utils, generateSku
├── models/               Mongoose models (User, Item, Order, Cart, Category, Ticket)
├── store/                Zustand stores (auth, cart, checkout, item, theme, adminTicket)
├── hooks/                useCart, useWishlist, useScrollToTop
└── types/                shared TypeScript types
```

## Notes

- All API routes use `export const dynamic = 'force-dynamic'` to prevent build-time DB evaluation.
- `app/lib/db.ts` lazily checks `MONGODB_URI` inside `connectDB()` (not at module load) so builds succeed without a live DB.
- `app/lib/resend.ts` lazily instantiates the Resend client so builds succeed without `RESEND_API_KEY`.
- RLS / data safety: all user-scoped APIs verify the authenticated user; admin APIs verify admin role.
