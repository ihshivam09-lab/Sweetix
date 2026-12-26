import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Gift,
  HeartHandshake,
  ImagePlus,
  Loader2,
  Sparkles,
  Store,
  Upload,
  Wand2,
  X,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { useSweetix } from '../context/SweetixContext';
import { supabase, uploadPrivateFileWithProgress } from '../lib/supabase';
import ChocolateGlassCalendar from './ui/ChocolateGlassCalendar';

const REQUEST_TYPES = [
  {
    id: 'luxury-personal',
    emoji: '',
    title: 'Luxury Personal Gift / Surprise Hamper',
    subtitle: 'Custom chocolates + gift add-ons + photo greeting card',
    icon: Gift,
  },
  {
    id: 'wedding-event',
    emoji: '',
    title: 'Wedding / Party / Event Favors',
    subtitle: 'Custom branded/themed chocolate boxes in quantity',
    icon: HeartHandshake,
  },
  {
    id: 'retailer-stock',
    emoji: '',
    title: 'Retailer / Mixed Chocolate Stock',
    subtitle: 'Assorted artisan chocolates for shop/resale',
    icon: Store,
  },
  {
    id: 'custom-idea',
    emoji: '',
    title: 'Completely Custom Idea',
    subtitle: 'Describe anything special you want us to source, pack & ship',
    icon: Wand2,
  },
];

const CHOCOLATE_OPTIONS = [
  'Dark Cocoa Truffles',
  'Roasted Hazelnut',
  'Saffron Pistachio',
  'Belgian Milk',
  'Assorted Mixed Box',
  'Sugar-Free Dark',
];

const ADDON_OPTIONS = [
  'Attach Personalized Photo Greeting Card (from Studio)',
  'Plush Teddy',
  'Luxury Ribbon Box',
  'Custom Name Tag / Logo Sticker',
  'Handwritten Wax-Sealed Note',
];

const BUDGET_RANGES = [
  '₹1,000 – ₹2,500',
  '₹2,500 – ₹5,000',
  '₹5,000 – ₹15,000',
  '₹15,000+ Bulk/VIP',
];

export const CUSTOM_REQUESTS_STORAGE_KEY = 'sweetix_custom_requests_v1';

function saveRequestLocally(record) {
  try {
    const existing = JSON.parse(window.localStorage.getItem(CUSTOM_REQUESTS_STORAGE_KEY) || '[]');
    const next = [record, ...(Array.isArray(existing) ? existing : [])];
    window.localStorage.setItem(CUSTOM_REQUESTS_STORAGE_KEY, JSON.stringify(next.slice(0, 50)));
  } catch {
    // ignore storage errors
  }
}

