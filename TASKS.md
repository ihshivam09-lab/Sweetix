# SWEETIX — Project Task Checklist (`TASKS.md`)

## Completed (`[x]`)
- [x] Luxury Cocoa & Champagne Gold storefront UI (`Home`, `Shop`, `Customize`, `Rewards`, `Leaderboard`, `My Orders`, `Account`, `Legal`)
- [x] Guest-first browsing, video playback, customization, and persistent guest Cart (`localStorage`)
- [x] Firebase Auth (`sweetix-b3b49`) Email/Password + Google Sign-In with Supabase third-party JWT sync
- [x] Deleted-user re-login auto-upsert in `public.customer_profiles` + tamper-proof `protect_customer_profile_privileged_cols()` trigger + `clearDeliveryCookie` on delete
- [x] One-time post-login `Set Up Your Delivery Details` modal (`ContactLocationModal.jsx`) + email-bound cookie (`src/utils/deliveryCookie.ts`)
- [x] Address edits restricted to **Profile → Settings** (`ProfileSettingsView.jsx`); zero address forms in Checkout (`CartDrawer.jsx`)
- [x] Strict per-product media isolation (`public.products.gallery_images` + `ProductModal.jsx`) & natural aspect video player with audio
- [x] Single-source-of-truth live pricing from `public.products` and `store_settings.box_cover_addon_price`
- [x] Cash on Delivery (COD) removed from Checkout UI and `prepare_and_guard_customer_order()` trigger
- [x] **Request Fast Order** (`request_fast_order` RPC) & **50% Cashback Damage/Melt Claim** (`submit_damage_claim` RPC + private `damage-claims` bucket) in `My Orders` and `/admin`
- [x] Verified delivery-only buyer reviews (`product_reviews` RLS + `+15 pts` trigger)
- [x] Loyalty engine (`15 pts / ₹100`, `300 pts = ₹50 off`, `500 pts = ₹100 off`, `+100 pts` referral on `₹499+` order) & real-time `leaderboard`
- [x] Dynamic **Terms & Conditions** + **No Return Policy & 50% Damage/Melt Cashback Guarantee (48 Hours)** in `LegalScreen.jsx`
- [x] `send-order-notification` Edge Function (v15) with Resend HTML emails + Telegram Live Orders alerts & `sendPhoto` media pushes
- [x] SEO (`SEO.tsx`, `robots.txt`, `sitemap.xml`) + `1200×630` Open Graph / Twitter static preview (`index.html`, `public/og-image.png`) + `firebase.json` security & cache headers
- [x] `affaan-m/ECC` workflow & AgentShield rules (`.agent/rules/sweetix-ecc-workflow.md`, `.gemini/GEMINI.md`)
- [x] `qybaihe/bla` (`bla-agents@3.10.16`) Vite build hardening (`blaVitePlugin`, VLQ v3 honey source maps)
- [x] `cure53/DOMPurify` XSS sanitization (`src/utils/sanitize.ts`) on all user-generated inputs + Firebase App Check hook (`src/lib/firebase.js`)
- [x] `public.promo_codes` table + `/admin` Promo Codes tab + Checkout promo input + `validate_sweetix_coupon()`
- [x] Live courier tracking (`courier_name`, `tracking_number`, `tracking_url`) in `/admin` and `My Orders`
- [x] 6-digit Indian Pincode estimator, Insulated Cold-Pack badge, Ingredients/Allergens/Storage (`18°C–22°C`) & configurable FSSAI accordion, and WhatsApp Concierge footer link
- [x] Flipkart-style Shop quick filters (`Customizable / Engraving`, `Under ₹999`, `Bestsellers`) + sorting (`Featured`, `Price: Low to High`, `Price: High to Low`, `Top Rated`)
- [x] Strict storage bucket MIME/size locks (`10MB` images, `50MB` videos) + distributed Edge Function rate limits (`edge_rate_limits`)

## Remaining Before Production Launch (`[ ]`)
- [ ] Integrate live Razorpay / UPI payment gateway + server-side signature verification Edge Function (dedicated pass)
- [ ] Connect custom domain (`sweetix.in`) to Firebase Hosting and verify DNS/SSL
- [ ] Verify Resend custom sender domain (`noreply@sweetix.in`) and set `SENDER_EMAIL` secret in Supabase
- [ ] Run final `npm run build` and `firebase deploy`
- [ ] Add verified FSSAI registration number & GSTIN to footer/receipts once issued
