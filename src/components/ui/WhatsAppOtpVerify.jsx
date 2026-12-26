import { CheckCircle2, Clock, Loader2, MessageCircle, ShieldAlert } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

const OTP_API_BASE = (import.meta.env.VITE_OTP_API_URL || 'https://sweetix-wa-otp-cloud.onrender.com').replace(/\/+$/, '');

function normalizeIndianWhatsAppPhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 12 && digits.startsWith('91')) return digits;
  return digits;
}

function formatCountdown(totalSeconds) {
  const s = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${hrs}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
  }
  if (mins > 0) {
    return `${mins}m ${String(secs).padStart(2, '0')}s`;
  }
  return `${secs}s`;
}

function readStoredLockout(normalizedPhone) {
  if (!normalizedPhone || typeof window === 'undefined') return { lockUntil: 0, strikes: 0 };
  try {
    const raw = window.localStorage.getItem(`sweetix_otp_lock_${normalizedPhone}`);
    if (!raw) return { lockUntil: 0, strikes: 0 };
    const parsed = JSON.parse(raw);
    if (Number(parsed?.lockUntil) > Date.now()) {
      return { lockUntil: Number(parsed.lockUntil), strikes: Number(parsed.strikes || 1) };
    }
    window.localStorage.removeItem(`sweetix_otp_lock_${normalizedPhone}`);
  } catch {
    // ignore storage errors
  }
  return { lockUntil: 0, strikes: 0 };
}

function saveStoredLockout(normalizedPhone, lockUntil, strikes) {
  if (!normalizedPhone || typeof window === 'undefined') return;
  try {
    if (lockUntil > Date.now()) {
      window.localStorage.setItem(
        `sweetix_otp_lock_${normalizedPhone}`,
        JSON.stringify({ lockUntil, strikes })
      );
    } else {
      window.localStorage.removeItem(`sweetix_otp_lock_${normalizedPhone}`);
    }
  } catch {
    // ignore storage errors
  }
}

