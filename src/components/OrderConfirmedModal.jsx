import { ArrowLeft, ArrowRight, Check, CheckCircle2, Copy, Mail, Share2, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useSweetix } from '../context/SweetixContext';
import { GREETING_TEMPLATES } from '../data/sweetixData';

export default function OrderConfirmedModal() {
  const {
    lastPlacedOrder,
    dismissOrderConfirmation,
    setActiveOrderId,
    navigateTo,
    user,
    storeSettings,
    showToast,
    referralCode,
  } = useSweetix();
  const [copiedInvite, setCopiedInvite] = useState(false);

  if (!lastPlacedOrder) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center py-16 space-y-4">
        <p className="font-luxury text-2xl font-bold text-[#24130F]">No recent order found</p>
        <button
          type="button"
          onClick={() => navigateTo('orders')}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#24130F] text-[#FFF8EF] text-sm font-semibold cursor-pointer"
        >
          <span>Go to My Orders</span>
          <ArrowRight className="w-4 h-4 text-[#C6A16B]" />
        </button>
      </div>
    );
  }

  const supportEmail = storeSettings?.supportEmail || 'sweetix.care@gmail.com';
  const mailHref = `mailto:${supportEmail}?subject=${encodeURIComponent(
    `SWEETIX Order #${lastPlacedOrder.id} Inquiry`
  )}`;
  const engravedItems = (lastPlacedOrder.items || []).filter((i) => i.customMessage);

  return (
    <div className="min-h-[75vh] pb-14 max-w-2xl mx-auto space-y-5">
      <div>
        <button
          type="button"
          onClick={() => {
            dismissOrderConfirmation();
            navigateTo('shop');
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#704638]/20 text-[#24130F] hover:border-[#C6A16B] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#704638]" />
          <span>Back to Shop</span>
        </button>
      </div>

      <section
        className="bg-white rounded-3xl border border-[#C6A16B]/60 shadow-sm w-full overflow-hidden"
        aria-label="Order Confirmed"
      >
        {/* Header */}
        <div className="bg-gradient-to-br from-[#1E120D] via-[#24130F] to-[#38221D] text-[#FFF8EF] p-5 sm:p-6">

          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#C6A16B]/20 border border-[#C6A16B] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6 text-[#E2C596]" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#C6A16B]">
                Order Confirmed &bull; #{lastPlacedOrder.id}
              </p>
              <h2 className="font-luxury text-xl sm:text-2xl font-bold text-[#FFF8EF] mt-0.5">
                Thank You, {lastPlacedOrder.customerName || user?.name || 'Sweetix Lover'}!
              </h2>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-[#F6EBDC]/90 mt-3 leading-relaxed">
            Thank you for your order with SWEETIX! Your bespoke chocolates are now confirmed and
            queued in our chocolatier studio.
          </p>
        </div>

        {/* Body Summary */}
        <div className="p-5 sm:p-6 space-y-4 bg-[#FFF8EF]">
          <div className="rounded-2xl bg-gradient-to-r from-[#24130F] to-[#38221D] text-[#FFF8EF] p-4 flex items-center justify-between gap-3 border border-[#C6A16B]/50">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#C6A16B]">
                {lastPlacedOrder.razorpayPaymentId
                  ? 'Total Paid via Razorpay'
                  : 'Total Paid (Net Payable)'}
              </p>
              {lastPlacedOrder.razorpayPaymentId && (
                <p className="font-mono text-[11px] text-emerald-300 mt-0.5">
                  Payment ID: {lastPlacedOrder.razorpayPaymentId}
                </p>
              )}
            </div>
            <span className="text-2xl font-bold text-[#E2C596]">₹{lastPlacedOrder.total}</span>
          </div>

          <div className="bg-white rounded-2xl border border-[#704638]/15 p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs text-[#704638]">
              <span>Items Ordered</span>
              <span className="font-bold text-[#24130F]">
                {(lastPlacedOrder.items || []).reduce((s, i) => s + (i.quantity || 1), 0)} item(s)
              </span>
            </div>

            <div className="space-y-1 text-xs text-[#38221D]">
              {(lastPlacedOrder.items || []).map((item, idx) => (
                <div key={idx} className="flex items-center justify-between gap-2">
                  <span className="truncate font-medium">
                    {item.quantity}× {item.name}
                  </span>
                  <span className="font-semibold shrink-0">₹{item.itemTotal}</span>
                </div>
              ))}
            </div>

            {engravedItems.length > 0 && (
              <div className="pt-2 border-t border-[#704638]/10 text-xs text-[#704638]">
                Engraving:{' '}
                <strong className="text-[#24130F]">
                  {engravedItems.map((i) => `"${i.customMessage}"`).join(', ')}
                </strong>
              </div>
            )}

            {lastPlacedOrder.selectedTemplate && (
              <div className="pt-2 border-t border-[#704638]/10 text-xs text-[#704638] space-y-0.5">
                <div>
                  Greeting Template:{' '}
                  <strong className="text-[#24130F]">
                    {GREETING_TEMPLATES.find((t) => t.id === lastPlacedOrder.selectedTemplate)?.title ||
                      lastPlacedOrder.selectedTemplate}
                  </strong>
                </div>
                {(lastPlacedOrder.recipientName || lastPlacedOrder.senderName) && (
                  <div className="text-[11px]">
                    {lastPlacedOrder.recipientName ? `To: ${lastPlacedOrder.recipientName}` : ''}
                    {lastPlacedOrder.recipientName && lastPlacedOrder.senderName ? ' • ' : ''}
                    {lastPlacedOrder.senderName ? `From: ${lastPlacedOrder.senderName}` : ''}
                  </div>
                )}
              </div>
            )}

            {lastPlacedOrder.address && (
              <div className="pt-2 border-t border-[#704638]/10 text-xs text-[#704638]">
                Delivering to:{' '}
                <strong className="text-[#24130F]">{lastPlacedOrder.address}</strong>
              </div>
            )}

            {/* Money Breakdown */}
            <div className="pt-2.5 border-t border-[#704638]/15 space-y-1.5 text-xs">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#704638]">
                Money Breakdown
              </p>
              <div className="flex items-center justify-between text-[#38221D]">
                <span>Items Subtotal</span>
                <span className="font-semibold">
                  ₹{Number(lastPlacedOrder.subtotal ?? 0)}
                </span>
              </div>
              <div className="flex items-center justify-between text-[#38221D]">
                <span>Delivery Charges</span>
                <span className="font-semibold">
                  {Number(lastPlacedOrder.deliveryFee || 0) === 0
                    ? 'FREE'
                    : `₹${lastPlacedOrder.deliveryFee}`}
                </span>
              </div>
              {Number(lastPlacedOrder.rewardDiscount || 0) > 0 && (
                <div className="flex items-center justify-between text-emerald-700 font-medium">
                  <span>
                    Reward Points Discount
                    {lastPlacedOrder.rewardPointsUsed
                      ? ` (${lastPlacedOrder.rewardPointsUsed} pts)`
                      : ''}
                  </span>
                  <span>-₹{lastPlacedOrder.rewardDiscount}</span>
                </div>
              )}
              {Number(lastPlacedOrder.couponDiscount || lastPlacedOrder.discountAmount || 0) >
                0 && (
                <div className="flex items-center justify-between text-emerald-700 font-medium gap-2">
                  <span className="truncate">
                    Coupon Discount
                    {lastPlacedOrder.couponCode ? ` (${lastPlacedOrder.couponCode})` : ''}
                  </span>
                  <span className="shrink-0">
                    -₹{lastPlacedOrder.couponDiscount || lastPlacedOrder.discountAmount}
                  </span>
                </div>
              )}
              <div className="pt-2 border-t border-[#704638]/15 flex items-center justify-between">
                <span className="font-bold text-[#24130F]">Total Paid (Net Payable)</span>
                <span className="text-base font-bold text-emerald-700">
                  ₹{lastPlacedOrder.total}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <div className="rounded-2xl bg-white border border-[#704638]/15 p-3 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#C6A16B] shrink-0" />
              <span className="text-[#38221D]">
                <strong className="text-[#24130F]">+{lastPlacedOrder.earnedPoints || 0} pts</strong>{' '}
                credited to Rewards
              </span>
            </div>
            <div className="rounded-2xl bg-white border border-[#704638]/15 p-3 flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#C6A16B] shrink-0" />
              <span className="text-[#38221D] truncate">Confirmation email dispatched</span>
            </div>
          </div>

          {/* Post-Order WhatsApp Referral Share Card */}
          {(() => {
            const refCode =
              referralCode ||
              `SWEETIX-${
                (lastPlacedOrder.customerName || 'LOVE')
                  .replace(/[^A-Za-z0-9]/g, '')
                  .toUpperCase()
                  .slice(0, 6) || 'GIFT'
              }`;
            const inviteUrl = `https://sweetix.vercel.app/?ref=${encodeURIComponent(refCode)}`;
            const waText = `I just ordered handcrafted luxury chocolates from SWEETIX Chocolatier! Use code LAUNCH50 for ₹50 OFF (min ₹399) or my invite link: ${inviteUrl}`;
            const waHref = `https://wa.me/?text=${encodeURIComponent(waText)}`;
            const copyInvite = async () => {
              try {
                await navigator.clipboard.writeText(inviteUrl);
                setCopiedInvite(true);
                showToast('Invite link copied!');
                setTimeout(() => setCopiedInvite(false), 2500);
              } catch {
                showToast('Copy failed — share link: ' + inviteUrl, 'info');
              }
            };
            return (
              <div className="rounded-2xl bg-gradient-to-br from-[#24130F] to-[#140803] border border-[#D4AF37]/40 p-4 text-[#FFF8EF] space-y-3">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#EAC58D]">
                    Share the Sweetness &amp; Gift ₹50 Off!
                  </p>
                  <p className="text-xs text-[#F6EBDC]/85">
                    Invite friends with code <strong className="text-[#EAC58D]">LAUNCH50</strong> or your referral code{' '}
                    <strong className="text-[#EAC58D]">{refCode}</strong>.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-2.5 px-4 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Share on WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={copyInvite}
                    className="py-2.5 px-4 rounded-full bg-white/10 hover:bg-white/20 border border-[#D4AF37]/40 text-[#FFF8EF] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    {copiedInvite ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-[#EAC58D]" />
                        <span>Copy Invite Link</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })()}

          <div className="flex flex-col sm:flex-row gap-2">
            <button
              type="button"
              onClick={() => {
                setActiveOrderId(lastPlacedOrder.id);
                dismissOrderConfirmation();
                navigateTo('orders');
              }}
              className="flex-1 py-3 px-5 rounded-full bg-[#24130F] hover:bg-[#38221D] text-[#FFF8EF] text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
            >
              <span>Track My Order</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#C6A16B]" />
            </button>
            <button
              type="button"
              onClick={() => {
                dismissOrderConfirmation();
                navigateTo('shop');
              }}
              className="flex-1 py-3 px-5 rounded-full border border-[#704638]/25 bg-white hover:bg-[#FAF0DC]/50 text-[#24130F] text-xs sm:text-sm font-semibold cursor-pointer"
            >
              Continue Shopping
            </button>
          </div>

          <div className="pt-1 text-center">
            <a
              href={mailHref}
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#704638] hover:text-[#D4AF37] transition-colors cursor-pointer"
            >
              <Mail className="w-4 h-4 shrink-0" />
              <span>Need help? Email {supportEmail}</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
