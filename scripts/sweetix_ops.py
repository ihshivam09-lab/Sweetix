#!/usr/bin/env python3
"""
SWEETIX Operations Automation Suite
Usage:
  python scripts/sweetix_ops.py --check
  python scripts/sweetix_ops.py --telegram-test
  python scripts/sweetix_ops.py --export
"""

import argparse
import csv
import datetime as dt
import json
import os
import sys
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def load_env_files():
    env = dict(os.environ)
    for fname in (".env", ".env.local"):
        fpath = ROOT / fname
        if not fpath.exists():
            continue
        for raw_line in fpath.read_text(encoding="utf-8").splitlines():
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            k = k.strip()
            v = v.strip().strip('"').strip("'")
            if k and (k not in env or not env[k]):
                env[k] = v
    return env


def http_json(url, method="GET", headers=None, payload=None, timeout=12):
    hdrs = dict(headers or {})
    data = None
    if payload is not None:
        data = json.dumps(payload).encode("utf-8")
        hdrs.setdefault("Content-Type", "application/json")
    req = urllib.request.Request(url, data=data, headers=hdrs, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            raw = resp.read().decode("utf-8")
            return resp.status, json.loads(raw) if raw else {}
    except urllib.error.HTTPError as e:
        raw = e.read().decode("utf-8", errors="ignore")
        try:
            return e.code, json.loads(raw)
        except Exception:
            return e.code, {"error": raw}
    except Exception as e:
        return 0, {"error": str(e)}


def fetch_supabase_table(env, table, select="*", order="created_at.desc", limit=500):
    sb_url = env.get("VITE_SUPABASE_URL", "").rstrip("/")
    key = env.get("SUPABASE_SERVICE_ROLE_KEY") or env.get("VITE_SUPABASE_ANON_KEY", "")
    if not sb_url or not key:
        return None, "Missing VITE_SUPABASE_URL or Supabase key in .env / .env.local"
    url = f"{sb_url}/rest/v1/{table}?select={select}&order={order}&limit={limit}"
    status, data = http_json(
        url,
        headers={
            "apikey": key,
            "Authorization": f"Bearer {key}",
        },
    )
    if status >= 200 and status < 300 and isinstance(data, list):
        return data, None
    return None, f"HTTP {status}: {data}"


def run_check(env):
    print("=== SWEETIX FULL HEALTH & RECEIPT RECONCILIATION AUDIT ===")
    sb_url = env.get("VITE_SUPABASE_URL", "")
    rzp_id = env.get("RAZORPAY_KEY_ID", "")
    rzp_sec = env.get("RAZORPAY_KEY_SECRET", "")
    tg_tok = env.get("TELEGRAM_BOT_TOKEN", "")
    tg_cid = env.get("TELEGRAM_CHAT_ID", "")

    print(f"Supabase URL       : {sb_url or 'MISSING'}")
    print(f"Razorpay Key ID    : {rzp_id or 'MISSING'} ({'TEST' if rzp_id.startswith('rzp_test_') else 'LIVE/UNKNOWN'})")
    print(f"Razorpay Secret    : {'SET' if rzp_sec else 'MISSING'}")
    print(f"Local Telegram Env : {'SET' if (tg_tok and tg_cid) else 'Using Supabase Edge Secrets'}")

    orders, o_err = fetch_supabase_table(env, "customer_orders")
    payments, p_err = fetch_supabase_table(env, "razorpay_payments")
    profiles, pr_err = fetch_supabase_table(env, "customer_profiles")
    fast_reqs, f_err = fetch_supabase_table(env, "fast_order_requests")

    if o_err:
        print(f"[WARN] customer_orders: {o_err}")
        orders = []
    if p_err:
        print(f"[WARN] razorpay_payments: {p_err}")
        payments = []
    if pr_err:
        print(f"[WARN] customer_profiles: {pr_err}")
        profiles = []
    if f_err:
        print(f"[WARN] fast_order_requests: {f_err}")
        fast_reqs = []

    pay_by_id = {p.get("razorpay_payment_id"): p for p in payments if p.get("razorpay_payment_id")}
    mismatches = 0
    for o in orders:
        sub = float(o.get("subtotal_price") or 0)
        deliv = float(o.get("delivery_charge") or 0)
        r_disc = float(o.get("reward_discount") or 0)
        c_disc = float(o.get("coupon_discount") or 0)
        total = float(o.get("total_price") or 0)
        expected = max(1.0, round(sub + deliv - r_disc - c_disc, 2))
        if abs(expected - total) > 0.01:
            mismatches += 1
            print(f"[MISMATCH] Order {o.get('order_number')}: expected ₹{expected}, DB total ₹{total}")
        pid = o.get("razorpay_payment_id")
        if pid and pid in pay_by_id:
            paid_amt = float(pay_by_id[pid].get("amount_inr") or 0)
            if abs(paid_amt - total) > 0.01:
                mismatches += 1
                print(f"[MISMATCH] Order {o.get('order_number')}: Razorpay ₹{paid_amt} != DB ₹{total}")

    complete_profiles = sum(1 for p in profiles if p.get("profile_completed"))
    with_ip = sum(1 for p in profiles if p.get("ip_address") or p.get("last_ip_address"))

    print(f"Orders Audited     : {len(orders)} | Math/Payment Mismatches: {mismatches}")
    print(f"Profiles Audited   : {len(profiles)} | Completed: {complete_profiles} | With IP: {with_ip}")
    print(f"Fast Requests      : {len(fast_reqs)}")
    print("Audit status: PASS" if mismatches == 0 else f"Audit status: {mismatches} MISMATCH(ES)")
    return 0 if mismatches == 0 else 1


def run_telegram_test(env):
    orders, _ = fetch_supabase_table(env, "customer_orders", limit=100)
    fast_reqs, _ = fetch_supabase_table(env, "fast_order_requests", limit=100)
    today_str = dt.datetime.now().strftime("%Y-%m-%d")
    today_orders = [o for o in (orders or []) if str(o.get("created_at") or "").startswith(today_str)]
    msg = (
        f"SWEETIX OPS HEALTH CHECK ({today_str})\n"
        f"Total Orders: {len(orders or [])} (Today: {len(today_orders)})\n"
        f"Fast Order Requests: {len(fast_reqs or [])}"
    )

    tg_tok = env.get("TELEGRAM_BOT_TOKEN", "").strip()
    tg_cid = env.get("TELEGRAM_CHAT_ID", "").strip()
    if tg_tok and tg_cid:
        st, res = http_json(
            f"https://api.telegram.org/bot{tg_tok}/sendMessage",
            method="POST",
            payload={"chat_id": tg_cid, "text": msg},
        )
        print("Direct Telegram API:", st, res)
        return 0 if st == 200 else 1

    sb_url = env.get("VITE_SUPABASE_URL", "").rstrip("/")
    anon = env.get("VITE_SUPABASE_ANON_KEY", "")
    st, res = http_json(
        f"{sb_url}/functions/v1/send-telegram-notification",
        method="POST",
        headers={"apikey": anon, "Authorization": f"Bearer {anon}"},
        payload={
            "type": "SUPPORT_MESSAGE",
            "ticket_number": "OPS-HEALTH",
            "order_number": "Daily Summary",
            "issue_type": "Python Ops Verification",
            "customer_name": "SWEETIX Ops Bot",
            "phone_number": "+91",
            "customer_email": "sweetix.care@gmail.com",
            "message": msg,
        },
    )
    print("Supabase send-telegram-notification:", st, res)
    return 0 if (st >= 200 and st < 300) else 1


def run_export(env):
    exports_dir = ROOT / "exports"
    exports_dir.mkdir(exist_ok=True)
    datasets = [
        ("orders_report.csv", "customer_orders"),
        ("customers_report.csv", "customer_profiles"),
        ("fast_requests.csv", "fast_order_requests"),
    ]
    for filename, table in datasets:
        rows, err = fetch_supabase_table(env, table, limit=1000)
        if err:
            print(f"[WARN] Could not fetch {table}: {err}")
            rows = []
        out_path = exports_dir / filename
        if not rows:
            out_path.write_text("", encoding="utf-8")
            print(f"Exported 0 rows -> {out_path}")
            continue
        fieldnames = list(rows[0].keys())
        with out_path.open("w", newline="", encoding="utf-8") as f:
            writer = csv.DictWriter(f, fieldnames=fieldnames)
            writer.writeheader()
            for r in rows:
                flat = {k: json.dumps(v) if isinstance(v, (dict, list)) else v for k, v in r.items()}
                writer.writerow(flat)
        print(f"Exported {len(rows)} rows -> {out_path}")
    return 0


def main():
    parser = argparse.ArgumentParser(description="SWEETIX Operations Automation Suite")
    parser.add_argument("--check", action="store_true", help="Run full health & receipt reconciliation audit")
    parser.add_argument("--telegram-test", action="store_true", help="Send live store summary to Telegram Group")
    parser.add_argument("--export", action="store_true", help="Export CSV backups into exports/")
    args = parser.parse_args()

    env = load_env_files()
    if args.telegram_test:
        sys.exit(run_telegram_test(env))
    if args.export:
        sys.exit(run_export(env))
    sys.exit(run_check(env))


if __name__ == "__main__":
    main()