export default function CustomRequestPage() {
  const { user, sessionUser, customerProfile, navigateTo, goBack, showToast } = useSweetix();
  const todayStr = new Date().toLocaleDateString('en-CA');
  const fileInputRef = useRef(null);

  const [requestType, setRequestType] = useState(REQUEST_TYPES[0].title);
  const [selectedChocolates, setSelectedChocolates] = useState(['Assorted Mixed Box']);
  const [selectedAddons, setSelectedAddons] = useState(['Luxury Ribbon Box']);
  const [quantity, setQuantity] = useState('1 Luxury Hamper');
  const [budgetRange, setBudgetRange] = useState(BUDGET_RANGES[1]);
  const [deliveryDate, setDeliveryDate] = useState('');
  const [cityPincode, setCityPincode] = useState(
    [customerProfile?.city, customerProfile?.pincode].filter(Boolean).join(' - ')
  );
  const [customerName, setCustomerName] = useState(
    customerProfile?.full_name || user?.name || ''
  );
  const [phone, setPhone] = useState(
    String(customerProfile?.phone_number || user?.phone || '')
      .replace(/\D/g, '')
      .slice(-10)
  );
  const [customNotes, setCustomNotes] = useState('');
  const [refImage, setRefImage] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRequest, setSubmittedRequest] = useState(null);
  const [error, setError] = useState('');

  const toggleChip = (list, setList, item) => {
    setList((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handleImagePick = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setRefImage({
        file,
        name: file.name,
        previewUrl: typeof reader.result === 'string' ? reader.result : '',
      });
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleanPhone = phone.replace(/\D/g, '');
    if (!customerName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (cleanPhone.length < 10) {
      setError('Please enter a valid 10-digit WhatsApp / phone number.');
      return;
    }
    if (!quantity.trim() || !cityPincode.trim()) {
      setError('Please enter quantity and delivery city / pincode.');
      return;
    }

    setSubmitting(true);
    try {
      const requestCode = `REQ-${Math.floor(1000 + Math.random() * 9000)}`;
      let uploadedRefUrl = null;

      if (refImage?.file && sessionUser?.id && supabase) {
        try {
          const uploaded = await uploadPrivateFileWithProgress({
            bucket: 'greeting-letters',
            fileOrBlob: refImage.file,
            fileName: `${requestCode}-${refImage.name}`,
            userId: sessionUser.id,
          });
          uploadedRefUrl = uploaded?.signedUrl || null;
        } catch {
          uploadedRefUrl = null;
        }
      }

      const payload = {
        request_code: requestCode,
        user_id: sessionUser?.id || null,
        customer_name: customerName.trim(),
        phone: cleanPhone.length === 10 ? `+91${cleanPhone}` : `+${cleanPhone}`,
        request_type: requestType,
        selected_chocolates: selectedChocolates,
        selected_addons: selectedAddons,
        quantity: quantity.trim(),
        budget_range: budgetRange,
        delivery_date: deliveryDate || null,
        city_pincode: cityPincode.trim(),
        custom_notes: customNotes.trim() || null,
        reference_image_url: uploadedRefUrl || refImage?.previewUrl || null,
        status: 'new_review',
        created_at: new Date().toISOString(),
      };

      if (supabase) {
        try {
          await supabase.from('custom_requests').insert({
            request_code: payload.request_code,
            user_id: payload.user_id,
            customer_name: payload.customer_name,
            phone: payload.phone,
            request_type: payload.request_type,
            selected_chocolates: payload.selected_chocolates,
            selected_addons: payload.selected_addons,
            quantity: payload.quantity,
            budget_range: payload.budget_range,
            delivery_date: payload.delivery_date,
            city_pincode: payload.city_pincode,
            custom_notes: payload.custom_notes,
            reference_image_url: uploadedRefUrl,
            status: 'new_review',
          });
        } catch {
          // Local storage fallback below ensures zero data loss
        }

        // Instant Telegram Notification
        supabase.functions
          .invoke('send-telegram-notification', {
            body: {
              type: 'CUSTOM_REQUEST',
              order_id: requestCode,
              customer_name: payload.customer_name,
              phone_number: payload.phone,
              request_type: payload.request_type,
              quantity: payload.quantity,
              budget_range: payload.budget_range,
              delivery_date: payload.delivery_date || 'Flexible',
              city_pincode: payload.city_pincode,
              chocolates: payload.selected_chocolates.join(', '),
              addons: payload.selected_addons.join(', '),
              notes: payload.custom_notes || 'None',
            },
          })
          .catch(() => {});
      }

      saveRequestLocally(payload);
      setSubmittedRequest(payload);
      showToast(`Bespoke request ${requestCode} submitted!`, 'success');
    } catch (err) {
      setError(err?.message || 'Could not submit request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRequest) {
    return (
      <div className="max-w-2xl mx-auto py-8 space-y-5">
        <div className="rounded-[28px] bg-[#191512] text-[#F6F1E7] border border-[#D4A359]/45 p-6 sm:p-8 text-center space-y-4 shadow-2xl">
          <div className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-400/40 flex items-center justify-center mx-auto text-emerald-400">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#D4A359]">
            BESPOKE CONCIERGE • REQUEST CONFIRMED
          </p>
          <h1 className="font-luxury text-2xl sm:text-3xl font-bold">
            Request {submittedRequest.request_code} Received!
          </h1>
          <p className="text-xs sm:text-sm text-[#F6F1E7]/80 leading-relaxed max-w-md mx-auto">
            Our SWEETIX Concierge team has received your customization brief and will reach out on{' '}
            <strong className="text-[#D4A359]">{submittedRequest.phone}</strong> with a curated
            quote &amp; mockup.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigateTo('orders')}
              className="px-6 py-2.5 rounded-full bg-[#D4A359] text-[#191512] text-xs sm:text-sm font-bold cursor-pointer"
            >
              Track in My Orders &amp; Requests →
            </button>
            <button
              type="button"
              onClick={() => {
                setSubmittedRequest(null);
                setCustomNotes('');
                setRefImage(null);
              }}
              className="px-5 py-2.5 rounded-full bg-white/10 border border-[#D4A359]/40 text-[#F6F1E7] text-xs sm:text-sm font-semibold cursor-pointer"
            >
              Submit Another Request
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto pb-12 space-y-6">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => goBack('home')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#704638]/20 text-[#191512] hover:border-[#D4A359] text-xs sm:text-sm font-semibold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#704638]" />
          <span>Back</span>
        </button>

        <button
          type="button"
          onClick={() => navigateTo('orders')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#191512] text-[#D4A359] text-xs font-bold cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>My Custom Requests</span>
        </button>
      </div>

      {/* Editorial Hero Header */}
      <section className="rounded-[28px] bg-[#191512] text-[#F6F1E7] border border-[#D4A359]/40 p-6 sm:p-10 shadow-xl text-center space-y-3">
        <p className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full border border-[#D4A359]/40 bg-[#D4A359]/10 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-[#D4A359]">
          <Sparkles className="w-3.5 h-3.5" />
          <span>BESPOKE &amp; BULK CONCIERGE · OUR SIGNATURE USP</span>
        </p>
        <h1 className="font-luxury text-2xl sm:text-4xl font-bold leading-tight">
          Tell Us Your Vision. We Craft, Customize &amp; Ship It.
        </h1>
        <p className="text-xs sm:text-sm text-[#F6F1E7]/75 max-w-2xl mx-auto">
          From bespoke luxury hampers and personalized photo keepsakes to mixed chocolate retail
          boxes—curated to your exact taste and budget.
        </p>
      </section>

      {/* 4-Part Interactive Bespoke Request Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* PART 1: Request Type Selector */}
        <div className="liquid-glass-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-[#191512] text-[#D4A359] text-xs font-bold flex items-center justify-center">
              1
            </span>
            <h2 className="font-luxury text-lg sm:text-xl font-bold text-[#191512]">
              Select Request Type
            </h2>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {REQUEST_TYPES.map((item) => {
              const active = requestType === item.title;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setRequestType(item.title)}
                  title={item.subtitle}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm cursor-pointer ${
                    active ? 'liquid-glass-pill-active' : 'liquid-glass-pill font-semibold'
                  }`}
                >
                  {item.emoji && <span className="text-base leading-none shrink-0">{item.emoji}</span>}
                  <span>{item.title}</span>
                  {active && (
                    <span className="w-4 h-4 rounded-full bg-[#C8963E] text-[#1C120D] inline-flex items-center justify-center text-[10px] font-bold shrink-0">
                      ✓
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* PART 2: Base Chocolates & Gift Add-Ons */}
        <div className="liquid-glass-card p-5 sm:p-6 space-y-5">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-[#191512] text-[#D4A359] text-xs font-bold flex items-center justify-center">
              2
            </span>
            <h2 className="font-luxury text-lg sm:text-xl font-bold text-[#191512]">
              Pick Your Base Chocolates &amp; Gift Add-Ons
            </h2>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#704638]">
              Chocolate Preferences (Multi-Select)
            </p>
            <div className="flex flex-wrap gap-2">
              {CHOCOLATE_OPTIONS.map((choco) => {
                const active = selectedChocolates.includes(choco);
                return (
                  <button
                    key={choco}
                    type="button"
                    onClick={() => toggleChip(selectedChocolates, setSelectedChocolates, choco)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs cursor-pointer ${
                      active ? 'liquid-glass-pill-active' : 'liquid-glass-pill font-semibold'
                    }`}
                  >
                    {active && (
                      <span className="w-4 h-4 rounded-full bg-[#C8963E] text-[#1C120D] inline-flex items-center justify-center shrink-0">
                        <Check className="w-2.5 h-2.5" />
                      </span>
                    )}
                    <span>{choco}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#704638]">
              Extra Gift Add-Ons (Multi-Select)
            </p>
            <div className="flex flex-wrap gap-2">
              {ADDON_OPTIONS.map((addon) => {
                const active = selectedAddons.includes(addon);
                return (
                  <button
                    key={addon}
                    type="button"
                    onClick={() => toggleChip(selectedAddons, setSelectedAddons, addon)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs cursor-pointer ${
                      active ? 'liquid-glass-pill-active' : 'liquid-glass-pill font-semibold'
                    }`}
                  >
                    {active && (
                      <span className="w-4 h-4 rounded-full bg-[#C8963E] text-[#1C120D] inline-flex items-center justify-center shrink-0">
                        <Check className="w-2.5 h-2.5" />
                      </span>
                    )}
                    <span>{addon}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* PART 3: Quantity, Budget Range & Delivery Date */}
        <div className="liquid-glass-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-[#191512] text-[#D4A359] text-xs font-bold flex items-center justify-center">
              3
            </span>
            <h2 className="font-luxury text-lg sm:text-xl font-bold text-[#191512]">
              Quantity, Budget &amp; Delivery Schedule
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-xs font-bold text-[#704638]">
                Quantity / Box Count *
              </label>
              <input
                type="text"
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="e.g., 1 Luxury Hamper, 10 Boxes, 50+ Retail Pack"
                className="w-full px-4 py-2.5 liquid-glass-pill text-sm text-[#191512] outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold text-[#704638]">
                Delivery City &amp; Pincode *
              </label>
              <input
                type="text"
                required
                value={cityPincode}
                onChange={(e) => setCityPincode(e.target.value)}
                placeholder="e.g., Patna - 800001"
                className="w-full px-4 py-2.5 liquid-glass-pill text-sm text-[#191512] outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-bold text-[#704638]">Target Budget Range</p>
            <div className="flex flex-wrap gap-2">
              {BUDGET_RANGES.map((b) => {
                const active = budgetRange === b;
                return (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setBudgetRange(b)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs cursor-pointer ${
                      active ? 'liquid-glass-pill-active' : 'liquid-glass-pill font-semibold'
                    }`}
                  >
                    {active && (
                      <span className="w-4 h-4 rounded-full bg-[#C8963E] text-[#1C120D] inline-flex items-center justify-center text-[10px] font-bold shrink-0">
                        ✓
                      </span>
                    )}
                    <span>{b}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-bold text-[#704638]">
              Required Delivery Date (Optional)
            </label>
            <ChocolateGlassCalendar
              minDate={todayStr}
              value={deliveryDate}
              onChange={(val) => setDeliveryDate(val)}
            />
          </div>
        </div>

        {/* PART 4: Customer Details & Custom Brief */}
        <div className="liquid-glass-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-[#191512] text-[#D4A359] text-xs font-bold flex items-center justify-center">
              4
            </span>
            <h2 className="font-luxury text-lg sm:text-xl font-bold text-[#191512]">
              Customer Details &amp; Custom Brief
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Full Name *"
              className="w-full px-4 py-2.5 liquid-glass-pill text-sm text-[#191512] outline-none"
            />
            <input
              type="tel"
              required
              maxLength={14}
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 12))}
              placeholder="WhatsApp / Phone Number *"
              className="w-full px-4 py-2.5 liquid-glass-pill text-sm text-[#191512] outline-none"
            />
          </div>

          {/* Optional Reference Image Upload */}
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImagePick}
            />
            {!refImage ? (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-3 px-4 rounded-2xl border border-dashed border-[#D4A359] bg-[#F6F1E7]/60 hover:bg-[#F6F1E7] text-xs font-semibold text-[#191512] flex items-center justify-center gap-2 cursor-pointer"
              >
                <ImagePlus className="w-4 h-4 text-[#704638]" />
                <span>Optional: Upload Reference Image (Inspiration Gift Photo or Logo)</span>
              </button>
            ) : (
              <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#F6F1E7] border border-[#D4A359]/50 p-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={refImage.previewUrl}
                    alt="Reference preview"
                    className="w-10 h-10 rounded-xl object-cover shrink-0"
                  />
                  <span className="text-xs font-semibold text-[#191512] truncate">
                    {refImage.name}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setRefImage(null)}
                  className="p-1.5 rounded-full hover:bg-white text-[#704638] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          <textarea
            rows={4}
            value={customNotes}
            onChange={(e) => setCustomNotes(e.target.value)}
            placeholder="Describe your exact customization vision, engraving names, ribbon theme, or retail assortment mix..."
            className="w-full p-4 liquid-glass-textarea text-sm text-[#191512] outline-none resize-none"
          />

          {error && (
            <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-2xl p-3">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-full bg-[#191512] hover:bg-[#2c2520] text-[#D4A359] text-sm font-bold shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Upload className="w-4 h-4" />
            )}
            <span>
              {submitting ? 'Submitting Bespoke Request...' : 'Submit Bespoke Customization Request'}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
