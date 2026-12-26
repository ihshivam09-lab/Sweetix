import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  CreditCard,
  FileText,
  Gift,
  Lock,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useSweetix } from '../context/SweetixContext';
import {
  createRazorpayOrder,
  openRazorpayCheckout,
} from '../lib/razorpay';
import { readDeliveryCookie } from '../utils/deliveryCookie';
import DepotOrderButton from './ui/depot-order-button';
import ChocolateGlassCalendar from './ui/ChocolateGlassCalendar';

export default function CartDrawer() {
  const {
    activeTab,
    goBack,
    cart,
    subtotal,
    deliveryFee,
    discountAmount,
    totalAmount,
    appliedCouponCode,
    selectedRewardCouponCodes,
    selectedRewardCoupons,
    toggleRewardCoupon,
    selectAllRewardCoupons,
    clearRewardCoupons,
    applyCoupon,
    removeCoupon,
    points,
    rewardCoupons,
    redeemRewardCoupon,
    updateCartQty,
    removeFromCart,
    clearCart,
    navigateTo,
    addresses,
    addAddress,
    placeOrder,
    requestConfirm,
    user,
    sessionUser,
    openAuthModal,
    customerProfile,
    showToast,
  } = useSweetix();

  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [quickAddrOpen, setQuickAddrOpen] = useState(false);
  const [saveNewAddrForNext, setSaveNewAddrForNext] = useState(true);
  const [quickAddr, setQuickAddr] = useState({
    label: 'Gift Recipient',
    name: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    pincode: '',
  });

  const [couponInput, setCouponInput] = useState(appliedCouponCode || '');
  const [couponFeedback, setCouponFeedback] = useState(null);
  const checkoutMode = activeTab === 'checkout';
  const [checkoutStep, setCheckoutStep] = useState(1); // 1: Delivering To, 2: Summary & Check, 3: Payment
  const [hidePriceOnInvoice, setHidePriceOnInvoice] = useState(false);
  const [spellingConfirmed, setSpellingConfirmed] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('UPI (GPay / PhonePe / Paytm)');
  const [payingWithRazorpay, setPayingWithRazorpay] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [orderButtonResetKey, setOrderButtonResetKey] = useState(0);
  const prewarmedOrderPromiseRef = useRef(null);
  const [isFastOrder, setIsFastOrder] = useState(false);
  const [fastDeliveryDate, setFastDeliveryDate] = useState('');
  const [fastOrderNote, setFastOrderNote] = useState('');

  const emailCookie = sessionUser?.email ? readDeliveryCookie(sessionUser.email) : null;
  const savedDelivery =
    customerProfile || emailCookie
      ? {
          full_name:
            customerProfile?.full_name || emailCookie?.full_name || user?.name || 'Sweetix Customer',
          phone_number: customerProfile?.phone_number || emailCookie?.phone_number || '',
          delivery_address:
            customerProfile?.delivery_address ||
            customerProfile?.location_address ||
            emailCookie?.delivery_address ||
            '',
          city: customerProfile?.city || emailCookie?.city || '',
          state: customerProfile?.state || emailCookie?.state || '',
          pincode: customerProfile?.pincode || emailCookie?.pincode || '',
        }
      : null;
  const hasVerifiedDelivery = Boolean(
    savedDelivery?.phone_number &&
      savedDelivery?.delivery_address &&
      savedDelivery?.city &&
      /^\d{6}$/.test(String(savedDelivery?.pincode || '').trim())
  );

  useEffect(() => {
    if (checkoutMode && checkoutStep === 1) {
      setCheckoutStep(2);
    }
  }, [checkoutMode, checkoutStep]);

  if (activeTab !== 'cart' && activeTab !== 'checkout') return null;

  const activeRewardCoupons = (rewardCoupons || []).filter((c) => {
    if (c.is_used || c.status === 'used' || c.status === 'expired') return false;
    if (c.expires_at && new Date(c.expires_at).getTime() <= Date.now()) return false;
    return true;
  });

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    const res = await applyCoupon(couponInput);
    setCouponFeedback(res);
  };

  const todayStr = new Date().toLocaleDateString('en-CA');

  const prepareRazorpayOrder = () => {
    setPaymentError('');
    if (!sessionUser || checkoutStep !== 3) {
      prewarmedOrderPromiseRef.current = null;
      return;
    }
    const amountPaise = Math.max(100, Math.round(Number(totalAmount) * 100));
    prewarmedOrderPromiseRef.current = createRazorpayOrder({
      amountPaise,
      currency: 'INR',
      receipt: `sw_${Date.now()}`,
    });
  };

  const handleConfirmOrder = async () => {
    if (payingWithRazorpay) return;
    if (isFastOrder && fastDeliveryDate && fastDeliveryDate < todayStr) {
      setPaymentError('Please select today or a future delivery date.');
      return;
    }
    setPaymentError('');
    setPayingWithRazorpay(true);

    const addr =
      addresses.find((a) => a.id === selectedAddressId) ||
      addresses.find((a) => a.isDefault) ||
      addresses[0] ||
      null;
    const usingBookAddr = Boolean(selectedAddressId && addr);
    const rawSavedLine = String(savedDelivery?.delivery_address || '').trim();
    const lowerSavedLine = rawSavedLine.toLowerCase();
    const addressText = usingBookAddr
      ? `${addr.houseNo || addr.line1 || ''}${addr.street && addr.street !== addr.houseNo ? `, ${addr.street}` : ''}, ${addr.city || ''}${
          addr.state ? `, ${addr.state}` : ''
        }${addr.pincode ? ` - ${addr.pincode}` : ''}`
      : savedDelivery
      ? [
          rawSavedLine,
          savedDelivery.city && !lowerSavedLine.includes(savedDelivery.city.toLowerCase())
            ? savedDelivery.city
            : '',
          savedDelivery.state && !lowerSavedLine.includes(savedDelivery.state.toLowerCase())
            ? savedDelivery.state
            : '',
          savedDelivery.pincode && !rawSavedLine.includes(savedDelivery.pincode)
            ? savedDelivery.pincode
            : '',
        ]
          .filter(Boolean)
          .join(', ')
      : addr
        ? `${addr.houseNo || addr.line1}${addr.street ? `, ${addr.street}` : ''}, ${addr.city}${
            addr.state ? `, ${addr.state}` : ''
          }${addr.pincode ? ` - ${addr.pincode}` : ''}`
        : '';

    try {
      const amountPaise = Math.max(100, Math.round(Number(totalAmount) * 100));
      const pendingOrderPromise = prewarmedOrderPromiseRef.current;
      prewarmedOrderPromiseRef.current = null;
      const orderData = pendingOrderPromise
        ? await pendingOrderPromise
        : await createRazorpayOrder({
            amountPaise,
            currency: 'INR',
            receipt: `sw_${Date.now()}`,
          });

      openRazorpayCheckout({
        orderId: orderData.order_id,
        amountPaise: orderData.amount,
        currency: orderData.currency,
        keyId: orderData.key_id,
        customerName: savedDelivery?.full_name || user?.name || 'SWEETIX Customer',
        customerEmail: sessionUser?.email || user?.email || '',
        customerPhone: savedDelivery?.phone_number || '',
        onSuccess: async (rzpResponse) => {
          try {
            const created = await placeOrder({
              addressObj: addr,
              addressText,
              paymentMethod: `${paymentMethod} (Razorpay)`,
              hidePriceOnInvoice,
              razorpayOrderId: rzpResponse.razorpay_order_id,
              razorpayPaymentId: rzpResponse.razorpay_payment_id,
              razorpaySignature: rzpResponse.razorpay_signature,
              paymentStatus: 'paid',
              isFastOrder,
              fastDeliveryDate: isFastOrder ? fastDeliveryDate : '',
              fastOrderNote: isFastOrder ? fastOrderNote : '',
            });
            setPayingWithRazorpay(false);
            if (created) {
              setCheckoutStep(2);
              setSpellingConfirmed(false);
              setIsFastOrder(false);
              setFastDeliveryDate('');
              setFastOrderNote('');
            } else {
              setOrderButtonResetKey((k) => k + 1);
              setPaymentError('Unable to confirm order after payment. Please contact support.');
            }
          } catch (err) {
            setPayingWithRazorpay(false);
            setOrderButtonResetKey((k) => k + 1);
            setPaymentError(err?.message || 'Payment verification failed.');
          }
        },
        onDismiss: () => {
          setPayingWithRazorpay(false);
          setOrderButtonResetKey((k) => k + 1);
          setPaymentError('Payment cancelled. Your cart is still saved.');
        },
        onError: (err) => {
          setPayingWithRazorpay(false);
          setOrderButtonResetKey((k) => k + 1);
          setPaymentError(err?.message || 'Payment failed. Please try again.');
        },
      });
    } catch (err) {
      setPayingWithRazorpay(false);
      setOrderButtonResetKey((k) => k + 1);
      setPaymentError(err?.message || 'Unable to start Razorpay checkout. Please try again.');
    }
  };

  const paymentOptions = [
    { id: 'UPI (GPay / PhonePe / Paytm)', label: 'UPI (GPay / PhonePe / Paytm)', disabled: false },
    { id: 'Credit / Debit Card', label: 'Credit / Debit Card', disabled: false },
    { id: 'Net Banking', label: 'Net Banking', disabled: false },
  ];

  return (
    <div className="min-h-[75vh] pb-12 max-w-4xl mx-auto space-y-5">
      {/* Top Full-Page Back Navigation */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => (checkoutMode ? navigateTo('cart') : goBack('shop'))}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#704638]/20 text-[#24130F] hover:border-[#C6A16B] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#704638]" />
          <span>{checkoutMode ? 'Back to Cart' : 'Back'}</span>
        </button>

        {!checkoutMode && cart.length > 0 && (
          <button
            type="button"
            onClick={() =>
              requestConfirm({
                title: 'Clear Cart?',
                message: `Remove all ${cart.length} item(s) from your cart?`,
                confirmLabel: 'Clear Cart',
                cancelLabel: 'Keep',
                onConfirm: () => {
                  clearCart();
                  setCouponInput('');
                  setCouponFeedback(null);
                },
              })
            }
            title="Clear Cart"
            aria-label="Clear Cart"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#704638]/20 text-[#704638] hover:text-red-700 hover:border-red-300 text-xs font-semibold transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Cart</span>
          </button>
        )}
      </div>

      <section
        className="w-full bg-[#FFF8EF] rounded-3xl shadow-sm border border-[#704638]/20 flex flex-col overflow-hidden"
        aria-label={checkoutMode ? '3-Step Smart Checkout' : 'Shopping Cart'}
      >
        {/* Page Header */}
        <div className="px-5 sm:px-6 py-4 bg-white border-b border-[#704638]/15 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {checkoutMode ? (
              <Lock className="w-5 h-5 text-[#C6A16B]" />
            ) : (
              <ShoppingBag className="w-5 h-5 text-[#C6A16B]" />
            )}
            <h1 className="font-luxury text-xl sm:text-2xl font-bold text-[#24130F]">
              {checkoutMode ? '3-Step Smart Checkout' : 'My Shopping Cart'}
            </h1>
          </div>
          <span className="text-xs font-semibold text-[#704638]">
            {cart.length} {cart.length === 1 ? 'item' : 'items'}
          </span>
        </div>

        {/* Body */}
        {cart.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-10 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-white border border-[#C6A16B]/40 flex items-center justify-center shadow-xs">
              <ShoppingBag className="w-7 h-7 text-[#C6A16B]" />
            </div>
            <div className="space-y-1">
              <h3 className="font-luxury text-xl font-bold text-[#24130F]">
                Your Cart is Empty
              </h3>
              <p className="text-sm text-[#704638]">
                Explore our handcrafted chocolates or personalize a custom bar.
              </p>
            </div>
            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => navigateTo('shop')}
                className="px-5 py-2.5 rounded-full border border-[#24130F] text-[#24130F] text-sm font-semibold cursor-pointer"
              >
                Browse Shop
              </button>
              <button
                type="button"
                onClick={() => navigateTo('customize')}
                className="px-5 py-2.5 rounded-full bg-[#24130F] text-[#FFF8EF] text-sm font-semibold cursor-pointer"
              >
                Customize Now
              </button>
            </div>
          </div>
        ) : checkoutMode ? (
          /* Flipkart-Style 3-Step Accordion Checkout */
          <div className="flex-1 p-4 sm:p-6 space-y-4">
            {/* Step 1: Delivery Address */}
            <div className="bg-white rounded-2xl border border-[#704638]/15 overflow-hidden">
              <button
                type="button"
                onClick={() => setCheckoutStep(1)}
                className="w-full px-4 py-3.5 flex items-center justify-between bg-[#24130F] text-[#FFF8EF] text-left cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#C6A16B] text-[#24130F] text-xs font-bold flex items-center justify-center">
                    {checkoutStep > 1 ? <Check className="w-3.5 h-3.5" /> : '1'}
                  </span>
                  <span className="text-xs sm:text-sm font-bold uppercase tracking-wider">
                    Delivering To
                  </span>
                </div>
                {checkoutStep !== 1 && (
                  <span className="text-[11px] text-[#C6A16B] font-semibold">
                    {hasVerifiedDelivery ? 'Change' : 'View'}
                  </span>
                )}
              </button>

              {checkoutStep === 1 && (
                <div className="p-4 space-y-3">
                  {/* 1-Tap Saved Addresses & Gift Recipient Chips */}
                  {addresses.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#5C4D44]">
                        1-Tap Auto-Fill Saved Address / Recipient
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {addresses.map((a) => {
                          const active = (selectedAddressId || (addresses.find((x) => x.isDefault)?.id || addresses[0]?.id)) === a.id;
                          return (
                            <button
                              key={a.id}
                              type="button"
                              onClick={() => {
                                setSelectedAddressId(a.id);
                                showToast(`Delivering to ${a.label || 'Saved'}: ${a.name}`);
                              }}
                              className={`px-3 py-1 rounded-full text-[11px] font-bold border transition cursor-pointer ${
                                active
                                  ? 'bg-[#C8963E] text-[#1C120D] border-[#C8963E]'
                                  : 'bg-[#FBF8F3] text-[#231914] border-[#E5D9C5] hover:border-[#C8963E]'
                              }`}
                            >
                              {a.label === 'Gift Recipient'
                                ? `Send Gift to ${a.name}`
                                : `Deliver to ${a.label || 'Home'}`}
                            </button>
                          );
                        })}
                        <button
                          type="button"
                          onClick={() => setQuickAddrOpen((p) => !p)}
                          className="px-3 py-1 rounded-full text-[11px] font-semibold border border-dashed border-[#C8963E] text-[#4A1C28] hover:bg-[#F3ECE1] cursor-pointer"
                        >
                          {quickAddrOpen ? 'Cancel' : '+ New Recipient'}
                        </button>
                      </div>
                    </div>
                  )}

                  {quickAddrOpen && (
                    <div className="p-3 rounded-xl bg-[#FBF8F3] border border-[#E5D9C5] space-y-2 text-xs">
                      <div className="flex flex-wrap gap-1.5">
                        {['Home', 'Office', 'Gift Recipient'].map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setQuickAddr((q) => ({ ...q, label: t }))}
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border cursor-pointer ${
                              quickAddr.label === t
                                ? 'bg-[#C8963E] text-[#1C120D] border-[#C8963E]'
                                : 'bg-white text-[#231914] border-[#E5D9C5]'
                            }`}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                      <div className="grid sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={quickAddr.name}
                          onChange={(e) => setQuickAddr((q) => ({ ...q, name: e.target.value }))}
                          placeholder="Recipient Name *"
                          className="px-2.5 py-1.5 rounded-lg bg-white border border-[#D8C9B4] text-[#231914]"
                        />
                        <input
                          type="tel"
                          maxLength={10}
                          value={quickAddr.phone}
                          onChange={(e) =>
                            setQuickAddr((q) => ({ ...q, phone: e.target.value.replace(/\D/g, '').slice(0, 10) }))
                          }
                          placeholder="10-Digit Phone *"
                          className="px-2.5 py-1.5 rounded-lg bg-white border border-[#D8C9B4] text-[#231914]"
                        />
                      </div>
                      <input
                        type="text"
                        value={quickAddr.street}
                        onChange={(e) => setQuickAddr((q) => ({ ...q, street: e.target.value }))}
                        placeholder="Street Address / Landmark *"
                        className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#D8C9B4] text-[#231914]"
                      />
                      <div className="grid grid-cols-3 gap-2">
                        <input
                          type="text"
                          value={quickAddr.city}
                          onChange={(e) => setQuickAddr((q) => ({ ...q, city: e.target.value }))}
                          placeholder="City *"
                          className="px-2.5 py-1.5 rounded-lg bg-white border border-[#D8C9B4] text-[#231914]"
                        />
                        <input
                          type="text"
                          value={quickAddr.state}
                          onChange={(e) => setQuickAddr((q) => ({ ...q, state: e.target.value }))}
                          placeholder="State *"
                          className="px-2.5 py-1.5 rounded-lg bg-white border border-[#D8C9B4] text-[#231914]"
                        />
                        <input
                          type="text"
                          maxLength={6}
                          value={quickAddr.pincode}
                          onChange={(e) =>
                            setQuickAddr((q) => ({ ...q, pincode: e.target.value.replace(/\D/g, '').slice(0, 6) }))
                          }
                          placeholder="Pincode *"
                          className="px-2.5 py-1.5 rounded-lg bg-white border border-[#D8C9B4] text-[#231914]"
                        />
                      </div>
                      <label className="flex items-center gap-2 text-[11px] font-semibold text-[#231914] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={saveNewAddrForNext}
                          onChange={(e) => setSaveNewAddrForNext(e.target.checked)}
                          className="accent-[#C8963E]"
                        />
                        <span>Save this address for next time</span>
                      </label>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!quickAddr.name.trim() || quickAddr.phone.length !== 10 || !quickAddr.street.trim()) {
                            showToast('Fill recipient name, 10-digit phone & street address', 'info');
                            return;
                          }
                          if (saveNewAddrForNext && typeof addAddress === 'function') {
                            const created = await addAddress({
                              ...quickAddr,
                              houseNo: quickAddr.street,
                            });
                            if (created?.id) setSelectedAddressId(created.id);
                          }
                          setQuickAddrOpen(false);
                        }}
                        className="px-4 py-1.5 rounded-full bg-[#C8963E] text-[#1C120D] font-bold cursor-pointer"
                      >
                        Use This Address
                      </button>
                    </div>
                  )}

                  {/* Strict Read-Only Delivering To Summary Card */}
                  {(() => {
                    const activeBookAddr =
                      addresses.find((a) => a.id === selectedAddressId) || null;
                    const displayName =
                      activeBookAddr?.name || savedDelivery?.full_name || user?.name || 'SWEETIX Customer';
                    const displayPhone = activeBookAddr?.phone || savedDelivery?.phone_number || '';
                    const displayStreet =
                      activeBookAddr?.houseNo ||
                      activeBookAddr?.line1 ||
                      savedDelivery?.delivery_address ||
                      '';
                    const displayCity = activeBookAddr?.city || savedDelivery?.city || '';
                    const displayState = activeBookAddr?.state || savedDelivery?.state || '';
                    const displayPin = activeBookAddr?.pincode || savedDelivery?.pincode || '';
                    return (
                  <div className="p-3.5 rounded-xl bg-[#FFF8EF] border border-[#C6A16B]/60 space-y-1.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>Delivering To {activeBookAddr?.label ? `(${activeBookAddr.label})` : ''}</span>
                    </p>
                    <p className="text-xs sm:text-sm font-bold text-[#24130F] break-words">
                      {displayName}
                      {displayPhone ? ` • ${displayPhone}` : ''}
                    </p>
                    {displayStreet && (
                      <p className="text-xs text-[#38221D] break-words">
                        {displayStreet}
                        {displayCity ? `, ${displayCity}` : ''}
                        {displayState ? `, ${displayState}` : ''}
                        {displayPin ? ` - ${displayPin}` : ''}
                      </p>
                    )}
                    <p className="text-[11px] text-[#704638] pt-1 border-t border-[#704638]/10">
                      Want to manage saved addresses?{' '}
                      <button
                        type="button"
                        onClick={() => navigateTo('account', { accountSection: 'settings' })}
                        className="font-semibold text-[#24130F] underline hover:text-[#704638] cursor-pointer"
                      >
                        Profile → Settings
                      </button>
                      .
                    </p>
                  </div>
                    );
                  })()}

                  {/* Hide Price on Invoice Toggle */}
                  <button
                    type="button"
                    onClick={() => setHidePriceOnInvoice((p) => !p)}
                    className="w-full flex items-center gap-2.5 p-2.5 rounded-xl bg-[#FFF8EF] border border-[#C6A16B]/40 text-left cursor-pointer"
                  >
                    <span
                      className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                        hidePriceOnInvoice
                          ? 'bg-[#24130F] border-[#24130F] text-[#C6A16B]'
                          : 'bg-white border-[#704638]/40'
                      }`}
                    >
                      {hidePriceOnInvoice && <Check className="w-3 h-3 stroke-[3]" />}
                    </span>
                    <Gift className="w-4 h-4 text-[#C6A16B] shrink-0" />
                    <span className="text-xs font-semibold text-[#24130F]">
                      Hide price on invoice (Send as Gift)
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCheckoutStep(2)}
                    className="w-full py-2.5 rounded-full bg-[#C6A16B] text-[#24130F] text-xs font-bold cursor-pointer"
                  >
                    Continue to Order Summary →
                  </button>
                </div>
              )}
            </div>

            {/* Step 2: Order Summary & Custom Greeting Check */}
            <div className="bg-white rounded-2xl border border-[#704638]/15 overflow-hidden">
              <button
                type="button"
                onClick={() => setCheckoutStep(2)}
                className={`w-full px-4 py-3.5 flex items-center justify-between text-left cursor-pointer ${
                  checkoutStep === 2 ? 'bg-[#24130F] text-[#FFF8EF]' : 'bg-white text-[#24130F]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center ${
                      checkoutStep >= 2
                        ? 'bg-[#C6A16B] text-[#24130F]'
                        : 'bg-[#FFF8EF] text-[#704638]'
                    }`}
                  >
                    {checkoutStep > 2 ? <Check className="w-3.5 h-3.5" /> : '2'}
                  </span>
                  <span className="text-xs sm:text-sm font-bold uppercase tracking-wider">
                    Order Summary &amp; Spelling Check
                  </span>
                </div>
                {checkoutStep > 2 && (
                  <span className="text-[11px] text-[#C6A16B] font-semibold">Edit</span>
                )}
              </button>

              {checkoutStep === 2 && (
                <div className="p-4 space-y-3">
                  <div className="space-y-2">
                    {cart.map((item) => (
                      <div
                        key={item.cartItemId}
                        className="p-2.5 rounded-xl bg-[#FFF8EF] border border-[#704638]/10 text-xs space-y-0.5"
                      >
                        <div className="flex justify-between font-bold text-[#24130F]">
                          <span>
                            {item.quantity}× {item.name}
                          </span>
                          <span>₹{item.price * item.quantity}</span>
                        </div>
                        {item.customMessage && (
                          <p className="text-[#704638]">
                            Engraving: &ldquo;{item.customMessage}&rdquo; ({item.style})
                          </p>
                        )}
                        {item.customBoxKeepsake && (
                          <p className="text-[#704638]">
                            Keepsake: {item.customBoxKeepsake}
                          </p>
                        )}
                        {item.selectedTemplate && (
                          <p className="text-[#704638]">
                            Greeting Template: {item.selectedTemplate}
                          </p>
                        )}
                        {item.printedLetterName && (
                          <p className="text-[#704638]">
                            Printed Greeting: {item.printedLetterName}
                          </p>
                        )}
                        {item.boxCoverEnabled && (
                          <p className="text-[#704638]">
                            Custom Box Cover: {item.boxCoverImageName || 'Selected (+₹100)'}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Multi-Coupon Stacking ("Redeem Your Coupons") in Checkout */}
                  {sessionUser && activeRewardCoupons.length > 0 && (
                    <div className="p-3 rounded-xl bg-[#FFF8EF] border border-[#C6A16B]/55 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-[#24130F]">
                        <span className="inline-flex items-center gap-1">
                          <Tag className="w-3.5 h-3.5 text-[#C6A16B]" />
                          <span>Redeem Your Coupons (Stack Multiple)</span>
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const allCodes = activeRewardCoupons.map(
                                (c) => c.coupon_code || c.code
                              );
                              if (selectedRewardCouponCodes.length === allCodes.length) {
                                clearRewardCoupons();
                              } else {
                                selectAllRewardCoupons(allCodes);
                              }
                            }}
                            className="text-[#704638] hover:text-[#24130F] underline cursor-pointer"
                          >
                            {selectedRewardCouponCodes.length === activeRewardCoupons.length
                              ? 'Clear All'
                              : 'Select All Active Coupons'}
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        {activeRewardCoupons.map((c) => {
                          const code = String(c.coupon_code || c.code || '').toUpperCase();
                          const checked = selectedRewardCouponCodes.includes(code);
                          const disc = c.discount_value || c.discount_amount || 0;
                          return (
                            <label
                              key={c.id || code}
                              className={`flex items-center justify-between gap-2 p-2 rounded-lg border text-[11px] cursor-pointer transition-colors ${
                                checked
                                  ? 'bg-white border-[#24130F] shadow-2xs'
                                  : 'bg-white/70 border-[#704638]/15 hover:border-[#C6A16B]'
                              }`}
                            >
                              <span className="flex items-center gap-2 min-w-0">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => toggleRewardCoupon(code)}
                                  className="accent-[#24130F] w-3.5 h-3.5 cursor-pointer"
                                />
                                <span className="font-mono font-bold text-[#24130F]">{code}</span>
                              </span>
                              <span className="font-bold text-emerald-700 shrink-0">
                                -₹{disc} OFF
                              </span>
                            </label>
                          );
                        })}
                      </div>

                      {selectedRewardCoupons.length > 0 && (
                        <div className="pt-1.5 border-t border-[#704638]/15 flex items-center justify-between text-[11px] font-bold text-emerald-700">
                          <span>
                            {selectedRewardCoupons.length} Coupon
                            {selectedRewardCoupons.length > 1 ? 's' : ''} Stacked
                          </span>
                          <span>Combined Discount: -₹{discountAmount}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Mandatory Spelling & Greeting Confirmation */}
                  <button
                    type="button"
                    onClick={() => setSpellingConfirmed((p) => !p)}
                    className="w-full flex items-start gap-2.5 p-3 rounded-xl bg-[#FFF8EF] border border-[#C6A16B] text-left cursor-pointer"
                  >
                    <span
                      className={`w-4 h-4 mt-0.5 rounded border flex items-center justify-center shrink-0 ${
                        spellingConfirmed
                          ? 'bg-[#24130F] border-[#24130F] text-[#C6A16B]'
                          : 'bg-white border-[#704638]/40'
                      }`}
                    >
                      {spellingConfirmed && <Check className="w-3 h-3 stroke-[3]" />}
                    </span>
                    <span className="text-xs font-semibold text-[#24130F]">
                      I confirm the custom engraving spelling, uploaded greeting card, and box cover details are final.
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={!spellingConfirmed}
                    onClick={() => setCheckoutStep(3)}
                    className={`w-full py-2.5 rounded-full text-xs font-bold transition-colors ${
                      spellingConfirmed
                        ? 'bg-[#C6A16B] text-[#24130F] cursor-pointer'
                        : 'bg-[#704638]/20 text-[#704638] cursor-not-allowed'
                    }`}
                  >
                    Continue to Payment →
                  </button>
                </div>
              )}
            </div>

            {/* Step 3: Payment Options */}
            <div className="bg-white rounded-2xl border border-[#704638]/15 overflow-hidden">
              <div
                className={`px-4 py-3.5 flex items-center gap-2.5 ${
                  checkoutStep === 3 ? 'bg-[#24130F] text-[#FFF8EF]' : 'bg-white text-[#24130F]'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center ${
                    checkoutStep === 3
                      ? 'bg-[#C6A16B] text-[#24130F]'
                      : 'bg-[#FFF8EF] text-[#704638]'
                  }`}
                >
                  3
                </span>
                <span className="text-xs sm:text-sm font-bold uppercase tracking-wider">
                  Payment Options
                </span>
              </div>

              {checkoutStep === 3 && (
                <div className="p-4 space-y-3">
                  <div className="space-y-2">
                    {paymentOptions.map((opt) => {
                      const active = paymentMethod === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={opt.disabled}
                          onClick={() => !opt.disabled && setPaymentMethod(opt.id)}
                          className={`w-full text-left p-3 rounded-xl border transition-all flex items-start justify-between gap-2 ${
                            opt.disabled
                              ? 'bg-[#FFF8EF]/50 border-[#704638]/10 opacity-60 cursor-not-allowed'
                              : active
                                ? 'bg-[#FFF8EF] border-[#C6A16B] cursor-pointer'
                                : 'bg-white border-[#704638]/15 cursor-pointer'
                          }`}
                        >
                          <div>
                            <p className="text-xs sm:text-sm font-semibold text-[#24130F] flex items-center gap-1.5">
                              {opt.disabled ? (
                                <Lock className="w-3.5 h-3.5 text-[#704638]" />
                              ) : (
                                <CreditCard className="w-3.5 h-3.5 text-[#C6A16B]" />
                              )}
                              <span>{opt.label}</span>
                            </p>
                            {opt.note && (
                              <p className="text-[10px] text-[#704638] mt-0.5">{opt.note}</p>
                            )}
                          </div>
                          {active && !opt.disabled && (
                            <CheckCircle2 className="w-4 h-4 text-[#C6A16B] shrink-0 mt-0.5" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {paymentMethod.startsWith('UPI') && (user.savedUpiIds || []).length > 0 && (
                    <div className="p-2.5 rounded-xl bg-[#FFF8EF] border border-[#C6A16B]/40 text-xs space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#704638]">
                        Saved UPI ID
                      </span>
                      <p className="font-semibold text-[#24130F]">{user.savedUpiIds[0]}</p>
                    </div>
                  )}

                  <div className="p-3 rounded-xl bg-[#FFF8EF] border border-[#704638]/15 space-y-1 text-xs">
                    <div className="flex justify-between text-[#38221D]">
                      <span>Subtotal</span>
                      <span>₹{subtotal}</span>
                    </div>
                    <div className="flex justify-between text-[#38221D]">
                      <span>Delivery Charges</span>
                      <span>₹{deliveryFee}</span>
                    </div>
                    {discountAmount > 0 && (
                      <div className="flex justify-between text-emerald-700 font-medium">
                        <span>
                          Discount {appliedCouponCode ? `(${appliedCouponCode})` : ''}
                        </span>
                        <span>-₹{discountAmount}</span>
                      </div>
                    )}
                    <div className="border-t border-[#704638]/15 pt-1.5 flex justify-between font-bold text-sm text-[#24130F]">
                      <span>Total Payable</span>
                      <span>₹{totalAmount}</span>
                    </div>
                    <div className="pt-1 flex justify-between text-[11px] font-semibold text-emerald-700">
                      <span>Reward Points Earned (15 pts / ₹100)</span>
                      <span>+{Math.floor(Math.max(0, totalAmount) / 100) * 15} pts</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Cart Items + Promo Code */
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            <div className="space-y-3">
              {cart.map((item) => (
                <div
                  key={item.cartItemId}
                  className="bg-white rounded-2xl p-3 border border-[#704638]/12 shadow-xs flex gap-3"
                >
                  <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#FAF0DC] border border-[#704638]/10 shrink-0">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover object-center"
                    />
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-luxury text-sm font-bold text-[#24130F] leading-snug line-clamp-2">
                          {item.name}
                          {item.packLabel && item.minOrder > 1 ? ` (${item.packLabel})` : ''}
                        </h3>
                        {item.customMessage && (
                          <p className="text-[11px] text-[#704638] mt-0.5 truncate">
                            Engraved: &ldquo;{item.customMessage}&rdquo; ({item.style || 'Classic'})
                          </p>
                        )}
                        {item.customBoxKeepsake && (
                          <p className="text-[#704638]">
                            Keepsake: {item.customBoxKeepsake}
                          </p>
                        )}
                        {item.selectedTemplate && (
                          <p className="text-[#704638]">
                            Greeting Template: {item.selectedTemplate}
                          </p>
                        )}
                        {item.printedLetterName && (
                          <p className="inline-flex items-center gap-1 text-[10px] text-[#704638] font-medium mt-0.5">
                            <FileText className="w-3 h-3 text-[#C6A16B]" />
                            <span>Greeting: {item.printedLetterName}</span>
                          </p>
                        )}
                        {item.boxCoverEnabled && (
                          <div className="flex items-center gap-1.5 mt-1">
                            {item.boxCoverPreviewUrl && (
                              <img
                                src={item.boxCoverPreviewUrl}
                                alt="Box Cover"
                                className="w-5 h-5 rounded object-cover border border-[#C6A16B]"
                              />
                            )}
                            <span className="text-[10px] font-bold text-[#24130F] bg-[#C6A16B]/25 px-2 py-0.5 rounded-full">
                              Custom Box Cover (+₹100)
                            </span>
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          requestConfirm({
                            title: 'Remove Item?',
                            message: `Remove "${item.name}" from your cart?`,
                            confirmLabel: 'Remove',
                            cancelLabel: 'Keep',
                            onConfirm: () => removeFromCart(item.cartItemId),
                          })
                        }
                        className="p-1 text-[#704638]/70 hover:text-red-700 cursor-pointer shrink-0"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <span className="font-bold text-sm text-[#24130F]">
                        ₹{item.price * item.quantity}
                      </span>

                      <div className="inline-flex items-center gap-2 bg-[#FFF8EF] border border-[#704638]/20 rounded-full px-2 py-0.5">
                        <button
                          type="button"
                          onClick={() => {
                            if (item.quantity <= 1) {
                              requestConfirm({
                                title: 'Remove Item?',
                                message: `Remove "${item.name}" from your cart?`,
                                confirmLabel: 'Remove',
                                cancelLabel: 'Keep',
                                onConfirm: () => removeFromCart(item.cartItemId),
                              });
                            } else {
                              updateCartQty(item.cartItemId, -1);
                            }
                          }}
                          className="w-7 h-7 rounded-full flex items-center justify-center text-[#24130F] hover:bg-white cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs font-bold text-[#24130F] min-w-[16px] text-center">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.cartItemId, 1)}
                          className="w-7 h-7 rounded-full flex items-center justify-center text-[#24130F] hover:bg-white cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Apply Coupon */}
            <div className="bg-white rounded-2xl p-4 border border-[#704638]/12 space-y-2.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="coupon-input"
                  className="text-xs font-bold uppercase tracking-[0.14em] text-[#24130F] flex items-center gap-1.5"
                >
                  <Tag className="w-3.5 h-3.5 text-[#C6A16B]" />
                  <span>Have a Promo Code?</span>
                </label>
                {appliedCouponCode && (
                  <div className="flex items-center gap-2">
                    {discountAmount > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold">
                        -₹{discountAmount} Applied
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        removeCoupon();
                        setCouponInput('');
                        setCouponFeedback(null);
                      }}
                      className="text-[11px] font-semibold text-red-700 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              {/* Quick-Tap Available Offer Chips */}
              <div className="flex flex-wrap gap-1.5">
                {[
                  { code: 'SWEET10', hint: '10% Off (up to ₹150)' },
                  { code: 'LAUNCH50', hint: '₹50 Off ₹399+' },
                  { code: 'GIFT100', hint: '₹100 Off ₹799+' },
                ].map((offer) => {
                  const active = appliedCouponCode === offer.code;
                  return (
                    <button
                      key={offer.code}
                      type="button"
                      onClick={async () => {
                        setCouponInput(offer.code);
                        const res = await applyCoupon(offer.code);
                        setCouponFeedback(res);
                      }}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 text-[10px] cursor-pointer ${
                        active ? 'liquid-glass-pill-active' : 'liquid-glass-pill font-bold'
                      }`}
                    >
                      {active && (
                        <span className="w-3.5 h-3.5 rounded-full bg-[#C8963E] text-[#1C120D] inline-flex items-center justify-center text-[9px] font-bold shrink-0">
                          ✓
                        </span>
                      )}
                      <span>{offer.code} • {offer.hint}</span>
                    </button>
                  );
                })}
              </div>

              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <input
                  id="coupon-input"
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Enter promo code"
                  className="flex-1 min-w-0 px-4 py-2.5 liquid-glass-pill text-xs sm:text-sm text-[#24130F] placeholder:text-[#704638]/55 focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-full bg-[#24130F] hover:bg-[#38221D] text-[#FFF8EF] text-xs sm:text-sm font-semibold transition-colors cursor-pointer shrink-0"
                >
                  Apply
                </button>
              </form>

              {couponFeedback && (
                <p
                  className={`text-xs font-medium ${
                    couponFeedback.ok ? 'text-emerald-700' : 'text-red-700'
                  }`}
                >
                  {couponFeedback.message}
                </p>
              )}

              {/* Quick Single-Use Reward Coupons & Point Redemption */}
              {sessionUser && (
                <div className="pt-2 border-t border-[#704638]/10 space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-[#704638]">
                    <span className="font-semibold">
                      Reward Balance: <strong className="text-[#24130F]">{points} pts</strong>
                    </span>
                    <span>15 pts / ₹100</span>
                  </div>

                  {activeRewardCoupons.length > 0 && (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-[#24130F]">
                          Stack Active Reward Coupons:
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const allCodes = activeRewardCoupons.map(
                              (c) => c.coupon_code || c.code
                            );
                            if (selectedRewardCouponCodes.length === allCodes.length) {
                              clearRewardCoupons();
                            } else {
                              selectAllRewardCoupons(allCodes);
                            }
                          }}
                          className="font-bold text-[#704638] underline cursor-pointer"
                        >
                          {selectedRewardCouponCodes.length === activeRewardCoupons.length
                            ? 'Clear All'
                            : 'Select All'}
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {activeRewardCoupons.map((c) => {
                          const code = String(c.coupon_code || c.code || '').toUpperCase();
                          const active = selectedRewardCouponCodes.includes(code);
                          return (
                            <button
                              key={c.id || code}
                              type="button"
                              onClick={() => toggleRewardCoupon(code)}
                              className={`px-2.5 py-1 rounded-full border text-[11px] font-bold transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#24130F] text-[#FFF8EF] border-[#24130F]'
                                  : 'bg-[#FFF8EF] text-[#24130F] border-[#C6A16B] hover:bg-[#F6EBDC]'
                              }`}
                            >
                              {active ? '✓ ' : ''}
                              {code} (₹{c.discount_value || c.discount_amount} OFF)
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-1.5">
                    {points >= 300 && (
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await redeemRewardCoupon(300);
                          if (res.ok && res.coupon) {
                            setCouponInput(res.coupon.code);
                            setCouponFeedback({
                              ok: true,
                              message: `${res.coupon.code} unlocked (₹50 OFF orders ₹499+)!`,
                            });
                          }
                        }}
                        className="px-3 py-1 rounded-full bg-[#24130F] text-[#FFF8EF] text-[11px] font-semibold cursor-pointer"
                      >
                        Redeem 300 pts → ₹50 OFF
                      </button>
                    )}
                    {points >= 500 && (
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await redeemRewardCoupon(500);
                          if (res.ok && res.coupon) {
                            setCouponInput(res.coupon.code);
                            setCouponFeedback({
                              ok: true,
                              message: `${res.coupon.code} unlocked (₹100 OFF orders ₹799+)!`,
                            });
                          }
                        }}
                        className="px-3 py-1 rounded-full bg-[#C6A16B] text-[#24130F] text-[11px] font-bold cursor-pointer"
                      >
                        Redeem 500 pts → ₹100 OFF
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Footer Bill Breakdown */}
        {cart.length > 0 && (
          <div className="bg-white border-t border-[#704638]/15 p-5 space-y-3 shadow-[0_-8px_24px_rgba(36,19,15,0.06)]">
            {!checkoutMode && (
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-[#38221D]">
                  <span>Subtotal</span>
                  <span className="font-medium">₹{subtotal}</span>
                </div>
                <div className="flex justify-between text-[#38221D]">
                  <span>Delivery Charges</span>
                  <span className="font-medium">₹{deliveryFee}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-medium">
                    <span>
                      Discount {appliedCouponCode ? `(${appliedCouponCode})` : ''}
                    </span>
                    <span>-₹{discountAmount}</span>
                  </div>
                )}
                <div className="border-t border-[#704638]/15 pt-2 flex justify-between text-base font-bold text-[#24130F]">
                  <span>Total</span>
                  <span>₹{totalAmount}</span>
                </div>
              </div>
            )}

            {checkoutMode ? (
              <div className="space-y-2">
                {paymentError && (
                  <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2 font-medium text-center">
                    {paymentError}
                  </div>
                )}
                <div className="text-[10.5px] leading-snug text-[#38221D] bg-[#FFF8EF] border border-[#C6A16B]/50 rounded-xl px-3 py-2 font-semibold text-center space-y-1">
                  <p>Insulated Gel-Pack &amp; Thermal Box Protection</p>
                  <p>
                    No Return Policy • 50% Cashback within 48 hrs if broken or melted (product
                    opening video required)
                  </p>
                </div>
                <DepotOrderButton
                  className="mx-auto"
                  label={
                    checkoutStep === 3
                      ? `Confirm & Pay ₹${totalAmount}`
                      : `Complete Step ${checkoutStep} to Continue`
                  }
                  doneLabel="Proceed to Razorpay"
                  doneMessage="Opening Razorpay checkout to complete your order."
                  disabled={checkoutStep !== 3 || payingWithRazorpay}
                  resetKey={orderButtonResetKey}
                  onPrepareOrder={prepareRazorpayOrder}
                  onTruckExit={handleConfirmOrder}
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (!sessionUser) {
                    openAuthModal(
                      'Sign in with Google or Email to proceed to checkout — your guest cart is saved!',
                      { checkoutAfterAuth: true }
                    );
                    return;
                  }
                  setCheckoutStep(2);
                  navigateTo('checkout');
                }}
                className="w-full py-3.5 px-6 rounded-full bg-[#24130F] hover:bg-[#38221D] text-[#FFF8EF] font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-md transition-colors cursor-pointer"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4 text-[#C6A16B]" />
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
