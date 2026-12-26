import {
  CheckCircle2,
  Clock,
  Copy,
  Crown,
  Gift,
  Share2,
  ShoppingBag,
  Sparkles,
  Tag,
  Ticket,
  Trophy,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  EARN_POINTS_WAYS,
  REWARD_COUPON_TIERS,
  REWARD_RULE_SUMMARY,
} from '../data/sweetixData';
import { useSweetix } from '../context/SweetixContext';

export default function RewardsScreen() {
  const {
    points,
    rewardCoupons,
    redeemRewardCoupon,
    redeemAllRewardCoupons,
    applyCoupon,
    navigateTo,
    setCartOpen,
    showToast,
    referralCode,
    profileReferredBy,
    referralRewardCredited,
    user,
    openAuthModal,
  } = useSweetix();

  const [redeemingTier, setRedeemingTier] = useState(null);
  const [convertingAll, setConvertingAll] = useState(false);
  const [couponFilter, setCouponFilter] = useState('all');
  const [justUnlockedCoupon, setJustUnlockedCoupon] = useState(null);

  const handleRedeem = async (tierPoints) => {
    setRedeemingTier(tierPoints);
    const res = await redeemRewardCoupon(tierPoints);
    setRedeemingTier(null);
    if (res.ok && res.coupon) {
      setJustUnlockedCoupon(res.coupon);
    }
  };

  const handleConvertAll = async () => {
    setConvertingAll(true);
    const res = await redeemAllRewardCoupons();
    setConvertingAll(false);
    if (res.ok && Array.isArray(res.coupons) && res.coupons.length > 0) {
      setJustUnlockedCoupon(res.coupons[0]);
    }
  };

  const formatDateTime = (iso) => {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const walletStats = useMemo(() => {
    const now = Date.now();
    let active = 0;
    let used = 0;
    let expired = 0;
    const enriched = rewardCoupons.map((c) => {
      const code = c.coupon_code || c.code;
      const isUsed = Boolean(c.is_used || c.status === 'used');
      const expMs = c.expires_at ? new Date(c.expires_at).getTime() : 0;
      const isExpired = !isUsed && (c.status === 'expired' || (expMs > 0 && now >= expMs));
      const computedStatus = isUsed ? 'used' : isExpired ? 'expired' : 'active';
      if (computedStatus === 'active') active += 1;
      else if (computedStatus === 'used') used += 1;
      else expired += 1;
      return { ...c, displayCode: code, computedStatus };
    });
    return { total: enriched.length, active, used, expired, enriched };
  }, [rewardCoupons]);

  const filteredWalletCoupons = useMemo(() => {
    if (couponFilter === 'all') return walletStats.enriched;
    return walletStats.enriched.filter((c) => c.computedStatus === couponFilter);
  }, [walletStats.enriched, couponFilter]);

  const handleCopyCode = (code) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    showToast(`Coupon code ${code} copied!`);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-8">
      {/* Header */}
      <div>
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#704638]">
          SWEETIX Loyalty Club
        </span>
        <h1 className="font-luxury text-3xl sm:text-4xl font-bold text-[#24130F] mt-0.5">
          My Rewards
        </h1>
        <p className="text-xs sm:text-sm text-[#704638] mt-1">{REWARD_RULE_SUMMARY}</p>
      </div>

      {/* Points Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#24130F] via-[#38221D] to-[#24130F] text-[#FFF8EF] p-5 sm:p-9 text-center shadow-xl border border-[#C6A16B]/30">
        <div
          className="absolute -top-16 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full bg-[#C6A16B]/20 blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-col items-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-[#38221D] border border-[#C6A16B]/50 flex items-center justify-center shadow-md">
            <Crown className="w-7 h-7 text-[#C6A16B]" />
          </div>

          <div className="space-y-0.5">
            <p className="font-luxury text-4xl sm:text-5xl font-bold text-white tracking-tight">
              {points}
            </p>
            <p className="text-sm sm:text-base text-[#E2C596] font-medium">
              Available Reward Points
            </p>
          </div>

          <p className="text-xs text-[#F6EBDC]/80 max-w-md">{REWARD_RULE_SUMMARY}</p>
        </div>
      </section>

      {/* Coupon Redemption Tiers (300 pts -> ₹50 OFF | 500 pts -> ₹100 OFF) */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-luxury text-xl sm:text-2xl font-bold text-[#24130F]">
            Exchange Points for 10-Digit Coupons
          </h2>
          {points >= 300 && (
            <button
              type="button"
              disabled={convertingAll}
              onClick={handleConvertAll}
              className="px-4 py-2 rounded-full bg-[#C6A16B] hover:bg-[#d4b07b] text-[#24130F] text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer disabled:opacity-60"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {convertingAll ? 'Converting Points...' : `Convert All ${points} pts to Max Coupons`}
              </span>
            </button>
          )}
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          {REWARD_COUPON_TIERS.map((tier) => {
            const canAfford = points >= tier.points;
            const busy = redeemingTier === tier.points;
            return (
              <div
                key={tier.points}
                className="bg-white rounded-3xl p-5 border border-[#C6A16B]/45 shadow-xs flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-full bg-[#FFF8EF] border border-[#C6A16B]/50 text-xs font-bold text-[#24130F]">
                      {tier.badge}
                    </span>
                    <span className="text-xs font-bold text-emerald-700">
                      Save ₹{tier.discount}
                    </span>
                  </div>
                  <h3 className="font-luxury text-xl font-bold text-[#24130F]">{tier.title}</h3>
                  <p className="text-xs text-[#704638] leading-relaxed">{tier.subtitle}</p>
                </div>

                <button
                  type="button"
                  disabled={!canAfford || busy}
                  onClick={() => handleRedeem(tier.points)}
                  className={`w-full py-2.5 px-4 rounded-full text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-all ${
                    canAfford
                      ? 'bg-[#24130F] hover:bg-[#38221D] text-[#FFF8EF] cursor-pointer shadow-sm'
                      : 'bg-[#FFF8EF] text-[#704638]/65 border border-[#704638]/20 cursor-not-allowed'
                  }`}
                >
                  <Ticket className="w-4 h-4 text-[#C6A16B]" />
                  <span>
                    {busy
                      ? 'Generating Coupon...'
                      : canAfford
                        ? `Redeem ${tier.points} pts → ₹${tier.discount} OFF`
                        : `Need ${tier.points - points} More Points`}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Instant Confirmation Card when a 10-Digit Coupon is Unlocked */}
      {justUnlockedCoupon && (
        <section className="rounded-3xl bg-gradient-to-br from-[#1E120D] via-[#24130F] to-[#38221D] text-[#FFF8EF] p-5 sm:p-6 border border-[#C6A16B] shadow-xl space-y-3 relative">
          <button
            type="button"
            onClick={() => setJustUnlockedCoupon(null)}
            aria-label="Dismiss unlocked coupon banner"
            className="absolute right-4 top-4 w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-[#FFF8EF] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#C6A16B]">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>10-Digit Temporary Coupon Unlocked!</span>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <p className="font-mono text-2xl font-bold tracking-wider text-[#E2C596]">
                {justUnlockedCoupon.coupon_code || justUnlockedCoupon.code}
              </p>
              <p className="text-xs text-[#F6EBDC]/90">
                {justUnlockedCoupon.reward_title || `₹${justUnlockedCoupon.discount_amount} OFF`} •
                Valid until{' '}
                <strong className="text-white">
                  {formatDateTime(justUnlockedCoupon.expires_at)}
                </strong>
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  handleCopyCode(justUnlockedCoupon.coupon_code || justUnlockedCoupon.code)
                }
                className="px-4 py-2 rounded-full border border-[#C6A16B]/60 text-xs font-bold text-[#FFF8EF] hover:bg-white/10 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Code</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setJustUnlockedCoupon(null);
                  setCartOpen(true);
                }}
                className="px-4 py-2 rounded-full bg-[#C6A16B] hover:bg-[#d4b07b] text-[#24130F] text-xs font-bold cursor-pointer"
              >
                Use in Checkout →
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Customer's Coupon Wallet & History */}
      {walletStats.total > 0 && (
        <section className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="font-luxury text-xl sm:text-2xl font-bold text-[#24130F]">
              Coupon Wallet &amp; History
            </h2>
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
              <span className="px-2.5 py-1 rounded-full bg-white border border-[#704638]/20 text-[#24130F]">
                Total: {walletStats.total}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700">
                Active: {walletStats.active}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700">
                Used: {walletStats.used}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-red-50 border border-red-200 text-red-700">
                Expired: {walletStats.expired}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'all', label: `All (${walletStats.total})` },
              { id: 'active', label: `Active (${walletStats.active})` },
              { id: 'used', label: `Used (${walletStats.used})` },
              { id: 'expired', label: `Expired (${walletStats.expired})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCouponFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                  couponFilter === tab.id
                    ? 'bg-[#24130F] text-[#FFF8EF] border-[#24130F]'
                    : 'bg-white text-[#704638] border-[#704638]/20 hover:border-[#C6A16B]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="space-y-2.5">
            {filteredWalletCoupons.length === 0 ? (
              <div className="rounded-2xl p-5 bg-white border border-[#704638]/15 text-center text-xs text-[#704638]">
                No coupons in this category yet.
              </div>
            ) : (
              filteredWalletCoupons.map((c) => {
                const isActive = c.computedStatus === 'active';
                const isUsed = c.computedStatus === 'used';
                return (
                  <div
                    key={c.id || c.displayCode}
                    className={`rounded-2xl p-4 border flex flex-wrap items-center justify-between gap-3 ${
                      isActive
                        ? 'bg-white border-[#C6A16B] shadow-xs'
                        : 'bg-[#FFF8EF]/65 border-[#704638]/15 opacity-80'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Tag className="w-4 h-4 text-[#C6A16B]" />
                        <span className="font-mono font-bold text-sm sm:text-base text-[#24130F] tracking-wider">
                          {c.displayCode}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                            isActive
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : isUsed
                                ? 'bg-blue-50 text-blue-700 border-blue-200'
                                : 'bg-red-50 text-red-700 border-red-200'
                          }`}
                        >
                          {isActive
                            ? `Active • ₹${c.discount_value || c.discount_amount} OFF`
                            : isUsed
                              ? 'Used'
                              : 'Expired'}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-[#24130F]">
                        {c.reward_title || `₹${c.discount_amount} OFF Loyalty Reward`} • Min. order ₹
                        {c.min_order_subtotal} • {c.points_spent} pts
                      </p>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-[#704638]">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3 text-[#C6A16B]" />
                          Created: {formatDateTime(c.created_at)}
                        </span>
                        <span>Expires: {formatDateTime(c.expires_at)}</span>
                        {isUsed && c.used_at && (
                          <span className="text-blue-700 font-medium">
                            Used: {formatDateTime(c.used_at)}
                            {c.used_order_number || c.used_order_id
                              ? ` (Order #${c.used_order_number || c.used_order_id})`
                              : ''}
                          </span>
                        )}
                      </div>
                    </div>

                    {isActive && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopyCode(c.displayCode)}
                          className="px-3 py-1.5 rounded-full border border-[#704638]/20 text-xs font-semibold text-[#24130F] hover:bg-[#FFF8EF] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Copy className="w-3 h-3" />
                          <span>Copy</span>
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            const res = await applyCoupon(c.displayCode);
                            if (res.ok) setCartOpen(true);
                            else showToast(res.message, 'info');
                          }}
                          className="px-4 py-1.5 rounded-full bg-[#24130F] text-[#FFF8EF] text-xs font-semibold cursor-pointer"
                        >
                          Apply in Cart
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </section>
      )}

      {/* Refer & Earn 100 Points */}
      <section className="rounded-3xl bg-white border border-[#C6A16B]/55 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#24130F] text-[#C6A16B] flex items-center justify-center shrink-0">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#C6A16B]">
                  Referral Program
                </span>
                {user.loggedIn && profileReferredBy && (
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                      referralRewardCredited
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}
                  >
                    {referralRewardCredited ? '✓ +100 Pts Credited' : 'Pending ₹499+ Order'}
                  </span>
                )}
              </div>
              <h2 className="font-luxury text-xl font-bold text-[#24130F]">
                Refer &amp; Earn 100 Points
              </h2>
              <p className="text-xs text-[#704638] mt-0.5">
                Share your invite link — you earn 100 Bonus Points as soon as your friend places
                their first order of ₹499 or more!
              </p>
            </div>
          </div>
        </div>

        {user.loggedIn && referralCode ? (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 p-3.5 rounded-2xl bg-[#FFF8EF] border border-[#C6A16B]/45">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#704638]">
                Your Personal Code:{' '}
                <span className="font-mono text-[#24130F]">{referralCode}</span>
              </p>
              <p className="text-xs font-medium text-[#38221D] truncate mt-0.5">
                {`${typeof window !== 'undefined' ? window.location.origin : 'https://sweetix.in'}/?ref=${referralCode}`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const origin =
                  typeof window !== 'undefined' ? window.location.origin : 'https://sweetix.in';
                const link = `${origin}/?ref=${referralCode}`;
                if (navigator.clipboard?.writeText) {
                  navigator.clipboard.writeText(link).catch(() => {});
                }
                showToast('Referral link copied! Share with friends for +100 bonus points.');
              }}
              className="px-4 py-2.5 rounded-full bg-[#24130F] hover:bg-[#38221D] text-[#FFF8EF] text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5 text-[#C6A16B]" />
              <span>Copy Referral Link</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => openAuthModal('Sign in to unlock your personal SWEETIX referral link.')}
            className="px-5 py-2.5 rounded-full bg-[#24130F] text-[#FFF8EF] text-xs font-bold cursor-pointer"
          >
            Sign In to Get Your Referral Link
          </button>
        )}
      </section>

      {/* Top Gifters Leaderboard Quick Banner */}
      <section className="bg-white rounded-2xl p-4 sm:p-5 border border-[#C6A16B]/50 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#24130F] text-[#C6A16B] flex items-center justify-center shrink-0">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-sm sm:text-base text-[#24130F]">
              SWEETIX Top Gifters Leaderboard
            </h2>
            <p className="text-xs text-[#704638]">
              100% real-time verified standings updated instantaneously on every order.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigateTo('leaderboard')}
          className="w-full sm:w-auto px-5 py-2.5 rounded-full bg-[#C6A16B] hover:bg-[#d4b07b] text-[#24130F] text-xs font-bold cursor-pointer shrink-0"
        >
          View Live Leaderboard
        </button>
      </section>

      {/* How It Works */}
      <section className="space-y-3">
        <h2 className="font-luxury text-xl sm:text-2xl font-bold text-[#24130F]">
          How Points Work
        </h2>

        <div className="space-y-3">
          {EARN_POINTS_WAYS.map((way) => {
            const Icon =
              way.id === 'order' ? ShoppingBag : way.id === 'tier300' ? Ticket : Gift;
            return (
              <div
                key={way.id}
                className="bg-white rounded-2xl p-4 sm:p-5 border border-[#704638]/12 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start sm:items-center gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-[#FFF8EF] border border-[#C6A16B]/40 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-[#C6A16B]" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-sm sm:text-base text-[#24130F]">
                        {way.title}
                      </h3>
                      <span className="text-xs font-bold text-[#B38343] bg-[#FFF8EF] px-2.5 py-0.5 rounded-full border border-[#C6A16B]/40">
                        {way.badge}
                      </span>
                    </div>
                    <p className="text-xs text-[#704638] mt-0.5">{way.description}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (way.id === 'order') navigateTo('shop');
                    else if (way.id === 'tier300') handleRedeem(300);
                    else handleRedeem(500);
                  }}
                  className="self-start sm:self-auto px-4 py-2 rounded-full text-xs font-semibold bg-[#24130F] hover:bg-[#38221D] text-[#FFF8EF] transition-colors inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#C6A16B]" />
                  <span>{way.actionLabel}</span>
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom Formula Reminder Card */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#24130F] via-[#38221D] to-[#4A2B23] text-[#FFF8EF] p-4 sm:p-6 shadow-lg border border-[#C6A16B]/30 flex items-center justify-between gap-3 sm:gap-4">
        <div className="space-y-1 sm:space-y-1.5 min-w-0">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#C6A16B]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Loyalty Promise</span>
          </div>
          <h3 className="font-luxury text-lg sm:text-2xl font-bold text-white">
            Earn 15 Points for every ₹100 spent!
          </h3>
          <p className="text-xs sm:text-sm text-[#F6EBDC]/80">{REWARD_RULE_SUMMARY}</p>
        </div>

        <div className="w-16 h-16 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border border-[#C6A16B]/50 shrink-0 bg-[#24130F] relative">
          <img
            src="/images/prod-5-hamper.jpg"
            alt="SWEETIX Loyalty Offer"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute bottom-1 right-1 w-6 h-6 rounded-full bg-[#24130F]/90 flex items-center justify-center">
            <Gift className="w-3.5 h-3.5 text-[#C6A16B]" />
          </div>
        </div>
      </section>
    </div>
  );
}
