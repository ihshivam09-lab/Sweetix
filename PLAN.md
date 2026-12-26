# SWEETIX — Master Architecture Blueprint (`PLAN.md`)

**Brand:** SWEETIX Chocolatier — *"Your Name. Your Chocolate. Your Moment."*
**Stack:** React 19 + Vite 8 + Tailwind CSS v4 (SPA) · Firebase Auth (`sweetix-b3b49`) & Hosting · Supabase (`irntsgvdoczcogovlilz`) Postgres, RLS, Storage & Deno Edge Functions · Google Maps JS SDK (`@vis.gl/react-google-maps`) · Resend Email · Telegram Bot Alerts (`-1005881955639`).

---

## 1. Customer Storefront & Visual System
- **Palette:** Deep Cocoa (`#24130F`), Dark Chocolate (`#38221D`), Cocoa Brown (`#704638`), Champagne Gold (`#C6A16B`), Warm Cream (`#FFF8EF`), Pure White (`#FFFFFF`).
- **Typography:** *Playfair Display* / *Cormorant Garamond* (luxury serif headings & embossed previews) + *Plus Jakarta Sans* (clean UI & pricing).
- **Navigation:** Responsive desktop header (`Home`, `Shop`, `Customize`, `Rewards`, `Leaderboard`, `My Orders`, `Account`, Cart drawer) + sticky mobile bottom navigation (`Home`, `Shop`, `Customize`, `Rewards`, `Account`).
- **Guest-First UX:** Visitors browse all products, watch product videos, customize chocolates, and manage their guest Cart (`localStorage`) without any login popup. Login is triggered only when proceeding to checkout or accessing `My Orders`.

## 2. Authentication, Re-Login Sync & One-Time Delivery Address
- **Firebase Auth (`src/lib/firebase.js`):** Email/Password (with email verification) + Google Sign-In (`signInWithPopup`), paired with Supabase third-party JWT sync via `accessToken`.
- **Deleted-User Re-Login Resilience (`src/context/SweetixContext.jsx`):**
  - `syncCustomerProfile` checks `public.customer_profiles` by `firebase_uid` and lowercase `email`. If missing (new user or previously deleted account logging back in), it inserts a fresh row (`reward_points: 0`, `is_admin: false`, `last_login_at`). If present, it preserves saved phone, address, points, and admin role.
  - `deleteUserAccount` invokes `delete-user-account` Edge Function, deletes the Firebase user, and calls `clearDeliveryCookie` + clears `localStorage`.
- **One-Time Delivery Address (`src/components/ContactLocationModal.jsx`, `src/utils/deliveryCookie.ts`):**
  - New users (missing `+91` phone or delivery address) are prompted once right after login via `Set Up Your Delivery Details` and saved to `public.customer_profiles` + email-bound cookie (`sweetix_delivery_<email>`).
  - Checkout (`src/components/CartDrawer.jsx`) renders a read-only **Delivering To** summary card with zero address/phone input fields.
  - Address edits are permitted exclusively in **Profile → Settings** (`src/components/account/ProfileSettingsView.jsx`).

## 3. Product Media Isolation, Single-Source Pricing & Customization
- **Media Isolation (`src/components/ProductModal.jsx`, `src/data/sweetixData.js`):** Each product renders strictly its own `image`, `galleryImages`, and `videoUrl` (natural aspect/16:9 widescreen player with audio enabled by default).
- **Single-Source Pricing:** Live prices come from `public.products.price` + `store_settings.box_cover_addon_price` (`₹100`).
- **Customization (`src/components/CustomizeScreen.jsx`):** Direct chocolate engraving only on `can_engrave_chocolate = true` products; complimentary Greeting Letter (`greeting-letters` private bucket) and optional `+₹100` Custom Box Cover (`box-covers` private bucket) available on all products with live upload progress.

## 4. Orders, Policies, Rewards & Leaderboard
- **Prepaid Only:** Cash on Delivery (COD) is disabled in both Checkout UI and `prepare_and_guard_customer_order()` Postgres trigger.
- **Post-Order Actions (`src/components/OrdersHubScreen.jsx`):**
  - **Active Orders (`status_step < 5`):** `⚡ Request Fast Order` modal (optional future delivery date + occasion tag) via `request_fast_order` RPC + Telegram priority alert.
  - **Delivered Orders (`status_step = 5`):** `Report Broken / Melted (50% Cashback)` modal (48-hour unboxing video upload to private `damage-claims` bucket) via `submit_damage_claim` RPC + Telegram alert, plus `Write a Review (+15 Bonus Points)` strictly gated on delivered orders.
- **Legal Charter (`src/components/LegalScreen.jsx`):** Future-proof dynamic engraving clause + **No Return Policy & 50% Damage/Melt Cashback Guarantee (48 Hours)**.
- **Rewards & Referrals (`src/components/RewardsScreen.jsx`, `src/components/LeaderboardScreen.jsx`):** `15 pts per ₹100` spent (`300 pts = ₹50 off`, `500 pts = ₹100 off`), `+100 pts` referral bonus strictly once when referred friend's order is `>= ₹499`, and real-time public `leaderboard`.

## 5. Admin Panel, Notifications, SEO & Hardening
- **Admin Panel (`src/components/AdminScreen.jsx`):** Order lifecycle updates, Fast Order & 50% Cashback Claim inspection (signed unboxing video links), private letter/cover viewer, product & `product-media` video manager.
- **Notifications (`supabase/functions/send-order-notification`):** Resend branded HTML emails + Telegram Live Orders group slips (`sendMessage` + `sendPhoto`).
- **SEO & Social Previews (`src/components/SEO.tsx`, `index.html`, `public/robots.txt`, `public/sitemap.xml`, `public/og-image.png`):** Canonical `https://sweetix.in` SEO config + `1200×630` static Open Graph & Twitter preview card in `index.html`.
- **Security & Anti-Cloning:** `ECC` AgentShield rules (`.agent/rules/sweetix-ecc-workflow.md`, `.gemini/GEMINI.md`), 19/19 Supabase RLS tables, and `blaVitePlugin` (`bla-agents/bundler`, VLQ v3 honey source maps) in `vite.config.js`.

## 6. Remaining Launch Roadmap
1. Integrate live online payment gateway (Razorpay / UPI signature verification via Edge Function) in a dedicated pass.
2. Connect custom domain (`sweetix.in`) to Firebase Hosting and verify Resend custom sender domain.
3. Run `npm run build` and `firebase deploy` for production release.
