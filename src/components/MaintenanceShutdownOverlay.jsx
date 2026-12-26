import { CheckCircle2, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import ShutdownMouseTrail from './ShutdownMouseTrail';

const SITE_STATUS_CACHE_KEY = 'sweetix_site_status_cache';

function readCachedStatus() {
  try {
    const raw = window.localStorage.getItem(SITE_STATUS_CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeCachedStatus(data) {
  try {
    if (data) {
      window.localStorage.setItem(SITE_STATUS_CACHE_KEY, JSON.stringify(data));
    }
  } catch {
    // ignore storage errors
  }
}

function computeRemaining(reopenAt) {
  if (!reopenAt) return null;
  const diff = new Date(reopenAt).getTime() - Date.now();
  if (diff <= 0) {
    return { expired: true, d: '00', h: '00', m: '00', s: '00' };
  }
  const sec = Math.floor(diff / 1000);
  const d = String(Math.floor(sec / 86400)).padStart(2, '0');
  const h = String(Math.floor((sec % 86400) / 3600)).padStart(2, '0');
  const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return { expired: false, d, h, m, s };
}

export default function MaintenanceShutdownOverlay({ children }) {
  const [status, setStatus] = useState(() => readCachedStatus());
  const [nowTick, setNowTick] = useState(0);
  const [contactValue, setContactValue] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [waitlistMsg, setWaitlistMsg] = useState('');
  const [waitlistError, setWaitlistError] = useState('');

  useEffect(() => {
    if (!supabase) {
      return undefined;
    }
    let active = true;

    const loadStatus = async () => {
      try {
        const { data, error } = await supabase
          .from('site_status')
          .select('*')
          .eq('id', 1)
          .maybeSingle();
        if (error) {
          console.warn('[SWEETIX] site_status check failed:', error.message);
        } else if (active && data) {
          setStatus(data);
          writeCachedStatus(data);
        }
      } catch (err) {
        console.warn('[SWEETIX] site_status network error:', err?.message || err);
      }
    };

    loadStatus();

    const channel = supabase
      .channel('sweetix-site-status-live')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'site_status' },
        (payload) => {
          if (payload.new) {
            setStatus(payload.new);
            writeCachedStatus(payload.new);
          }
        }
      )
      .subscribe();

    const pollId = window.setInterval(loadStatus, 5000);

    return () => {
      active = false;
      window.clearInterval(pollId);
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    if (!status?.is_shutdown) return undefined;
    const id = window.setInterval(() => setNowTick((t) => t + 1), 1000);
    return () => window.clearInterval(id);
  }, [status?.is_shutdown]);

  void nowTick;

  const rem = computeRemaining(status?.reopen_at);
  const isShutdownActive = Boolean(status?.is_shutdown) && !(rem && rem.expired);

  // If shutdown is active (including Frame 0 from cache), show Shutdown screen immediately;
  // otherwise render the storefront directly with zero splash or blank/dark loader.
  if (!isShutdownActive) {
    return children || null;
  }

  const tiles = [
    { label: 'DAYS', val: rem ? rem.d : '00' },
    { label: 'HOURS', val: rem ? rem.h : '00' },
    { label: 'MINUTES', val: rem ? rem.m : '00' },
    { label: 'SECONDS', val: rem ? rem.s : '00' },
  ];

  const handleJoinWaitlist = async (e) => {
    e.preventDefault();
    const raw = contactValue.trim();
    if (!raw) return;
    const isEmail = raw.includes('@');
    const contactType = isEmail ? 'email' : 'whatsapp';
    const normalized = isEmail ? raw.toLowerCase() : raw.replace(/\s+/g, '');
    if (!isEmail && normalized.replace(/\D/g, '').length < 10) {
      setWaitlistError('Please enter a valid 10-digit WhatsApp number or email address.');
      return;
    }
    setWaitlistError('');
    setSubmitting(true);
    try {
      const { error } = await supabase
        .from('launch_waitlist')
        .insert({ contact_value: normalized, contact_type: contactType });
      if (error && error.code !== '23505') throw error;
      setWaitlistMsg(
        error?.code === '23505'
          ? "You're already on our VIP Pre-Launch Waitlist!"
          : "You're on the VIP Waitlist! We'll notify you the moment we reopen."
      );
      setContactValue('');
    } catch (err) {
      setWaitlistError(err?.message || 'Could not join waitlist. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Scheduled Store Maintenance"
      className="fixed inset-0 w-screen h-[100dvh] z-[9999] bg-[#FFFFFF] text-[#231914] flex flex-col justify-center items-center px-6 py-4 md:py-6 text-center select-none overflow-hidden"
    >
      {/* Compact Top-Left Brand Logo */}
      <div className="fixed top-4 left-6 md:top-6 md:left-8 z-30 flex items-center gap-2.5">
        <img
          src="/images/sweetix-logo.png"
          alt="SWEETIX Chocolatier"
          className="h-8 md:h-10 w-auto object-contain rounded-lg"
        />
      </div>

      {/* Interactive Mouse Image Trail — strictly mounted only inside Shutdown screen */}
      <ShutdownMouseTrail />

      {/* Top Section: Brand Header + Commanding Reason Headline */}
      <div className="relative z-30 flex flex-col items-center">
        <span className="text-xs sm:text-sm md:text-base font-bold uppercase tracking-[0.35em] text-[#9A6F24] mb-1">
          SWEETIX CHOCOLATIER
        </span>
        <h1 className="font-luxury text-2xl sm:text-4xl lg:text-5xl font-bold max-w-5xl text-center leading-tight text-[#231914] mb-4 md:mb-5">
          {status.reason || 'Scheduled Kitchen & Store Upgrade'}
        </h1>
      </div>

      {/* Center Mechanical Split-Flap Countdown Timer */}
      <div className="relative z-30 flex items-center justify-center gap-3 sm:gap-5 md:gap-7 lg:gap-8 mb-4 md:mb-5">
        {tiles.map((tile) => (
          <div key={tile.label} className="flex flex-col items-center">
            <span className="text-[11px] sm:text-xs md:text-sm tracking-[0.28em] font-semibold mb-1.5 sm:mb-2 text-[#6E5A4F]">
              {tile.label}
            </span>
            <div className="relative w-20 h-24 sm:w-28 sm:h-32 md:w-36 md:h-36 lg:w-40 lg:h-40 rounded-2xl md:rounded-3xl bg-gradient-to-b from-[#181F28] via-[#11161D] to-[#0E1319] border border-[#231914]/25 shadow-[0_16px_32px_rgba(35,25,20,0.2),inset_0_1px_0_rgba(255,255,255,0.08)] flex items-center justify-center overflow-hidden">
              <span className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-white font-mono">
                {tile.val}
              </span>
              <span className="pointer-events-none absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 bg-black/75 shadow-[0_1px_0_rgba(255,255,255,0.06)]" />
              <span className="pointer-events-none absolute left-1.5 top-1/2 -translate-y-1/2 w-1.5 h-3.5 rounded-r bg-black/70" />
              <span className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 w-1.5 h-3.5 rounded-l bg-black/70" />
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Section: Widescreen VIP Waitlist + Sorry Message + Urgent WhatsApp */}
      <div className="relative z-30 w-full flex flex-col items-center">
        <div className="w-full max-w-xl md:max-w-2xl mb-3 md:mb-4">
          {waitlistMsg ? (
            <div className="h-11 md:h-12 flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-6">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{waitlistMsg}</span>
            </div>
          ) : (
            <form onSubmit={handleJoinWaitlist} className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                required
                value={contactValue}
                onChange={(e) => setContactValue(e.target.value)}
                placeholder="WhatsApp number or Email"
                className="w-full sm:flex-1 h-12 min-h-[48px] px-4 sm:px-5 rounded-full bg-[#FBF8F3] border border-[#C8963E]/50 text-sm md:text-base text-[#231914] placeholder:text-[#8A7568] focus:outline-none focus:border-[#C8963E]"
              />
              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto h-12 min-h-[48px] px-7 rounded-full bg-[#231914] hover:bg-[#3A2A22] text-[#FBF8F3] text-sm md:text-base font-bold transition cursor-pointer shrink-0 disabled:opacity-60 inline-flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-[#C8963E]" />
                <span>{submitting ? 'Joining...' : 'Notify Me'}</span>
              </button>
            </form>
          )}
          {waitlistError && (
            <p className="mt-1.5 text-xs font-medium text-red-600">{waitlistError}</p>
          )}
        </div>

        <p className="text-sm sm:text-base md:text-lg max-w-3xl text-center text-[#231914]/80 leading-snug mb-3 md:mb-4">
          {status.sorry_message ||
            'We are crafting a fresh batch of luxury chocolates and upgrading our studio. Thank you for your patience!'}
        </p>
      </div>
    </div>
  );
}
