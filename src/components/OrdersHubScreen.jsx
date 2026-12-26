import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Ban,
  Check,
  Clock,
  Download,
  ExternalLink,
  FileText,
  HelpCircle,
  Layers,
  Loader2,
  Mail,
  MapPin,
  Package,
  RotateCcw,
  ShieldCheck,
  Star,
  Truck,
  Upload,
  Video,
  X,
  Zap,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CUSTOM_REQUESTS_STORAGE_KEY } from './CustomRequestPage';
import ChocolateGlassCalendar from './ui/ChocolateGlassCalendar';
import { useSweetix } from '../context/SweetixContext';
import OrderTrackingStepper from './ui/OrderTrackingStepper';

const REQUEST_STATUS_STEPS = [
  { id: 'new_review', label: 'Request Received' },
  { id: 'reviewing', label: 'Concierge Reviewing' },
  { id: 'quoted', label: 'Quote & Mockup Ready' },
  { id: 'confirmed', label: 'Confirmed & Crafting' },
  { id: 'shipped', label: 'Shipped' },
];

const OCCASION_TAGS = ['Birthday', 'Anniversary', 'Festival', 'Corporate', 'Just Because'];

const ORDER_FILTERS = [
  { id: 'all', label: 'All Orders' },
  { id: 'active', label: 'Active / In Transit' },
  { id: 'delivered', label: 'Delivered' },
  { id: 'cancelled', label: 'Cancelled' },
];

