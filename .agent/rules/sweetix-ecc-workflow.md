# SWEETIX — ECC Workflow & Security Harness (Antigravity IDE)

Adapted from `affaan-m/ECC` for Google Antigravity IDE and SWEETIX's User Panel architecture.

## Mandatory 4-Stage Loop
1. **Plan:** Define the minimal set of files, database migrations, and edge cases before editing.
2. **Implement:** Keep components focused, reuse `SweetixContext`, use immutable state updates, and preserve existing User Panel UX.
3. **Security & RLS Check (AgentShield):**
   - Zero hardcoded secrets in `src/`, `public/`, or `index.html` (`SUPABASE_SERVICE_ROLE_KEY`, `TELEGRAM_BOT_TOKEN`, `RESEND_API_KEY`, `VITE_*` keys live only in `.env.local` or Supabase Secrets).
   - Every Supabase table must have Row Level Security (`RLS`) enabled with user-scoped policies (`firebase_uid = auth.jwt() ->> 'sub'`).
   - Validate all user inputs at boundaries (`+91` phone, 6-digit pincode, file types/sizes, coupon/points server-side triggers).
   - Never expose raw developer errors, stack traces, or `.env` instructions to customers.
4. **Build & User-Flow Verification:**
   - Run `npm run lint` (`0` errors) and `npm run build` (`blaVitePlugin` hardened `dist/`).
   - Verify affected User Panel flows and mobile responsiveness (`375px`–`1440px`).
