# SWEETIX — Project Review Report (`PROJECT_REVIEW_REPORT.md`)

**Date:** 2026-12-20  
**Scope:** Full-codebase & Supabase (`irntsgvdoczcogovlilz`) User Panel + Build Hardening Audit (excluding payment gateway integration, reserved for a dedicated pass).

---

## 1. Summary of Built, Configured & Fixed Systems

### Frontend & User Panel (`src/`)
- **Storefront & Media Isolation:** All 7 seeded products in `public.products` have isolated `gallery_images` (`gallery_count = 1`) and `ProductModal.jsx` resets media/variant state on `selectedProduct?.id` changes with zero cross-product fallback images. Two products (`milk-chocolate-hearts-duo`, `grand-love-celebration-hamper`) serve natural-aspect video playback with audio enabled by default.
- **Single-Source Pricing:** Removed `PRODUCT_VARIANTS_MAP` price-delta overrides from `ProductModal.jsx`; `ProductModal.jsx`, `CustomizeScreen.jsx`, and `LegalScreen.jsx` read `public.products.price` and `store_settings.box_cover_addon_price` (`₹100`).
- **Guest-First Auth & Deleted-User Re-Login Sync:** Guests browse, watch videos, customize, and manage Cart freely. On Firebase sign-in/re-login, `syncCustomerProfile` upserts missing `customer_profiles` rows (`reward_points: 0`, `is_admin: false`) and updates `last_login_at` without overwriting existing phone, address, points, or admin flags. `deleteUserAccount` clears `localStorage` and `clearDeliveryCookie`.
- **One-Time Address & Clean Checkout:** `ContactLocationModal.jsx` collects phone + delivery address once after login for new accounts and saves to `public.customer_profiles` + `sweetix_delivery_<email>` cookie (`src/utils/deliveryCookie.ts`). `CartDrawer.jsx` renders a read-only **Delivering To** summary card with zero address forms and no COD option. Address edits live exclusively in `ProfileSettingsView.jsx`.
- **Post-Order Hub (`OrdersHubScreen.jsx`):** Active orders (`status_step < 5`) expose **Request Fast Order** (`request_fast_order` RPC); delivered orders (`status_step === 5`) expose **Report Broken / Melted (50% Cashback)** (`submit_damage_claim` RPC, private `damage-claims` bucket) and **Write a Review (+15 Bonus Points)**.
- **Legal & Compliance (`LegalScreen.jsx`):** Future-proof dynamic engraving clause + **No Return Policy & 50% Damage/Melt Cashback Guarantee (48 Hours)** across Terms & Refund Summary.

### Supabase Backend (`irntsgvdoczcogovlilz`)
- **Row Level Security:** `19/19` public tables have `rowsecurity = true`. `protect_customer_profile_privileged_cols()` trigger prevents client-side tampering with `is_admin` and `reward_points`.
- **Storage Buckets:** 3 private buckets (`box-covers`, `greeting-letters`, `damage-claims`) + 3 public-read buckets (`product-images`, `product-media`, `store-banners`).
- **Edge Functions (`ACTIVE`):** `capture-client-meta` (v1), `delete-user-account` (v1), `send-order-notification` (v15 — Resend HTML emails + Telegram Live Orders `sendMessage` & `sendPhoto`).

### Workflow, Security & Anti-Cloning
- **ECC & Anti-Hack Security:** `.agent/rules/sweetix-ecc-workflow.md` and `.gemini/GEMINI.md` installed; AgentShield secret/XSS scan returned **0 matches**. `cure53/DOMPurify` (`src/utils/sanitize.ts`) sanitizes all user inputs, `edge_rate_limits` rate-limits `send-order-notification` (v16) and `delete-user-account` (v2), `protect_users_privileged_cols()` / `protect_customer_profile_privileged_cols()` lock privileged columns, `box-covers`/`greeting-letters`/`damage-claims` enforce strict MIME/size limits, and Firebase App Check hook is wired in `src/lib/firebase.js`.
- **D2C E-Commerce Upgrades:** Added `ShopScreen` quick filters (`Customizable / Engraving`, `Under ₹999`, `Bestsellers`) + sorting, 6-digit Pincode estimator, Insulated Gel-Pack badge, Ingredients/Allergens/Storage (`18°C–22°C`) & FSSAI accordion, `public.promo_codes` + `/admin` Promo Codes tab, and live courier tracking (`courier_name`, `tracking_number`, `tracking_url`) in `/admin` and `My Orders`.
- **BLA Build Hardening:** `bla-agents@3.10.16` configured in `vite.config.js` (`blaVitePlugin` with `intensity: 'balanced'`, `honeySourceMap: true`, `exclude: /vendor-/i`). *(Note: `intensity: 'bankrupt'` exceeded Node's 2 GB heap on Babel AST generation, so `'balanced'` + vendor chunk splitting is used for reliable builds.)*

---

## 2. Observations & Edge Cases Noted During Audit
1. **Static OG Tags vs. Canonical Domain (`index.html` vs. `SEO.tsx`):** `index.html` currently holds static `https://sweetix-b3b49.web.app` Open Graph tags for the Firebase Hosting preview link, while `SEO.tsx` defaults to `https://sweetix.in` (and uses `window.location.origin` at runtime). Once `sweetix.in` DNS is live, update the static OG URLs in `index.html` to `https://sweetix.in/` if desired.
2. **Pre-existing ESLint Warnings (`13` warnings, `0` errors):** `oxlint` reports 13 non-blocking React Compiler / Fast Refresh warnings (e.g., `set-state-in-effect` and `only-export-components`), with **0 errors**.
3. **BLA `verify:bla` Partial Pass (`15/100`):** Achieves **18.2× token amplification / 335× call-graph expansion** on app chunks; Electron IPC and opt-in `selfSeal`/`sidecarEntangle` checks remain inactive/N/A for a browser SPA.
4. **Payment Gateway:** Checkout currently records prepaid/UPI intent without a live payment gateway popup; Razorpay/UPI signature verification is intentionally deferred to a dedicated pass.