function CourierIllustration() {
  return (
    <svg viewBox="0 0 180 96" className="w-36 h-20 shrink-0" fill="none" aria-hidden="true">
      <ellipse cx="92" cy="84" rx="74" ry="6" fill="#C6A16B" fillOpacity="0.22" />
      <rect x="24" y="24" width="84" height="46" rx="8" fill="#24130F" />
      <rect
        x="28"
        y="28"
        width="76"
        height="38"
        rx="5"
        stroke="#C6A16B"
        strokeWidth="1.2"
        strokeOpacity="0.6"
      />
      <text
        x="66"
        y="50"
        textAnchor="middle"
        fill="#E2C596"
        fontSize="11"
        fontWeight="700"
        letterSpacing="2"
        fontFamily="serif"
      >
        SWEETIX
      </text>
      <path d="M108 36H136L148 52V70H108V36Z" fill="#C6A16B" />
      <path d="M114 41H133L141 52H114V41Z" fill="#FFF8EF" />
      <circle cx="48" cy="72" r="10" fill="#38221D" stroke="#FFF8EF" strokeWidth="2.5" />
      <circle cx="48" cy="72" r="3.5" fill="#C6A16B" />
      <circle cx="128" cy="72" r="10" fill="#38221D" stroke="#FFF8EF" strokeWidth="2.5" />
      <circle cx="128" cy="72" r="3.5" fill="#C6A16B" />
      <line x1="6" y1="36" x2="18" y2="36" stroke="#C6A16B" strokeWidth="2" strokeLinecap="round" />
      <line x1="2" y1="46" x2="18" y2="46" stroke="#704638" strokeWidth="2" strokeLinecap="round" />
      <line x1="10" y1="56" x2="18" y2="56" stroke="#C6A16B" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function getStatusBadgeClass(order) {
  if (order.status === 'Cancelled') return 'bg-red-50 text-red-700 border-red-200';
  if (order.status === 'Delivered' || order.statusStep === 5)
    return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (order.statusStep >= 2) return 'bg-amber-50 text-amber-800 border-amber-200';
  return 'bg-[#FFF8EF] text-[#24130F] border-[#C6A16B]';
}

export default function OrdersHubScreen() {
  const {
    orders,
    activeOrderId,
    setActiveOrderId,
    navigateTo,
    setInvoiceOrderId,
    reorderOrder,
    cancelOrder,
    openSupportForOrder,
    getPrivateFileSignedUrl,
    requestConfirm,
    storeSettings,
    reviewedOrderIds,
    submitVerifiedOrderReview,
    requestFastOrder,
    submitDamageClaim,
  } = useSweetix();

  const supportEmail = storeSettings?.supportEmail || 'sweetix.care@gmail.com';

  const [filter, setFilter] = useState('all');
  const [signedUrls, setSignedUrls] = useState({});
  const [reviewModalOrder, setReviewModalOrder] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const [todayIstStr] = useState(() =>
    new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10)
  );
  const [fastOrderModalOrder, setFastOrderModalOrder] = useState(null);
  const [fastDeliveryDate, setFastDeliveryDate] = useState('');
  const [fastOccasion, setFastOccasion] = useState('');
  const [submittingFastOrder, setSubmittingFastOrder] = useState(false);
  const [expandedBreakdownIds, setExpandedBreakdownIds] = useState({});
  const [expandedTrackerIds, setExpandedTrackerIds] = useState({});

  const [damageModalOrder, setDamageModalOrder] = useState(null);
  const [damageReason, setDamageReason] = useState('');
  const [damageVideoFile, setDamageVideoFile] = useState(null);
  const [damageUploadPct, setDamageUploadPct] = useState(0);
  const [submittingDamageClaim, setSubmittingDamageClaim] = useState(false);
  const [customRequests, setCustomRequests] = useState([]);

  useEffect(() => {
    try {
      const local = JSON.parse(window.localStorage.getItem(CUSTOM_REQUESTS_STORAGE_KEY) || '[]');
      if (Array.isArray(local)) setCustomRequests(local);
    } catch {
      // ignore
    }
  }, []);
  const damageFileInputRef = useRef(null);

  const openFastOrderModal = (order) => {
    setFastOrderModalOrder(order);
    setFastDeliveryDate(order.deliveryDate || '');
    setFastOccasion(order.occasion || '');
  };

  const todayStr = new Date().toLocaleDateString('en-CA');

  const handleSubmitFastOrder = async (e) => {
    e.preventDefault();
    if (!fastOrderModalOrder?.dbId || submittingFastOrder) return;
    if (fastDeliveryDate && fastDeliveryDate < todayStr) {
      showToast('Please select today or a future delivery date.', 'info');
      return;
    }
    setSubmittingFastOrder(true);
    const res = await requestFastOrder({
      orderDbId: fastOrderModalOrder.dbId,
      deliveryDate: fastDeliveryDate,
      occasion: fastOccasion,
    });
    setSubmittingFastOrder(false);
    if (res?.ok) {
      setFastOrderModalOrder(null);
    }
  };

  const openDamageClaimModal = (order) => {
    setDamageModalOrder(order);
    setDamageReason('');
    setDamageVideoFile(null);
    setDamageUploadPct(0);
  };

  const handleSubmitDamageClaim = async (e) => {
    e.preventDefault();
    if (!damageModalOrder?.dbId || !damageVideoFile || submittingDamageClaim) return;
    setSubmittingDamageClaim(true);
    setDamageUploadPct(10);
    const res = await submitDamageClaim({
      orderDbId: damageModalOrder.dbId,
      file: damageVideoFile,
      reason: damageReason,
      onProgress: (pct) => setDamageUploadPct(pct),
    });
    setSubmittingDamageClaim(false);
    if (res?.ok) {
      setDamageModalOrder(null);
      setDamageVideoFile(null);
      setDamageReason('');
      setDamageUploadPct(0);
    }
  };

  const openReviewModal = (order) => {
    setReviewModalOrder(order);
    setReviewRating(5);
    setReviewText('');
    window.scrollTo(0, 0);
  };

  const handleSubmitOrderReview = async (e) => {
    e.preventDefault();
    if (!reviewModalOrder?.dbId || submittingReview) return;
    setSubmittingReview(true);
    const res = await submitVerifiedOrderReview(reviewModalOrder.dbId, {
      rating: reviewRating,
      reviewText,
    });
    setSubmittingReview(false);
    if (res.ok) {
      setReviewModalOrder(null);
      setReviewText('');
    }
  };

  const selectedOrder = useMemo(
    () => (activeOrderId ? orders.find((o) => o.id === activeOrderId) || null : null),
    [orders, activeOrderId]
  );

  // Fetch short-lived signed URLs for private greeting letters / box covers when viewing an order
  useEffect(() => {
    if (!selectedOrder) return undefined;
    let mounted = true;
    const loadUrls = async () => {
      const nextMap = {};
      await Promise.all(
        selectedOrder.items.map(async (item, idx) => {
          if (item.greetingFilePath) {
            const url = await getPrivateFileSignedUrl('greeting-letters', item.greetingFilePath);
            if (url) nextMap[`greeting-${idx}`] = url;
          }
          if (item.boxCoverFilePath) {
            const url = await getPrivateFileSignedUrl('box-covers', item.boxCoverFilePath);
            if (url) nextMap[`cover-${idx}`] = url;
          }
        })
      );
      if (mounted) setSignedUrls(nextMap);
    };
    loadUrls();
    return () => {
      mounted = false;
    };
  }, [selectedOrder, getPrivateFileSignedUrl]);

  const filteredOrders = useMemo(() => {
    if (filter === 'active') {
      return orders.filter((o) => o.status !== 'Delivered' && o.status !== 'Cancelled' && o.statusStep < 5);
    }
    if (filter === 'delivered') {
      return orders.filter((o) => o.status === 'Delivered' || o.statusStep === 5);
    }
    if (filter === 'cancelled') {
      return orders.filter((o) => o.status === 'Cancelled');
    }
    return orders;
  }, [orders, filter]);

  // ---------------------------------------------------------------------------
  // DETAIL & 5-STEP TRACKING VIEW FOR SELECTED ORDER
  // ---------------------------------------------------------------------------
  if (!reviewModalOrder && !fastOrderModalOrder && !damageModalOrder && selectedOrder) {
    const canCancel = selectedOrder.statusStep < 2 && selectedOrder.status !== 'Cancelled';
    const currentStep = Math.max(1, Math.min(5, Number(selectedOrder.statusStep) || 1));
    const rawExpected =
      selectedOrder.expectedDate &&
      !/^expected in 2 days?$/i.test(String(selectedOrder.expectedDate).trim())
        ? selectedOrder.expectedDate
        : 'Expected under 10 days';
    const deliveredLabel = selectedOrder.deliveredAt
      ? `Delivered on ${new Date(selectedOrder.deliveredAt).toLocaleString('en-IN', {
          day: 'numeric',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit',
        })}`
      : rawExpected;
    const isPaidRazorpay = String(selectedOrder.paymentStatus || '').toLowerCase() === 'paid';
    const stepDefs = [
      {
        step: 1,
        title: 'Order Confirmed',
        time: isPaidRazorpay
          ? `Payment Verified (${selectedOrder.placedDate})`
          : selectedOrder.placedDate,
      },
      {
        step: 2,
        title: 'Handcrafting',
        time: 'Artisan Chocolate Preparation & Engraving',
      },
      {
        step: 3,
        title: 'Quality Check & Luxury Packing',
        time: 'Insulated Thermal Gel-Pack Sealing',
      },
      {
        step: 4,
        title: 'Out for Delivery',
        time: selectedOrder.courierName
          ? `${selectedOrder.courierName}${selectedOrder.trackingNumber ? ` • AWB: ${selectedOrder.trackingNumber}` : ''}`
          : 'Insulated Express Dispatch',
      },
      {
        step: 5,
        title: 'Delivered',
        time: deliveredLabel,
      },
    ];
    const timeline = stepDefs.map((s) => ({
      title: s.title,
      time: s.time,
      status:
        currentStep > s.step || (currentStep === 5 && s.step === 5)
          ? 'completed'
          : currentStep === s.step
            ? 'active'
            : 'pending',
    }));

    return (
      <div className="max-w-3xl mx-auto space-y-5 pb-8">
        <button
          type="button"
          onClick={() => setActiveOrderId(null)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#704638] hover:text-[#24130F] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All My Orders</span>
        </button>

        <div className="bg-white rounded-3xl border border-[#704638]/15 shadow-xs overflow-hidden">
          {/* Order Header */}
          <div className="bg-gradient-to-r from-[#24130F] to-[#38221D] text-[#FFF8EF] p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xs uppercase tracking-[0.18em] text-[#C6A16B] font-semibold">
                  Order #{selectedOrder.id}
                </p>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(
                    selectedOrder
                  )}`}
                >
                  {selectedOrder.status}
                </span>
                {isPaidRazorpay && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-200 border border-emerald-400/40">
                    Paid via Razorpay{selectedOrder.razorpayPaymentId ? ` • ${selectedOrder.razorpayPaymentId}` : ''}
                  </span>
                )}
                {selectedOrder.isFastOrder && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-400/20 text-amber-200 border border-amber-400/40">
                    <Zap className="w-3 h-3" />
                    <span>Fast Order{selectedOrder.deliveryDate ? ` • ${selectedOrder.deliveryDate}` : ''}</span>
                  </span>
                )}
              </div>
              <p className="text-sm sm:text-base text-[#F6EBDC] mt-1">
                Placed on {selectedOrder.placedDate}
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs text-[#F6EBDC]/75">Order Total</p>
              <p className="text-xl font-bold text-[#E2C596]">₹{selectedOrder.total}</p>
            </div>
          </div>

          {/* 5-Step Live Visual Order Tracking Stepper */}
          <div className="p-4 sm:p-6 border-b border-[#704638]/10">
            <OrderTrackingStepper
              status={selectedOrder.status}
              statusStep={selectedOrder.statusStep}
              placedDate={selectedOrder.placedDate}
              expectedDate={selectedOrder.expectedDate}
              deliveryDate={selectedOrder.deliveryDate}
              onNeedHelp={() => openSupportForOrder(selectedOrder.id)}
            />
          </div>

          {/* Items + Uploaded Greeting & Engraving Preview */}
          <div className="p-4 sm:p-6 space-y-4">
            {(selectedOrder.courierName ||
              selectedOrder.trackingNumber ||
              selectedOrder.trackingUrl) && (
              <div className="p-3.5 rounded-2xl bg-[#FFF8EF] border border-[#C6A16B]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="text-xs space-y-0.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#704638]">
                    Live Courier Shipment Details
                  </p>
                  <p className="font-bold text-[#24130F]">
                    {selectedOrder.courierName || 'Insulated Courier'}
                    {selectedOrder.trackingNumber ? ` • AWB: ${selectedOrder.trackingNumber}` : ''}
                  </p>
                </div>
                {selectedOrder.trackingUrl && (
                  <a
                    href={selectedOrder.trackingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[#24130F] text-[#FFF8EF] text-xs font-bold hover:bg-[#38221D] transition-colors shrink-0"
                  >
                    <Truck className="w-3.5 h-3.5 text-[#C6A16B]" />
                    <span>Track Shipment</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            )}

            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#704638]">
              Items, Engraving &amp; Greeting Preview
            </h3>

            <div className="space-y-3">
              {selectedOrder.items.map((item, idx) => {
                const greetingUrl = signedUrls[`greeting-${idx}`];
                const coverUrl = signedUrls[`cover-${idx}`];
                return (
                  <div
                    key={idx}
                    className="rounded-2xl bg-[#FFF8EF] p-3.5 border border-[#704638]/12 space-y-2.5"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#FAF0DC] border border-[#704638]/15 shrink-0">
                        <img
                          src={item.image || '/images/prod-1-bar.jpg'}
                          alt={item.name}
                          className="w-full h-full object-cover object-center"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-sm text-[#24130F]">
                          {item.quantity}× {item.name}
                        </p>
                        {item.customMessage && (
                          <p className="text-xs text-[#704638] mt-0.5">
                            Chocolate Engraving: <strong>&ldquo;{item.customMessage}&rdquo;</strong>{' '}
                            {item.engravingStyle ? `(${item.engravingStyle})` : ''}
                          </p>
                        )}
                      </div>
                      <span className="font-bold text-sm text-[#24130F] shrink-0">
                        ₹{item.price * item.quantity}
                      </span>
                    </div>

                    {(item.printedLetterName || item.boxCoverEnabled) && (
                      <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[#704638]/10 text-xs">
                        {item.printedLetterName && (
                          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#C6A16B]/50 text-[#24130F]">
                            <FileText className="w-3.5 h-3.5 text-[#C6A16B]" />
                            <span>Greeting: {item.printedLetterName}</span>
                            {greetingUrl && (
                              <>
                                <a
                                  href={greetingUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-0.5 text-[#704638] hover:text-[#24130F] font-bold ml-1"
                                >
                                  <span>Preview</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                                <a
                                  href={greetingUrl}
                                  download={`SWEETIX-Greeting-${selectedOrder.id}.png`}
                                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#C8963E] text-[#1C120D] font-bold ml-1"
                                >
                                  <Download className="w-3 h-3" />
                                  <span>Download Greeting Card</span>
                                </a>
                              </>
                            )}
                          </div>
                        )}
                        {item.boxCoverEnabled && (
                          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#C6A16B]/50 text-[#24130F]">
                            <Layers className="w-3.5 h-3.5 text-[#C6A16B]" />
                            <span>Custom Box Cover (+₹100)</span>
                            {coverUrl && (
                              <a
                                href={coverUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-0.5 text-[#704638] hover:text-[#24130F] font-bold ml-1"
                              >
                                <span>Preview</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="rounded-2xl bg-[#FFF8EF] p-4 border border-[#704638]/12 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#704638] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#C6A16B]" />
                  <span>Delivery Destination</span>
                </h4>
                {selectedOrder.googleMapsLink && (
                  <a
                    href={selectedOrder.googleMapsLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#24130F] underline hover:text-[#704638]"
                  >
                    <span>View Delivery Pin</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
              <p className="text-xs sm:text-sm text-[#38221D] leading-relaxed">
                {selectedOrder.address}
              </p>
              {(selectedOrder.deliveryDate || selectedOrder.occasion) && (
                <div className="flex flex-wrap gap-2 pt-1 text-[11px]">
                  {selectedOrder.deliveryDate && (
                    <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#C6A16B]/50 text-[#24130F] font-semibold">
                      Preferred Delivery: {selectedOrder.deliveryDate}
                    </span>
                  )}
                  {selectedOrder.occasion && (
                    <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#C6A16B]/50 text-[#704638] font-semibold">
                      Occasion: {selectedOrder.occasion}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Full Per-Order Action Buttons */}
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => setInvoiceOrderId(selectedOrder.id)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#24130F] text-[#FFF8EF] text-xs font-semibold cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 text-[#C6A16B]" />
                <span>Order Receipt / Summary</span>
              </button>

              <button
                type="button"
                onClick={() => reorderOrder(selectedOrder)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#C6A16B] text-[#24130F] hover:bg-[#FFF8EF] text-xs font-semibold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#704638]" />
                <span>Reorder Gift</span>
              </button>

              <button
                type="button"
                onClick={() => openSupportForOrder(selectedOrder.id)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#704638]/25 text-[#24130F] hover:bg-[#FFF8EF] text-xs font-semibold cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5 text-[#C6A16B]" />
                <span>Need Help / Raise Ticket</span>
              </button>

              <a
                href={`mailto:${supportEmail}?subject=${encodeURIComponent(
                  `SWEETIX Order #${selectedOrder.id} Support`
                )}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[#704638]/25 text-[#24130F] hover:text-[#D4AF37] hover:border-[#D4AF37] text-xs font-semibold transition-colors cursor-pointer"
              >
                <Mail className="w-4 h-4 shrink-0" />
                <span>{supportEmail}</span>
              </a>

              {(selectedOrder.statusStep === 5 ||
                String(selectedOrder.status || '').toLowerCase() === 'delivered') &&
                (!reviewedOrderIds.includes(selectedOrder.dbId) ? (
                  <button
                    type="button"
                    onClick={() => openReviewModal(selectedOrder)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#C6A16B] hover:bg-[#d4b07b] text-[#24130F] text-xs font-bold cursor-pointer shadow-xs"
                  >
                    <Star className="w-3.5 h-3.5 fill-[#24130F]" />
                    <span>Write a Review (+15 Bonus Points)</span>
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                    <Check className="w-3.5 h-3.5" />
                    <span>✓ Reviewed (+15 Pts Earned)</span>
                  </span>
                ))}

              {selectedOrder.status !== 'Cancelled' &&
                selectedOrder.statusStep < 5 &&
                String(selectedOrder.status || '').toLowerCase() !== 'delivered' &&
                (selectedOrder.isFastOrder ? (
                  <span className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-amber-50 border border-amber-300 text-amber-900 text-xs font-bold">
                    <Zap className="w-3.5 h-3.5 fill-amber-500 text-amber-600" />
                    <span>
                      Fast Order Requested
                      {selectedOrder.deliveryDate ? ` • ${selectedOrder.deliveryDate}` : ''}
                      {selectedOrder.occasion ? ` (${selectedOrder.occasion})` : ''}
                    </span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => openFastOrderModal(selectedOrder)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#C6A16B] hover:bg-[#d4b07b] text-[#24130F] text-xs font-bold cursor-pointer shadow-xs"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>Request Fast Order</span>
                  </button>
                ))}

              {(selectedOrder.statusStep === 5 ||
                String(selectedOrder.status || '').toLowerCase() === 'delivered') &&
                (selectedOrder.damageClaimStatus ? (
                  <span className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-amber-50 border border-amber-300 text-amber-900 text-xs font-bold">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-700" />
                    <span>50% Cashback Claim: {selectedOrder.damageClaimStatus}</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => openDamageClaimModal(selectedOrder)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#704638]/30 bg-white hover:bg-[#FFF8EF] text-[#24130F] text-xs font-semibold cursor-pointer"
                  >
                    <Video className="w-3.5 h-3.5 text-[#704638]" />
                    <span>Report Broken / Melted (50% Cashback)</span>
                  </button>
                ))}

              {selectedOrder.status !== 'Cancelled' && (
                <button
                  type="button"
                  disabled={!canCancel}
                  title={
                    canCancel
                      ? 'Cancel Order'
                      : 'Cancellation disabled once customization & greeting printing begins'
                  }
                  onClick={() =>
                    canCancel &&
                    requestConfirm({
                      title: 'Cancel Order?',
                      message: `Cancel order #${selectedOrder.id}?`,
                      confirmLabel: 'Cancel Order',
                      cancelLabel: 'Keep Order',
                      onConfirm: () => cancelOrder(selectedOrder.id),
                    })
                  }
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold ${
                    canCancel
                      ? 'border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer'
                      : 'border border-[#704638]/15 text-[#704638]/55 bg-[#FFF8EF]/60 cursor-not-allowed'
                  }`}
                >
                  <Ban className="w-3.5 h-3.5" />
                  <span>{canCancel ? 'Cancel Order' : 'Printing Started (No Cancel)'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Courier Card */}
          <div className="bg-gradient-to-r from-[#F6EBDC] via-[#FFF8EF] to-[#F6EBDC] border-t border-[#C6A16B]/30 p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1 text-center sm:text-left">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#704638]">
                <ShieldCheck className="w-4 h-4 text-[#C6A16B]" />
                <span>SWEETIX Temperature-Protected Courier</span>
              </div>
              <p className="text-sm font-semibold text-[#24130F]">
                Insulated chocolate delivery &amp; sealed greeting care
              </p>
              <p className="text-xs text-[#704638]">
                Every customized bar &amp; separately printed greeting is inspected prior to dispatch.
              </p>
            </div>
            <CourierIllustration />
          </div>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // UNIFIED ALL ORDERS LIST VIEW
  // ---------------------------------------------------------------------------
  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-8">
      {!reviewModalOrder && !fastOrderModalOrder && !damageModalOrder && (
        <>
      <button
        type="button"
        onClick={() => navigateTo('account', { accountSection: null })}
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#704638] hover:text-[#24130F] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to My Account</span>
      </button>

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#704638]">
            Order Management &amp; Tracking
          </span>
          <h1 className="font-luxury text-3xl sm:text-4xl font-bold text-[#24130F] mt-0.5">
            My Orders &amp; Requests
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigateTo('custom-request')}
            className="px-3.5 py-2 rounded-full bg-[#191512] text-[#D4A359] text-xs font-bold cursor-pointer"
          >
            + Request Customization
          </button>
          <button
            type="button"
            onClick={() => navigateTo('requests-inbox')}
            className="px-3.5 py-2 rounded-full bg-white border border-[#704638]/20 text-[#24130F] text-xs font-semibold cursor-pointer"
          >
            Daily Requests Inbox
          </button>
          <p className="text-xs sm:text-sm text-[#704638]">
            <strong>{orders.length}</strong> orders
          </p>
        </div>
      </div>

      {/* Filter Tabs + My Custom Requests Tab */}
      <div className="flex flex-wrap items-center gap-2">
        {ORDER_FILTERS.map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                active
                  ? 'bg-[#24130F] text-[#FFF8EF] shadow-xs'
                  : 'bg-white text-[#38221D] border border-[#704638]/20 hover:border-[#C6A16B]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setFilter('custom-requests')}
          className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
            filter === 'custom-requests'
              ? 'bg-[#191512] text-[#D4A359] shadow-xs'
              : 'bg-white text-[#38221D] border border-[#D4A359]/50 hover:border-[#D4A359]'
          }`}
        >
          My Custom Requests ({customRequests.length})
        </button>
      </div>

      {/* Custom Requests Tab */}
      {filter === 'custom-requests' ? (
        customRequests.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#704638]/15 p-10 text-center space-y-3">
            <h2 className="font-luxury text-2xl font-bold text-[#24130F]">
              No Custom Requests Yet
            </h2>
            <p className="text-sm text-[#704638]">
              Want a bespoke hamper, wedding favor batch, or mixed retailer stock? Submit your vision!
            </p>
            <button
              type="button"
              onClick={() => navigateTo('custom-request')}
              className="px-6 py-2.5 rounded-full bg-[#191512] text-[#D4A359] text-sm font-bold cursor-pointer"
            >
              Request Your Own Customization →
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {customRequests.map((req) => {
              const stepIdx = Math.max(
                0,
                REQUEST_STATUS_STEPS.findIndex((s) => s.id === req.status)
              );
              return (
                <div
                  key={req.request_code}
                  className="bg-white rounded-3xl border border-[#704638]/15 p-5 space-y-3 shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-[#D4A359] bg-[#191512] px-2.5 py-0.5 rounded-full">
                        {req.request_code}
                      </span>
                      <h3 className="font-luxury text-lg font-bold text-[#24130F] mt-1">
                        {req.request_type}
                      </h3>
                      <p className="text-xs text-[#704638]">
                        {req.quantity} • {req.budget_range} • {req.city_pincode}
                      </p>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-[#F6F1E7] border border-[#D4A359]/45 text-xs font-bold text-[#191512]">
                      {REQUEST_STATUS_STEPS[stepIdx]?.label || 'Request Received'}
                    </span>
                  </div>
                  <div className="grid grid-cols-5 gap-1.5 pt-1">
                    {REQUEST_STATUS_STEPS.map((st, idx) => (
                      <div key={st.id} className="text-center space-y-1">
                        <div
                          className={`h-1.5 rounded-full ${
                            idx <= stepIdx ? 'bg-[#D4A359]' : 'bg-[#704638]/15'
                          }`}
                        />
                        <p className="text-[10px] font-semibold text-[#704638] truncate">
                          {st.label}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : filteredOrders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#704638]/15 p-10 text-center space-y-3">
          <Package className="w-10 h-10 text-[#C6A16B] mx-auto" />
          <h2 className="font-luxury text-2xl font-bold text-[#24130F]">
            {orders.length === 0 ? 'No Orders Placed Yet' : 'No Orders in This Filter'}
          </h2>
          <p className="text-sm text-[#704638]">
            Explore our handcrafted chocolates and track every step from crafting to delivery here.
          </p>
          <button
            type="button"
            onClick={() => (orders.length === 0 ? navigateTo('shop') : setFilter('all'))}
            className="px-6 py-2.5 rounded-full bg-[#24130F] text-[#FFF8EF] text-sm font-semibold cursor-pointer"
          >
            {orders.length === 0 ? 'Shop Chocolates' : 'Show All Orders'}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order, orderIndex) => {
            const totalItemsCount = order.items.reduce((s, i) => s + (i.quantity || 1), 0);
            const hasGreeting = order.items.some((i) => i.printedLetterName);
            const engravedItem = order.items.find((i) => i.customMessage);
            const isActiveOrder =
              order.status !== 'Delivered' &&
              order.status !== 'Cancelled' &&
              order.statusStep < 5;
            const latestActiveId =
              filteredOrders.find(
                (o) => o.status !== 'Delivered' && o.status !== 'Cancelled' && o.statusStep < 5
              )?.id || filteredOrders[0]?.id;
            const trackerExpanded =
              expandedTrackerIds[order.id] !== undefined
                ? expandedTrackerIds[order.id]
                : order.id === latestActiveId || (orderIndex === 0 && isActiveOrder);

            return (
              <article
                key={order.id}
                onClick={() => setActiveOrderId(order.id)}
                className="bg-white rounded-3xl border border-[#704638]/15 hover:border-[#C6A16B] p-4 sm:p-5 shadow-xs hover:shadow-md transition-all cursor-pointer space-y-4"
              >
                {/* Card Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#704638]/10 pb-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#C6A16B]">
                      Order #{order.id}
                    </p>
                    <p className="text-xs text-[#704638]">Placed on {order.placedDate}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {String(order.paymentStatus || '').toLowerCase() === 'paid' && (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Paid via Razorpay
                      </span>
                    )}
                    <span
                      className={`px-3 py-1 rounded-full text-[11px] font-bold border ${getStatusBadgeClass(
                        order
                      )}`}
                    >
                      {order.status}
                    </span>
                    <span className="font-bold text-base sm:text-lg text-[#24130F]">
                      ₹{order.total}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setExpandedBreakdownIds((prev) => ({
                          ...prev,
                          [order.id]: !prev[order.id],
                        }));
                      }}
                      className="px-2.5 py-1 rounded-full bg-[#FFF8EF] border border-[#704638]/20 text-[10px] font-bold text-[#704638] hover:text-[#24130F] hover:border-[#C6A16B] cursor-pointer"
                    >
                      {expandedBreakdownIds[order.id] ? 'Money Breakdown ▴' : 'Money Breakdown ▾'}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setExpandedTrackerIds((prev) => ({
                          ...prev,
                          [order.id]: !trackerExpanded,
                        }));
                      }}
                      className="px-2.5 py-1 rounded-full bg-[#24130F] text-[#EAC58D] border border-[#C6A16B]/50 text-[10px] font-bold hover:bg-[#38221D] cursor-pointer"
                    >
                      {trackerExpanded ? 'Hide Tracker ▴' : 'Live Tracker ▾'}
                    </button>
                  </div>
                </div>

                {expandedBreakdownIds[order.id] && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="rounded-2xl bg-[#FFF8EF] border border-[#C6A16B]/45 p-3.5 text-xs space-y-1.5"
                  >
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#704638]">
                      Money Breakdown
                    </p>
                    <div className="flex justify-between text-[#38221D]">
                      <span>Items Subtotal</span>
                      <span className="font-semibold">₹{order.subtotal || order.total}</span>
                    </div>
                    <div className="flex justify-between text-[#38221D]">
                      <span>Delivery Charges</span>
                      <span className="font-semibold">
                        {Number(order.deliveryFee || 0) === 0 ? 'FREE' : `₹${order.deliveryFee}`}
                      </span>
                    </div>
                    {Number(order.rewardDiscount || 0) > 0 && (
                      <div className="flex justify-between text-emerald-700 font-medium">
                        <span>
                          Reward Points Redeemed
                          {order.rewardPointsUsed ? ` (${order.rewardPointsUsed} pts)` : ''}
                        </span>
                        <span>-₹{order.rewardDiscount}</span>
                      </div>
                    )}
                    {Number(order.couponDiscount || order.discountAmount || 0) > 0 && (
                      <div className="flex justify-between text-emerald-700 font-medium gap-2">
                        <span className="truncate">
                          Coupons Applied
                          {order.couponCode ? ` (${order.couponCode})` : ''}
                        </span>
                        <span className="shrink-0">
                          -₹{order.couponDiscount || order.discountAmount}
                        </span>
                      </div>
                    )}
                    <div className="pt-1.5 border-t border-[#704638]/15 flex justify-between font-bold text-[#24130F]">
                      <span>Final Amount Paid</span>
                      <span className="text-emerald-700">₹{order.total}</span>
                    </div>
                    {order.razorpayPaymentId && (
                      <div className="pt-1 flex justify-between text-[11px] text-[#704638]">
                        <span>Razorpay Payment ID</span>
                        <span className="font-mono font-semibold text-[#24130F]">
                          {order.razorpayPaymentId}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* Thumbnails & Summary */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex -space-x-2 shrink-0">
                      {order.items.slice(0, 3).map((item, idx) => (
                        <div
                          key={idx}
                          className="w-14 h-14 rounded-xl overflow-hidden bg-[#FAF0DC] border-2 border-white shadow-xs"
                        >
                          <img
                            src={item.image || '/images/prod-1-bar.jpg'}
                            alt={item.name}
                            className="w-full h-full object-cover object-center"
                          />
                        </div>
                      ))}
                    </div>

                    <div className="min-w-0 space-y-1">
                      <p className="text-xs sm:text-sm font-bold text-[#24130F] truncate">
                        {order.items[0]?.name}
                        {order.items.length > 1 ? ` + ${order.items.length - 1} more` : ''}
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#704638]">
                        <span>
                          {totalItemsCount} {totalItemsCount === 1 ? 'item' : 'items'}
                        </span>
                        {engravedItem?.customMessage && (
                          <span className="px-2 py-0.5 rounded-full bg-[#FFF8EF] border border-[#C6A16B]/50 text-[#24130F] font-medium">
                            Engraved: &ldquo;{engravedItem.customMessage}&rdquo;
                          </span>
                        )}
                        {hasGreeting && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FFF8EF] border border-[#C6A16B]/50 text-[#24130F] font-medium">
                            <FileText className="w-3 h-3 text-[#C6A16B]" />
                            <span>Greeting Card</span>
                          </span>
                        )}
                        {order.items.some((i) => i.boxCoverEnabled || i.boxCoverFilePath) && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FFF8EF] border border-[#C6A16B]/50 text-[#24130F] font-medium">
                            <Layers className="w-3 h-3 text-[#C6A16B]" />
                            <span>Custom Box Cover</span>
                          </span>
                        )}
                        {order.isFastOrder && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-300 text-amber-900 font-bold">
                            <Zap className="w-3 h-3 fill-amber-500 text-amber-600" />
                            <span>
                              Fast Order Requested
                              {order.deliveryDate ? ` • ${order.deliveryDate}` : ''}
                            </span>
                          </span>
                        )}
                        {order.damageClaimStatus && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-300 text-amber-900 font-bold">
                            <AlertTriangle className="w-3 h-3 text-amber-700" />
                            <span>Claim: {order.damageClaimStatus}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2 shrink-0 w-full sm:w-auto">
                    {(order.statusStep === 5 ||
                      String(order.status || '').toLowerCase() === 'delivered') &&
                      !order.damageClaimStatus && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openDamageClaimModal(order);
                          }}
                          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-full border border-[#704638]/30 bg-white hover:bg-[#FFF8EF] text-[#24130F] text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <Video className="w-3.5 h-3.5 text-[#704638]" />
                          <span>Report Broken / Melted</span>
                        </button>
                      )}

                    {(order.statusStep === 5 ||
                      String(order.status || '').toLowerCase() === 'delivered') &&
                      (!reviewedOrderIds.includes(order.dbId) ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openReviewModal(order);
                          }}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-[#C6A16B] hover:bg-[#d4b07b] text-[#24130F] text-xs font-bold transition-colors cursor-pointer"
                        >
                          <Star className="w-3.5 h-3.5 fill-[#24130F]" />
                          <span>Write a Review (+15 Bonus Points)</span>
                        </button>
                      ) : (
                        <span className="inline-flex items-center justify-center gap-1 px-3.5 py-2 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                          <Check className="w-3.5 h-3.5" />
                          <span>✓ Reviewed (+15 Pts Earned)</span>
                        </span>
                      ))}

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        reorderOrder(order);
                      }}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full border border-[#C8963E] bg-[#FBF8F3] hover:bg-[#C8963E] text-[#231914] text-xs font-bold transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reorder Box</span>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openInvoice(order.id);
                      }}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full border border-[#E5D9C5] bg-white hover:bg-[#F3ECE1] text-[#231914] text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5 text-[#C8963E]" />
                      <span>View / Print Receipt</span>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveOrderId(order.id);
                      }}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#24130F] hover:bg-[#38221D] text-[#FFF8EF] text-xs sm:text-sm font-semibold transition-colors shrink-0 cursor-pointer"
                    >
                      <span>Track Order</span>
                      <ArrowRight className="w-4 h-4 text-[#C6A16B]" />
                    </button>
                  </div>
                </div>

                {trackerExpanded && (
                  <OrderTrackingStepper
                    status={order.status}
                    statusStep={order.statusStep}
                    placedDate={order.placedDate}
                    expectedDate={order.expectedDate}
                    deliveryDate={order.deliveryDate}
                    onNeedHelp={() => openSupportForOrder(order.id)}
                  />
                )}
              </article>
            );
          })}
        </div>
      )}
        </>
      )}

      {/* Delivered Order Review Full-Page Sub-View */}
      {reviewModalOrder && (
        <div className="max-w-xl mx-auto space-y-4">
          <button
            type="button"
            onClick={() => setReviewModalOrder(null)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#704638]/20 text-[#24130F] hover:border-[#C6A16B] text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#704638]" />
            <span>Back to My Orders</span>
          </button>
          <div className="bg-white rounded-3xl border border-[#C6A16B]/60 shadow-sm w-full overflow-hidden">
            <div className="bg-[#24130F] text-[#FFF8EF] px-5 py-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#C6A16B]">
                Order #{reviewModalOrder.id}
              </p>
              <h3 className="font-luxury text-lg font-bold">
                Write a Review (+15 Bonus Points)
              </h3>
            </div>

            <form onSubmit={handleSubmitOrderReview} className="p-5 space-y-4 bg-[#FFF8EF]">
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-white border border-[#704638]/15">
                <img
                  src={reviewModalOrder.items?.[0]?.image || '/images/prod-1-bar.jpg'}
                  alt={reviewModalOrder.items?.[0]?.name || 'SWEETIX Chocolate'}
                  className="w-12 h-12 rounded-xl object-cover shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#24130F] truncate">
                    {reviewModalOrder.items?.[0]?.name || 'SWEETIX Gift Order'}
                  </p>
                  <p className="text-[11px] text-[#704638]">
                    Verified Delivery • {reviewModalOrder.city || 'India'}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-bold text-[#24130F]">Your Rating</span>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="p-1 cursor-pointer"
                      aria-label={`Rate ${star} out of 5 stars`}
                    >
                      <Star
                        className={`w-6 h-6 transition-colors ${
                          star <= reviewRating
                            ? 'fill-[#C6A16B] text-[#C6A16B]'
                            : 'text-[#704638]/25'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#24130F]">Your Experience</label>
                <textarea
                  rows={3}
                  required
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Share how your loved one liked the engraving, taste, and packaging..."
                  className="w-full p-3 rounded-2xl bg-white border border-[#704638]/20 text-xs sm:text-sm text-[#24130F] focus:outline-none focus:border-[#C6A16B]"
                />
              </div>

              <button
                type="submit"
                disabled={submittingReview}
                className="w-full py-3 rounded-full bg-[#24130F] hover:bg-[#38221D] text-[#FFF8EF] text-xs sm:text-sm font-bold cursor-pointer disabled:opacity-60"
              >
                {submittingReview
                  ? 'Publishing Review...'
                  : 'Submit Verified Review & Claim +15 pts'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 50% Cashback Damage / Melt Claim Full-Page Sub-View */}
      {damageModalOrder && (
        <div className="max-w-xl mx-auto space-y-4">
          <button
            type="button"
            disabled={submittingDamageClaim}
            onClick={() => setDamageModalOrder(null)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#704638]/20 text-[#24130F] hover:border-[#C6A16B] text-xs sm:text-sm font-semibold cursor-pointer disabled:opacity-40"
          >
            <ArrowLeft className="w-4 h-4 text-[#704638]" />
            <span>Back to My Orders</span>
          </button>
          <div className="bg-white rounded-3xl border border-[#C6A16B]/60 shadow-sm w-full overflow-hidden">
            <div className="bg-[#24130F] text-[#FFF8EF] px-5 py-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#C6A16B]">
                Order #{damageModalOrder.id}
              </p>
              <h3 className="font-luxury text-lg font-bold">
                50% Cashback Claim (48 Hours)
              </h3>
            </div>

            <form onSubmit={handleSubmitDamageClaim} className="p-5 space-y-4 bg-[#FFF8EF]">
              <div className="p-3 rounded-2xl bg-amber-50 border border-amber-300 text-[11px] sm:text-xs text-amber-950 space-y-1">
                <p className="font-bold flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                  <span>Strict No Return Policy • Unboxing Video Required</span>
                </p>
                <p className="leading-relaxed">
                  Chocolates are non-returnable. To claim <strong>50% cashback</strong> for broken
                  or melted items, upload a clear, uninterrupted product opening video within{' '}
                  <strong>48 hours of delivery</strong>.
                </p>
              </div>

              <div className="space-y-1.5">
                <span className="block text-xs font-bold text-[#24130F]">
                  Upload Opening Video (.mp4, .webm, .mov • max 50MB)
                </span>
                <input
                  ref={damageFileInputRef}
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov"
                  className="hidden"
                  onChange={(e) => setDamageVideoFile(e.target.files?.[0] || null)}
                />
                <button
                  type="button"
                  disabled={submittingDamageClaim}
                  onClick={() => damageFileInputRef.current?.click()}
                  className="w-full py-3 px-4 rounded-2xl border-2 border-dashed border-[#C6A16B] bg-white hover:bg-[#FFF8EF] text-xs font-semibold text-[#24130F] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <Upload className="w-4 h-4 text-[#704638]" />
                  <span className="truncate">
                    {damageVideoFile ? damageVideoFile.name : 'Choose Unboxing Video File'}
                  </span>
                </button>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#24130F]">
                  Brief Issue Description (Optional)
                </label>
                <textarea
                  rows={2}
                  value={damageReason}
                  onChange={(e) => setDamageReason(e.target.value)}
                  placeholder="e.g., Chocolate bar arrived broken / heat-melted inside box..."
                  className="w-full p-3 rounded-2xl bg-white border border-[#704638]/20 text-xs sm:text-sm text-[#24130F] focus:outline-none focus:border-[#C6A16B]"
                />
              </div>

              {submittingDamageClaim && (
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold text-[#24130F]">
                    <span>Uploading opening video securely...</span>
                    <span>{damageUploadPct}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#704638]/15 overflow-hidden">
                    <div
                      className="h-full bg-[#C6A16B] transition-all duration-200"
                      style={{ width: `${damageUploadPct}%` }}
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={!damageVideoFile || submittingDamageClaim}
                className="w-full py-3 rounded-full bg-[#24130F] hover:bg-[#38221D] text-[#FFF8EF] text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submittingDamageClaim ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#C6A16B]" />
                ) : (
                  <Video className="w-4 h-4 text-[#C6A16B]" />
                )}
                <span>
                  {submittingDamageClaim
                    ? 'Submitting Claim...'
                    : 'Submit Video Claim (50% Cashback)'}
                </span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
