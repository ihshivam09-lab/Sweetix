import {
  ArrowLeft,
  CheckCircle2,
  Database,
  FileText,
  Lock,
  Mail,
  MapPin,
  PackageCheck,
  Phone,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useEffect } from 'react';
import { useSweetix } from '../context/SweetixContext';

const TERMS_SECTIONS = [
  {
    id: 'account',
    title: '1. Account Access & Security Responsibilities',
    body: 'Members access SWEETIX using verified Email/Password accounts or Google Sign-In powered by Firebase Authentication. Email/Password registrants must verify their email address before completing sign-in. You are responsible for safeguarding your account password and notifying SWEETIX Support immediately if you suspect unauthorized access.',
  },
  {
    id: 'engraving',
    title: '2. Custom Chocolate Engraving & Customer Spelling Responsibility',
    body: 'Direct chocolate engraving is handcrafted exclusively on eligible customizable products marked with the "Custom Engraving Available" option on our storefront (as configured in our catalog, which may expand over time as new personalized creations are introduced). Because engraved chocolates are handcrafted to order, customers bear sole responsibility for reviewing and confirming exact spelling, names, punctuation, and engraving style before submitting checkout.',
  },
  {
    id: 'content',
    title: '3. Prohibited & Offensive Content Rules (Letters, Photos & Box Covers)',
    body: 'Every SWEETIX order includes complimentary printing of your uploaded greeting letter or photo (JPG, PNG, or PDF up to 5 MB), printed separately on card stock inside your gift box, plus optional Custom Chocolate Box Cover lid printing. You confirm that you hold rights or permission for any content uploaded. SWEETIX strictly prohibits and reserves the right to cancel orders containing abusive, hateful, explicit, defamatory, or copyright-infringing text or imagery.',
  },
  {
    id: 'pricing',
    title: '4. Pricing in INR (₹), Pack Minimums & Prepaid Checkout Terms',
    body: 'All prices are displayed in Indian Rupees (₹) directly from our live catalog, with applicable pack minimums (such as 2-pack minimums on Celebration Series products) enforced automatically. Custom Chocolate Box Cover printing adds a flat live add-on fee per box (shown on the product page and checkout). SWEETIX accepts online / UPI prepaid orders only — Cash on Delivery (COD) is not available.',
  },
  {
    id: 'cancellation',
    title: '5. Order Cancellation Policy (Before Crafting Begins)',
    body: 'Orders may only be cancelled while the order status remains in the initial "Order Placed" stage prior to crafting, engraving, or card printing. Once an order advances to "Customization in Progress" or beyond, cancellation is no longer available.',
  },
  {
    id: 'no-return',
    title: '6. No Return Policy & 50% Damage/Melt Cashback Guarantee (48 Hours)',
    body: 'Due to the perishable, edible, and custom-crafted nature of SWEETIX chocolates, we follow a strict No Return Policy — delivered orders cannot be returned or exchanged. However, if your chocolate arrives broken or melted during transit, you are eligible for a 50% Cashback Guarantee provided you submit a claim within 48 hours of delivery along with a clear, uninterrupted product opening (unboxing) video showing the sealed package and damaged contents. You can submit your video claim directly inside My Orders → Report Broken / Melted (50% Cashback).',
  },
];

const DATA_COLLECTION_ROWS = [
  {
    icon: Mail,
    field: 'Full Name & Email Address',
    purpose:
      'Used for account authentication (via Firebase Auth), email verification & password resets, order receipts, and support updates. Only your public @username and gift totals appear on the Top Gifters Leaderboard.',
  },
  {
    icon: Phone,
    field: '10-Digit Mobile Number (+91)',
    purpose:
      'Used strictly for order confirmation calls, customization verification if clarification is needed, and courier delivery coordination. Your mobile number is never sold or shared for third-party marketing or spam.',
  },
  {
    icon: MapPin,
    field: 'Delivery Address & Google Map Coordinates',
    purpose:
      'Used exclusively to verify delivery pincode feasibility, schedule insulated dispatch, and guide our courier partner to your exact doorstep location pin.',
  },
  {
    icon: FileText,
    field: 'Custom Engraving Text & Private Letters / Box Cover Uploads',
    purpose:
      'Stored securely inside private, access-controlled storage buckets (greeting-letters and box-covers) visible only to you and the SWEETIX crafting team strictly to engrave, print, and fulfill your order.',
  },
];