export default function WhatsAppOtpVerify({
  phone,
  verified = false,
  autoSendOnTenDigits = false,
  onVerified,
}) {
  const [step, setStep] = useState('idle'); // 'idle' | 'sending' | 'sent' | 'verifying'
  const [otp, setOtp] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [lockUntil, setLockUntil] = useState(0);
  const [lockStrikes, setLockStrikes] = useState(0);
  const [lockSecondsLeft, setLockSecondsLeft] = useState(0);
  const [dailyRemaining, setDailyRemaining] = useState(null);
  const [dailyLimited, setDailyLimited] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const lastAutoSentPhoneRef = useRef('');

  const normalizedPhone = normalizeIndianWhatsAppPhone(phone);
  const isPhoneValid = normalizedPhone.length >= 10 && normalizedPhone.length <= 15;
  const isLocked = lockSecondsLeft > 0;

  // Hydrate persisted lockout when phone changes
  useEffect(() => {
    setDailyLimited(false);
    setDailyRemaining(null);
    setError('');
    setInfo('');
    if (!isPhoneValid) {
      setLockUntil(0);
      setLockStrikes(0);
      setLockSecondsLeft(0);
      return;
    }
    const stored = readStoredLockout(normalizedPhone);
    setLockUntil(stored.lockUntil);
    setLockStrikes(stored.strikes);
    setLockSecondsLeft(
      stored.lockUntil > Date.now() ? Math.ceil((stored.lockUntil - Date.now()) / 1000) : 0
    );
  }, [normalizedPhone, isPhoneValid]);

  // Live 1-second countdown for wrong-OTP lockout (60s -> 6h -> 24h)
  useEffect(() => {
    if (!lockUntil || lockUntil <= Date.now()) {
      setLockSecondsLeft(0);
      return undefined;
    }
    const updateTick = () => {
      const rem = Math.ceil((lockUntil - Date.now()) / 1000);
      if (rem <= 0) {
        setLockSecondsLeft(0);
        setLockUntil(0);
        saveStoredLockout(normalizedPhone, 0, 0);
      } else {
        setLockSecondsLeft(rem);
      }
    };
    updateTick();
    const timer = window.setInterval(updateTick, 1000);
    return () => window.clearInterval(timer);
  }, [lockUntil, normalizedPhone]);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const t = window.setTimeout(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => window.clearTimeout(t);
  }, [cooldown]);

  const applyServerLockout = (data) => {
    const retrySec = Number(data?.retryAfter || 0);
    const serverUntil = Number(data?.lockedUntil || 0);
    const until = serverUntil > Date.now() ? serverUntil : retrySec > 0 ? Date.now() + retrySec * 1000 : 0;
    if (until > Date.now()) {
      const strikes = Number(data?.strikes || lockStrikes + 1);
      setLockUntil(until);
      setLockStrikes(strikes);
      setLockSecondsLeft(Math.ceil((until - Date.now()) / 1000));
      saveStoredLockout(normalizedPhone, until, strikes);
    }
  };

  const handleSendOtp = async () => {
    if (!isPhoneValid) {
      setError('Enter a valid 10-digit mobile number first.');
      return;
    }
    if (isLocked) {
      setError(`Locked due to wrong OTP. Wait ${formatCountdown(lockSecondsLeft)} before trying again.`);
      return;
    }
    if (dailyLimited) {
      setError('Daily limit reached (max 3 OTPs per day for this number). Try again tomorrow.');
      return;
    }
    setError('');
    setInfo('');
    setStep('sending');
    try {
      const res = await fetch(`${OTP_API_BASE}/api/otp/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'bypass-tunnel-reminder': 'true' },
        body: JSON.stringify({ phone: normalizedPhone }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok) {
        setStep('idle');
        if (data?.locked) applyServerLockout(data);
        if (data?.dailyLimited) {
          setDailyLimited(true);
          setDailyRemaining(0);
        }
        setError(data?.error || 'Could not send WhatsApp OTP. Ensure OTP server is running.');
        return;
      }
      setStep('sent');
      setCooldown(60);
      if (typeof data?.dailyRemaining === 'number') {
        setDailyRemaining(data.dailyRemaining);
      }
      setInfo(`6-digit OTP sent to +${normalizedPhone} on WhatsApp.`);
    } catch {
      setStep('idle');
      setError('WhatsApp OTP server unreachable. Ensure otp-server is running.');
    }
  };

  useEffect(() => {
    const clean10 = String(phone || '').replace(/\D/g, '');
    if (
      autoSendOnTenDigits &&
      !verified &&
      !isLocked &&
      !dailyLimited &&
      clean10.length === 10 &&
      lastAutoSentPhoneRef.current !== clean10 &&
      cooldown === 0 &&
      step === 'idle'
    ) {
      lastAutoSentPhoneRef.current = clean10;
      handleSendOtp();
    }
  }, [phone, autoSendOnTenDigits, verified, isLocked, dailyLimited, cooldown, step]);

  if (verified) {
    return (
      <div className="pt-1.5">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span>✓ WhatsApp Verified</span>
        </span>
      </div>
    );
  }

  const handleVerifyOtp = async () => {
    if (isLocked) {
      setError(`Locked due to wrong OTP. Wait ${formatCountdown(lockSecondsLeft)} before trying again.`);
      return;
    }
    const cleanOtp = otp.replace(/\D/g, '').slice(0, 6);
    if (cleanOtp.length !== 6) {
      setError('Enter the 6-digit OTP received on WhatsApp.');
      return;
    }
    setError('');
    setStep('verifying');
    try {
      const res = await fetch(`${OTP_API_BASE}/api/otp/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'bypass-tunnel-reminder': 'true' },
        body: JSON.stringify({ phone: normalizedPhone, otp: cleanOtp }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.verified) {
        setStep('sent');
        if (data?.locked) {
          applyServerLockout(data);
        }
        setError(data?.error || 'Invalid or expired OTP.');
        return;
      }
      saveStoredLockout(normalizedPhone, 0, 0);
      setLockUntil(0);
      setLockStrikes(0);
      setLockSecondsLeft(0);
      setStep('idle');
      setOtp('');
      setInfo('');
      onVerified?.(normalizedPhone);
    } catch {
      setStep('sent');
      setError('Verification failed. Check connection to OTP server.');
    }
  };

  return (
    <div className="mt-2.5 p-3.5 liquid-glass-card space-y-2.5 w-full min-w-0 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
        <div className="flex flex-col min-w-0">
          <span className="text-[11px] font-bold text-[#24130F] flex items-center gap-1.5">
            <MessageCircle className="w-3.5 h-3.5 text-[#704638]" />
            <span>WhatsApp OTP Confirmation</span>
          </span>
          <span className="text-[10px] text-[#704638]">
            {dailyLimited
              ? 'Daily limit reached (3/3 OTPs used today)'
              : dailyRemaining !== null
                ? `${dailyRemaining} of 3 OTPs remaining today`
                : 'Max 3 OTPs per day • Required to continue'}
          </span>
        </div>
        <button
          type="button"
          onClick={handleSendOtp}
          disabled={
            step === 'sending' ||
            step === 'verifying' ||
            cooldown > 0 ||
            isLocked ||
            dailyLimited ||
            !isPhoneValid
          }
          className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#24130F] hover:bg-[#38221D] text-[#EAC58D] text-[11px] font-bold transition disabled:opacity-50 cursor-pointer"
        >
          {step === 'sending' && <Loader2 className="w-3 h-3 animate-spin" />}
          <span>
            {step === 'sending'
              ? 'Sending...'
              : isLocked
                ? `Locked ${formatCountdown(lockSecondsLeft)}`
                : dailyLimited
                  ? 'Daily Limit Reached'
                  : cooldown > 0
                    ? `Resend in ${cooldown}s`
                    : step === 'sent'
                      ? 'Resend OTP'
                      : 'Send OTP'}
          </span>
        </button>
      </div>

      {/* Confirm OTP Option Box Below Phone Number */}
      <div className="flex items-center gap-2 w-full min-w-0">
        <input
          type="text"
          inputMode="numeric"
          maxLength={6}
          disabled={isLocked}
          value={otp}
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
          placeholder={isLocked ? `Wait ${formatCountdown(lockSecondsLeft)}` : 'Enter 6-digit OTP'}
          className="flex-1 min-w-0 w-full px-4 py-2 liquid-glass-pill text-xs font-mono tracking-widest text-[#24130F] outline-none disabled:opacity-60"
        />
        <button
          type="button"
          onClick={handleVerifyOtp}
          disabled={step === 'verifying' || isLocked || otp.length !== 6}
          className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold disabled:opacity-50 cursor-pointer shrink-0 whitespace-nowrap"
        >
          {step === 'verifying' && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          <span>{step === 'verifying' ? 'Confirming...' : 'Confirm OTP'}</span>
        </button>
      </div>

      {isLocked && (
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-[11px] font-semibold">
          <Clock className="w-3.5 h-3.5 shrink-0 text-amber-700" />
          <span>
            Wrong OTP lockout ({lockStrikes === 1 ? '1st wrong attempt: 60s' : lockStrikes === 2 ? '2nd wrong attempt: 6h' : '3rd wrong attempt: 24h'}) — retry in{' '}
            <strong className="font-mono">{formatCountdown(lockSecondsLeft)}</strong>
          </span>
        </div>
      )}

      {info && !isLocked && <p className="text-[11px] font-medium text-emerald-700">{info}</p>}
      {error && !isLocked && (
        <p className="text-[11px] font-medium text-red-700 flex items-center gap-1">
          <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
