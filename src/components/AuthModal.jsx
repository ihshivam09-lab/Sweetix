import {
  AlertCircle,
  CheckCircle2,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { normalizeIndianPhone, useSweetix } from '../context/SweetixContext';

export default function AuthModal() {
  const {
    authModalOpen,
    authModalReason,
    authFormDraft,
    setAuthFormDraft,
    openLegalPage,
    closeAuthModal,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    checkEmailVerification,
    resendVerificationEmail,
    sendPasswordResetEmail,
    referredByCode,
  } = useSweetix();

  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [checkingVerify, setCheckingVerify] = useState(false);
  const [termsErrorHighlight, setTermsErrorHighlight] = useState(false);
  const [error, setError] = useState('');
  const [infoNotice, setInfoNotice] = useState('');
  const [needsConfirmation, setNeedsConfirmation] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);

  if (!authModalOpen) return null;

  const { mode, fullName, email, password, phone = '', agreedToTerms } = authFormDraft;
  const activeMode = mode === 'signup' ? 'signup' : 'login';

  const updateDraft = (patch) => {
    setAuthFormDraft((prev) => ({ ...prev, ...patch }));
  };

  const resetAlerts = () => {
    setError('');
    setInfoNotice('');
    setTermsErrorHighlight(false);
    setNeedsConfirmation(false);
    setVerificationSent(false);
  };

  const handleGoogle = async () => {
    setError('');
    setInfoNotice('');
    if (!agreedToTerms) {
      setTermsErrorHighlight(true);
      setError('Please accept the Terms & Conditions and Privacy Policy below before continuing.');
      return;
    }
    setTermsErrorHighlight(false);
    setLoading(true);
    const res = await signInWithGoogle({ termsAccepted: agreedToTerms });
    setLoading(false);
    if (!res.ok) {
      setError(res.message || 'Unable to sign in right now. Please try again.');
    }
  };

  const handleCheckVerified = async () => {
    setCheckingVerify(true);
    setError('');
    setInfoNotice('');
    const res = await checkEmailVerification();
    setCheckingVerify(false);
    if (!res.ok) {
      setError(res.message);
    }
  };

  const handleResend = async () => {
    setResending(true);
    setError('');
    const res = await resendVerificationEmail(email.trim());
    setResending(false);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    setInfoNotice(
      `Verification email resent${email.trim() ? ` to ${email.trim()}` : ''}. Please check your inbox and spam folder.`
    );
  };

  const handleForgotPassword = async () => {
    setError('');
    setInfoNotice('');
    const res = await sendPasswordResetEmail(email);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    setInfoNotice(`Password reset link sent to ${email.trim()}.`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoNotice('');
    setNeedsConfirmation(false);
    setTermsErrorHighlight(false);

    if (activeMode === 'signup') {
      if (!fullName.trim()) {
        setError('Please enter your full name.');
        return;
      }
      if (!normalizeIndianPhone(phone)) {
        setError('Please enter a valid 10-digit mobile number (+91).');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
      if (!agreedToTerms) {
        setTermsErrorHighlight(true);
        setError('Please accept the Terms & Conditions and Privacy Policy below to create your account.');
        return;
      }
      setLoading(true);
      const res = await signUpWithEmail({
        fullName: fullName.trim(),
        phone,
        email: email.trim(),
        password,
        termsAccepted: agreedToTerms,
      });
      setLoading(false);
      if (!res.ok) {
        setError(res.message || 'Unable to create your account right now. Please try again.');
        return;
      }
      if (res.needsEmailVerification) {
        setVerificationSent(true);
      } else {
        closeAuthModal();
      }
    } else {
      setLoading(true);
      const res = await signInWithEmail({ email: email.trim(), password });
      setLoading(false);
      if (!res.ok) {
        const msg = res.message || 'Incorrect email or password. Please try again.';
        setError(msg);
        if (res.needsEmailVerification || /not verified|not confirmed|confirm your email/i.test(msg)) {
          setNeedsConfirmation(true);
        }
        return;
      }
      closeAuthModal();
    }
  };

  return (
    <div
      className="fixed inset-0 z-[65] flex items-end sm:items-center justify-center bg-[#24130F]/65 backdrop-blur-xs p-0 sm:p-4"
      onClick={closeAuthModal}
    >
      <div
        className="w-full sm:max-w-md bg-[#FFF8EF] rounded-t-3xl sm:rounded-3xl border border-[#C6A16B]/50 shadow-2xl overflow-hidden max-h-[92dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-[#24130F] text-[#FFF8EF] flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#C6A16B] font-bold flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              <span>SWEETIX Member Access</span>
            </p>
            <h2 className="font-luxury text-xl font-bold mt-0.5">
              {activeMode === 'login' ? 'Sign In to SWEETIX' : 'Create Your Account'}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeAuthModal}
            className="p-1.5 rounded-full hover:bg-white/10 text-[#FFF8EF] cursor-pointer"
            aria-label="Close login modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-4">
          {authModalReason && (
            <div className="p-3 rounded-2xl bg-[#C6A16B]/20 border border-[#C6A16B] text-xs font-medium text-[#24130F]">
              {authModalReason}
            </div>
          )}

          {referredByCode && (
            <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-900">
              Invited with referral code <strong>{referredByCode}</strong> — your friend earns +100
              bonus points when you place your first order of ₹499 or more!
            </div>
          )}

          {verificationSent ? (
            <div className="bg-white rounded-2xl p-6 border border-[#C6A16B]/50 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
              <h3 className="font-luxury text-xl font-bold text-[#24130F]">Verify Your Email</h3>
              <p className="text-xs sm:text-sm text-[#38221D] leading-relaxed">
                We sent a verification link to <strong>{email}</strong>. Click the link in your
                inbox, then press <strong>I&apos;ve Verified — Continue</strong> below to finish
                signing in.
              </p>

              {infoNotice && (
                <p className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl p-2.5">
                  {infoNotice}
                </p>
              )}
              {error && (
                <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl p-2.5">
                  {error}
                </p>
              )}

              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  disabled={checkingVerify}
                  onClick={handleCheckVerified}
                  className="w-full py-2.5 rounded-full bg-[#C6A16B] hover:bg-[#b58f58] text-[#24130F] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{checkingVerify ? 'Checking status...' : "I've Verified — Continue"}</span>
                </button>
                <button
                  type="button"
                  disabled={resending}
                  onClick={handleResend}
                  className="w-full py-2.5 rounded-full border border-[#C6A16B] text-[#24130F] hover:bg-[#FFF8EF] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${resending ? 'animate-spin' : ''}`} />
                  <span>{resending ? 'Resending...' : 'Resend Verification Email'}</span>
                </button>
                <button
                  type="button"
                  onClick={closeAuthModal}
                  className="w-full py-2.5 rounded-full bg-[#24130F] text-[#FFF8EF] text-sm font-semibold cursor-pointer"
                >
                  Continue Browsing
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* 1. TOP: Login / Sign Up Switcher + Email & Password Form */}
              <div className="grid grid-cols-2 gap-1.5 bg-white p-1 rounded-full border border-[#704638]/15">
                <button
                  type="button"
                  onClick={() => {
                    updateDraft({ mode: 'login' });
                    resetAlerts();
                  }}
                  className={`py-2 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                    activeMode === 'login' ? 'bg-[#24130F] text-[#FFF8EF]' : 'text-[#704638]'
                  }`}
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    updateDraft({ mode: 'signup' });
                    resetAlerts();
                  }}
                  className={`py-2 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                    activeMode === 'signup' ? 'bg-[#24130F] text-[#FFF8EF]' : 'text-[#704638]'
                  }`}
                >
                  Sign Up
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3">
                {activeMode === 'signup' && (
                  <>
                    <div className="relative">
                      <User className="w-4 h-4 text-[#704638] absolute left-4 top-1/2 -translate-y-1/2 z-10" />
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => updateDraft({ fullName: e.target.value })}
                        placeholder="Full Name"
                        className="w-full pl-11 pr-4 py-2.5 liquid-glass-pill text-sm text-[#24130F] focus:outline-none"
                      />
                    </div>

                    <div>
                      <div className="flex items-center liquid-glass-pill overflow-hidden">
                        <span className="pl-4 pr-3 py-2.5 border-r border-[#C8963E]/30 text-xs font-bold text-[#24130F] inline-flex items-center gap-1 shrink-0">
                          <Smartphone className="w-3.5 h-3.5 text-[#704638]" />
                          +91
                        </span>
                        <input
                          type="tel"
                          inputMode="numeric"
                          required
                          maxLength={10}
                          value={phone}
                          onChange={(e) =>
                            updateDraft({ phone: e.target.value.replace(/\D/g, '').slice(0, 10) })
                          }
                          placeholder="10-Digit Mobile Number"
                          className="w-full px-3.5 py-2.5 text-sm text-[#24130F] bg-transparent outline-none"
                        />
                      </div>
                      <p className="text-[11px] text-[#704638] mt-1 pl-1">
                        Required for order confirmation calls &amp; courier delivery updates
                      </p>
                    </div>
                  </>
                )}

                <div className="relative">
                  <Mail className="w-4 h-4 text-[#704638] absolute left-4 top-1/2 -translate-y-1/2 z-10" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => updateDraft({ email: e.target.value })}
                    placeholder="Email Address"
                    className="w-full pl-11 pr-4 py-2.5 liquid-glass-pill text-sm text-[#24130F] focus:outline-none"
                  />
                </div>

                <div className="relative">
                  <Lock className="w-4 h-4 text-[#704638] absolute left-4 top-1/2 -translate-y-1/2 z-10" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => updateDraft({ password: e.target.value })}
                    placeholder="Password (min 6 chars)"
                    className="w-full pl-11 pr-4 py-2.5 liquid-glass-pill text-sm text-[#24130F] focus:outline-none"
                  />
                </div>

                {activeMode === 'login' && (
                  <div className="text-right">
                    <button
                      type="button"
                      onClick={handleForgotPassword}
                      className="text-xs font-semibold text-[#704638] hover:text-[#24130F] cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                )}

                {infoNotice && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800">
                    {infoNotice}
                  </div>
                )}

                {error && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-800 space-y-2">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
                      <span>{error}</span>
                    </div>
                    {needsConfirmation && (
                      <div className="grid grid-cols-1 gap-1.5">
                        <button
                          type="button"
                          disabled={checkingVerify}
                          onClick={handleCheckVerified}
                          className="w-full py-2 px-3 rounded-lg bg-[#C6A16B] text-[#24130F] hover:bg-[#b58f58] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>{checkingVerify ? 'Checking...' : "I've Verified — Continue"}</span>
                        </button>
                        <button
                          type="button"
                          disabled={resending}
                          onClick={handleResend}
                          className="w-full py-2 px-3 rounded-lg bg-white border border-red-300 text-red-800 hover:bg-red-100 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${resending ? 'animate-spin' : ''}`} />
                          <span>{resending ? 'Resending...' : 'Resend Verification Email'}</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-full bg-[#24130F] hover:bg-[#38221D] text-[#FFF8EF] font-bold text-sm shadow-md transition-colors cursor-pointer disabled:opacity-60"
                >
                  {loading
                    ? 'Please wait...'
                    : activeMode === 'login'
                      ? 'Login'
                      : 'Create Account & Verify Email'}
                </button>
              </form>

              {/* 2. MIDDLE: OR Divider + Continue with Google */}
              <div className="relative flex items-center justify-center">
                <div className="border-t border-[#704638]/15 w-full" />
                <span className="px-3 bg-[#FFF8EF] text-[11px] font-bold uppercase tracking-wider text-[#704638]">
                  OR
                </span>
                <div className="border-t border-[#704638]/15 w-full" />
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={handleGoogle}
                className="w-full py-3 px-4 liquid-glass-pill text-[#24130F] font-semibold text-sm flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>

              {/* 3. BOTTOM (LAST): Mandatory Terms & Conditions and Privacy Policy Checkbox */}
              <div
                className={`p-3 rounded-xl border transition-colors ${
                  termsErrorHighlight
                    ? 'bg-red-50 border-red-400'
                    : 'bg-white border-[#704638]/20'
                }`}
              >
                <label className="flex items-start gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={agreedToTerms}
                    onChange={(e) => {
                      updateDraft({ agreedToTerms: e.target.checked });
                      if (e.target.checked) setTermsErrorHighlight(false);
                    }}
                    className="mt-0.5 w-4 h-4 accent-[#24130F] rounded cursor-pointer shrink-0"
                  />
                  <span className="text-[11px] sm:text-xs text-[#38221D] leading-snug">
                    I agree to the SWEETIX{' '}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        openLegalPage('terms', { fromAuth: true });
                      }}
                      className="font-bold text-[#24130F] underline hover:text-[#704638] cursor-pointer"
                    >
                      Terms &amp; Conditions
                    </button>{' '}
                    and{' '}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        openLegalPage('privacy', { fromAuth: true });
                      }}
                      className="font-bold text-[#24130F] underline hover:text-[#704638] cursor-pointer"
                    >
                      Privacy Policy
                    </button>{' '}
                    <span className="text-[#704638]">
                      (required for Sign Up &amp; Google Sign-In).
                    </span>
                  </span>
                </label>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