export default function LegalScreen() {
  const {
    legalSection,
    setLegalSection,
    legalReturnState,
    closeLegalPage,
    navigateTo,
    storeSettings,
    catalogProducts,
    boxCoverAddonPrice,
  } = useSweetix();

  const eligibleCustomizableProducts = (catalogProducts || []).filter(
    (p) => p.canEngraveChocolate
  );

  const supportEmail = storeSettings?.supportEmail || 'sweetix.care@gmail.com';
  const instagramHandle = storeSettings?.instagramHandle || '_sweetixofficial';
  const instagramUrl =
    storeSettings?.instagramUrl || `https://www.instagram.com/${instagramHandle}`;
  const mailHref = `mailto:${supportEmail}?subject=${encodeURIComponent(
    'SWEETIX Order & Gifting Inquiry'
  )}`;

  useEffect(() => {
    if (legalSection === 'privacy') {
      const el = document.getElementById('sweetix-privacy-section');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (legalSection === 'terms') {
      const el = document.getElementById('sweetix-terms-section');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [legalSection]);

  const showTerms = legalSection === 'all' || legalSection === 'terms';
  const showPrivacy = legalSection === 'all' || legalSection === 'privacy';

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-8">
      {/* Top Back Bar & Header */}
      <div className="bg-[#24130F] text-[#FFF8EF] rounded-3xl p-5 sm:p-7 border border-[#C6A16B]/40 shadow-lg space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={closeLegalPage}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-[#C6A16B]/40 text-xs sm:text-sm font-semibold text-[#FFF8EF] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#C6A16B]" />
            <span>{legalReturnState?.reopenAuth ? 'Back to Sign In' : 'Back'}</span>
          </button>

          <div className="flex items-center gap-1.5 bg-white/10 p-1 rounded-full">
            {[
              { id: 'all', label: 'All Legal' },
              { id: 'terms', label: 'Terms & Conditions' },
              { id: 'privacy', label: 'Privacy Policy' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setLegalSection(tab.id)}
                className={`px-3 sm:px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                  legalSection === tab.id
                    ? 'bg-[#C6A16B] text-[#24130F]'
                    : 'text-[#F6EBDC] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5 pt-1">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#C6A16B] font-bold flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>SWEETIX Customer Charter &amp; Data Protection</span>
          </p>
          <h1 className="font-luxury text-2xl sm:text-3xl font-bold">
            Terms &amp; Conditions and Privacy Policy
          </h1>
          <p className="text-xs sm:text-sm text-[#F6EBDC]/80 max-w-2xl">
            Complete transparency on every piece of information collected for your chocolate gift
            orders, delivery pin guidance, private greeting storage, and order policies.
          </p>
        </div>
      </div>

      {/* Terms & Conditions Section */}
      {showTerms && (
        <section
          id="sweetix-terms-section"
          className="bg-white rounded-3xl p-5 sm:p-8 border border-[#704638]/15 shadow-xs space-y-5"
        >
          <div className="flex items-center gap-3 pb-4 border-b border-[#704638]/15">
            <div className="w-10 h-10 rounded-2xl bg-[#FFF8EF] border border-[#C6A16B]/50 flex items-center justify-center shrink-0">
              <PackageCheck className="w-5 h-5 text-[#24130F]" />
            </div>
            <div>
              <h2 className="font-luxury text-xl sm:text-2xl font-bold text-[#24130F]">
                Terms &amp; Conditions
              </h2>
              <p className="text-xs text-[#704638]">
                Governing SWEETIX accounts, custom chocolate engraving, uploads, pricing, and orders
              </p>
            </div>
          </div>

          <div className="grid gap-4">
            {TERMS_SECTIONS.map((item) => (
              <div
                key={item.title}
                className={`p-4 sm:p-5 rounded-2xl border space-y-2 ${
                  item.id === 'no-return'
                    ? 'bg-[#24130F] text-[#FFF8EF] border-[#C6A16B]/50'
                    : 'bg-[#FFF8EF]/70 border-[#704638]/10'
                }`}
              >
                <h3
                  className={`text-sm sm:text-base font-bold ${
                    item.id === 'no-return' ? 'text-[#C6A16B]' : 'text-[#24130F]'
                  }`}
                >
                  {item.title}
                </h3>
                <p
                  className={`text-xs sm:text-sm leading-relaxed ${
                    item.id === 'no-return' ? 'text-[#F6EBDC]/90' : 'text-[#38221D]'
                  }`}
                >
                  {item.body}
                </p>
                {item.id === 'engraving' && eligibleCustomizableProducts.length > 0 && (
                  <div className="pt-2 border-t border-[#704638]/15">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#704638] mb-1.5">
                      Currently Eligible Customizable Products:
                    </p>
                    <ul className="flex flex-wrap gap-1.5">
                      {eligibleCustomizableProducts.map((prod) => (
                        <li
                          key={prod.id}
                          className="px-2.5 py-1 rounded-full bg-white border border-[#C6A16B]/50 text-[11px] font-semibold text-[#24130F]"
                        >
                          #{prod.productNumber ? `${prod.productNumber} ` : ''}
                          {prod.name}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {item.id === 'pricing' && (
                  <p className="text-[11px] font-semibold text-[#704638] pt-1">
                    Current Custom Chocolate Box Cover add-on: +₹{Number(boxCoverAddonPrice || 100)}{' '}
                    per box.
                  </p>
                )}
              </div>
            ))}
          </div>

          {/* Dedicated Refund & Cancellation Summary Box */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#FFF8EF] border-2 border-[#C6A16B]/50 space-y-2">
            <h3 className="text-sm sm:text-base font-bold text-[#24130F] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#C6A16B] shrink-0" />
              <span>Refund &amp; Cancellation Policy Summary</span>
            </h3>
            <ul className="space-y-1.5 text-xs sm:text-sm text-[#38221D] list-disc pl-5">
              <li>
                <strong>Cancellations:</strong> Permitted strictly during the initial{' '}
                <em>Order Placed</em> stage before crafting or engraving begins.
              </li>
              <li>
                <strong>No Return Policy:</strong> Edible, perishable, and customized chocolates
                cannot be returned or exchanged after delivery.
              </li>
              <li>
                <strong>50% Damage/Melt Cashback (48 Hours):</strong> If an order arrives broken or
                melted, upload a clear, uninterrupted product opening video inside{' '}
                <strong>My Orders</strong> within <strong>48 hours of delivery</strong> to claim a{' '}
                <strong>50% cashback</strong> on the affected order.
              </li>
            </ul>
          </div>
        </section>
      )}

      {/* Privacy Policy & Data Transparency Section */}
      {showPrivacy && (
        <section
          id="sweetix-privacy-section"
          className="bg-white rounded-3xl p-5 sm:p-8 border border-[#704638]/15 shadow-xs space-y-6"
        >
          <div className="flex items-center gap-3 pb-4 border-b border-[#704638]/15">
            <div className="w-10 h-10 rounded-2xl bg-[#FFF8EF] border border-[#C6A16B]/50 flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5 text-[#24130F]" />
            </div>
            <div>
              <h2 className="font-luxury text-xl sm:text-2xl font-bold text-[#24130F]">
                Privacy Policy &amp; Data Transparency
              </h2>
              <p className="text-xs text-[#704638]">
                Data we collect, why we collect it, and how you control or delete your information
              </p>
            </div>
          </div>

          {/* Data We Collect & Why */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#704638] flex items-center gap-2">
              <Database className="w-4 h-4 text-[#C6A16B]" />
              <span>Data We Collect &amp; Why</span>
            </h3>

            <div className="grid sm:grid-cols-2 gap-3.5">
              {DATA_COLLECTION_ROWS.map((row) => {
                const Icon = row.icon;
                return (
                  <div
                    key={row.field}
                    className="p-4 rounded-2xl bg-[#FFF8EF] border border-[#C6A16B]/35 space-y-2"
                  >
                    <div className="flex items-center gap-2">
                      <Icon className="w-4 h-4 text-[#704638] shrink-0" />
                      <h4 className="text-xs sm:text-sm font-bold text-[#24130F]">{row.field}</h4>
                    </div>
                    <p className="text-xs text-[#38221D] leading-relaxed">{row.purpose}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Zero Third-Party Spam + User Rights */}
          <div className="grid sm:grid-cols-2 gap-4 pt-1">
            <div className="p-4 sm:p-5 rounded-2xl bg-[#24130F] text-[#FFF8EF] space-y-2">
              <div className="flex items-center gap-2 text-[#C6A16B]">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <h4 className="text-sm font-bold">Strict Privacy &amp; No Third-Party Spam</h4>
              </div>
              <p className="text-xs text-[#F6EBDC]/85 leading-relaxed">
                SWEETIX never sells, rents, or distributes your phone number, email address,
                delivery coordinates, or private greeting uploads to advertisers or third-party
                telemarketers. Google Maps integration is subject to the Google Privacy Policy and
                Google Maps Additional Terms of Service.
              </p>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-[#FFF8EF] border border-[#704638]/20 space-y-2.5">
              <div className="flex items-center gap-2 text-[#24130F]">
                <Trash2 className="w-4 h-4 text-[#704638] shrink-0" />
                <h4 className="text-sm font-bold">Your Rights: Update or Delete Data</h4>
              </div>
              <p className="text-xs text-[#38221D] leading-relaxed">
                You can update your mobile number, saved delivery addresses, and map pins anytime
                under <strong>My Account → Edit Profile &amp; Settings</strong> and{' '}
                <strong>Saved Addresses</strong>, enable automatic post-delivery deletion of uploaded
                letters, or request permanent account and uploaded-file deletion via Support.
              </p>
              <button
                type="button"
                onClick={() => navigateTo('account', { accountSection: 'support' })}
                className="text-xs font-bold text-[#24130F] underline hover:text-[#704638] cursor-pointer"
              >
                Request Account &amp; File Deletion →
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Official Contact & Social Channels */}
      <div className="bg-[#1E120D] text-[#FFF8EF] rounded-2xl p-4 sm:p-5 border border-[#D4AF37]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#D4AF37] font-bold">
            Official Grievance &amp; Brand Contact
          </p>
          <p className="text-xs sm:text-sm text-[#F6EBDC] mt-0.5">
            Reach our team directly for privacy requests, order queries, or customer support.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={mailHref}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#24130F] border border-[#D4AF37]/50 text-xs font-semibold text-[#F6EBDC] hover:text-[#D4AF37] hover:border-[#D4AF37] transition-colors cursor-pointer"
          >
            <Mail className="w-4 h-4 text-[#D4AF37] shrink-0" />
            <span>{supportEmail}</span>
          </a>
          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#24130F] border border-[#D4AF37]/50 text-xs font-semibold text-[#F6EBDC] hover:text-[#D4AF37] hover:border-[#D4AF37] transition-colors cursor-pointer"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 text-[#D4AF37] shrink-0" aria-hidden="true">
              <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
              <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
            </svg>
            <span>@{instagramHandle}</span>
          </a>
        </div>
      </div>

      {/* Bottom Return Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl p-4 border border-[#704638]/15">
        <p className="text-xs text-[#704638]">
          By creating an account or continuing with Google Sign-In, you acknowledge these terms.
        </p>
        <button
          type="button"
          onClick={closeLegalPage}
          className="px-5 py-2.5 rounded-full bg-[#24130F] hover:bg-[#38221D] text-[#FFF8EF] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#C6A16B]" />
          <span>{legalReturnState?.reopenAuth ? 'Return to Sign In' : 'Back to Store'}</span>
        </button>
      </div>
    </div>
  );
}
