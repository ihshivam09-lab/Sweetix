import { ChevronDown, FileText, HelpCircle, RefreshCw, ShieldCheck, Truck, X } from 'lucide-react';
import { useEffect, useState } from 'react';

const FAQS = [
  {
    q: 'How do you keep chocolates from melting during delivery?',
    a: 'Every SWEETIX gift box is sealed in temperature-insulated thermal packaging with food-grade cold gel-pack lining so your artisanal chocolates arrive crisp, glossy, and unmelted.',
  },
  {
    q: 'Is the personalized photo card really free?',
    a: 'Yes — a complimentary high-gloss personalized photo & greeting card (₹0 launch offer) is included on our giftable chocolate boxes and custom hampers.',
  },
  {
    q: 'How long does delivery take & what is the shelf life?',
    a: 'Orders typically arrive within 2–5 business days across India (expected under 10 days for remote PINs). Our pure cocoa butter chocolates stay fresh for 45 days in a cool, dry place.',
  },
  {
    q: 'Can I customize a bulk gift hamper for birthdays or corporate events?',
    a: 'Yes! Use our interactive Custom Box Builder in Shop for bespoke hampers, or submit a Fast Order request for bulk birthday, wedding, and corporate gifting.',
  },
];

const POLICY_TABS = [
  {
    id: 'shipping',
    label: 'Shipping & Delivery',
    icon: Truck,
    title: 'Shipping & Delivery Policy',
    points: [
      'Handcrafted & dispatched within 24–48 hours of order confirmation with thermal gel-pack insulation.',
      'Standard delivery across India takes 2–5 business days (and up to 10 days for remote PIN codes).',
      'Live 5-step milestone tracking is available anytime inside your My Orders section.',
      'Orders above ₹499 qualify for complimentary insulated delivery.',
    ],
  },
  {
    id: 'refund',
    label: 'Cancellation & Refund',
    icon: RefreshCw,
    title: 'Cancellation & Refund Policy',
    points: [
      'Orders may be cancelled before handcrafting/customization begins inside My Orders or via Support.',
      'Because personalized engravings and printed photo cards are made to order, cancellations are not available once dispatched.',
      'If a package arrives damaged or melted in transit, report it within 24 hours with a photo for an instant free replacement or full refund.',
      'Approved refunds are credited to your original Razorpay payment method within 5–7 business days.',
    ],
  },
  {
    id: 'privacy',
    label: 'Privacy Policy',
    icon: ShieldCheck,
    title: 'Privacy Policy',
    points: [
      'We collect only your name, phone number, delivery address, and email strictly to craft, personalize, and deliver your orders.',
      'Uploaded greeting photos and engraving notes are used solely to print your keepsake card and are never shared with third parties.',
      'All online payments are processed securely through Razorpay’s PCI-DSS compliant checkout; SWEETIX never stores card or UPI credentials.',
    ],
  },
  {
    id: 'terms',
    label: 'Terms & Conditions',
    icon: FileText,
    title: 'Terms & Conditions',
    points: [
      'All SWEETIX chocolates are crafted with 100% pure cocoa butter and zero palm/vegetable oils.',
      'Reward points and 10-digit reward coupons are valid for 10 days from issuance unless otherwise stated.',
      'By placing an order on SWEETIX Chocolatier, you confirm that delivery contact details and custom card content are accurate and lawful.',
    ],
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section
      aria-label="Frequently Asked Questions"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-2"
    >
      <div className="rounded-[28px] border border-[#C6A16B]/30 bg-gradient-to-br from-[#24130F] via-[#1C0E0B] to-[#140803] p-5 sm:p-8 text-[#FFF8EF] shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-[#EAC58D]">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Customer Trust</span>
            </p>
            <h2 className="font-luxury text-2xl sm:text-3xl font-bold mt-1">
              Frequently Asked Questions
            </h2>
          </div>
          <p className="text-xs text-[#FFF8EF]/65">
            Pure cocoa butter craft, cold-pack shipping &amp; free photo cards.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.q}
                className="rounded-2xl border border-[#EAC58D]/20 bg-white/5 overflow-hidden transition-colors hover:border-[#EAC58D]/45"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-3 p-4 text-left cursor-pointer"
                >
                  <span className="text-xs sm:text-sm font-semibold text-[#FFF8EF] leading-snug">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 text-[#EAC58D] transition-transform duration-300 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 text-xs sm:text-[13px] text-[#FFF8EF]/75 leading-relaxed border-t border-white/10 pt-2.5">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default function PoliciesAndFaqModal({ activePolicy, onSelectPolicy, onClose }) {
  useEffect(() => {
    if (!activePolicy) return undefined;
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [activePolicy, onClose]);

  if (!activePolicy) return null;

  const current = POLICY_TABS.find((t) => t.id === activePolicy) || POLICY_TABS[0];
  const ActiveIcon = current.icon;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={current.title}
      className="fixed inset-0 z-[85] flex items-center justify-center p-3 sm:p-5 bg-[#140803]/75 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-[28px] border border-[#EAC58D]/35 bg-gradient-to-br from-[#24130F] via-[#1B0D09] to-[#140803] text-[#FFF8EF] p-5 sm:p-7 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-[#EAC58D]/20 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAC58D]/15 border border-[#EAC58D]/35 text-[#EAC58D]">
              <ActiveIcon className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#EAC58D]">
                SWEETIX Legal &amp; Care
              </p>
              <h3 className="font-luxury text-lg sm:text-xl font-bold">{current.title}</h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close policies modal"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#EAC58D]/30 bg-white/5 text-[#FFF8EF] hover:border-[#EAC58D] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Policy Tabs */}
        <div className="flex flex-wrap gap-2 py-4">
          {POLICY_TABS.map((tab) => {
            const active = tab.id === current.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectPolicy(tab.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-[#EAC58D] text-[#140803]'
                    : 'bg-white/5 border border-white/15 text-[#FFF8EF]/80 hover:border-[#EAC58D]/50'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <ul className="space-y-3 text-xs sm:text-sm text-[#FFF8EF]/85 leading-relaxed">
          {current.points.map((point, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2.5 rounded-2xl border border-white/10 bg-white/5 p-3.5"
            >
              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#EAC58D]" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
