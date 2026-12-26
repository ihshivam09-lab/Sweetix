-- Run this in Supabase Dashboard -> SQL Editor (Project: irntsgvdoczcogovlilz)
-- Wipes all user & test transaction data while preserving product catalog & schema.

TRUNCATE TABLE
  public.customer_orders,
  public.razorpay_payments,
  public.reward_coupons,
  public.wishlist_items,
  public.custom_designs,
  public.support_tickets,
  public.customer_addresses,
  public.customer_profiles
RESTART IDENTITY CASCADE;

-- Optional tables (safe if present)
DO $$
BEGIN
  IF to_regclass('public.custom_requests') IS NOT NULL THEN
    TRUNCATE TABLE public.custom_requests RESTART IDENTITY CASCADE;
  END IF;
  IF to_regclass('public.points_history') IS NOT NULL THEN
    TRUNCATE TABLE public.points_history RESTART IDENTITY CASCADE;
  END IF;
  IF to_regclass('public.reward_transactions') IS NOT NULL THEN
    TRUNCATE TABLE public.reward_transactions RESTART IDENTITY CASCADE;
  END IF;
  IF to_regclass('public.fast_order_requests') IS NOT NULL THEN
    TRUNCATE TABLE public.fast_order_requests RESTART IDENTITY CASCADE;
  END IF;
END $$;
