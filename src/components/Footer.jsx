import { Mail } from 'lucide-react';
import { useState } from 'react';
import { BRAND } from '../data/sweetixData';
import { useSweetix } from '../context/SweetixContext';
import { SweetixEmblem } from './Header';
import PoliciesAndFaqModal from './PoliciesAndFaqModal';

const CURRENT_YEAR = new Date().getFullYear();

function InstagramLogoIcon({ className = 'w-4 h-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

export default function Footer() {
  const { navigateTo, storeSettings } = useSweetix();
  const [activePolicy, setActivePolicy] = useState(null);

  const supportEmail = storeSettings?.supportEmail || 'sweetix.care@gmail.com';
  const rawWhatsapp = String(storeSettings?.supportWhatsapp || '').replace(/\D/g, '');
  const hasWhatsapp =
    rawWhatsapp.length >= 10 && rawWhatsapp !== '919999999999' && rawWhatsapp !== '9999999999';
  const whatsappUrl = hasWhatsapp
    ? `https://wa.me/${rawWhatsapp.length === 10 ? `91${rawWhatsapp}` : rawWhatsapp}?text=${encodeURIComponent(
        'Hi SWEETIX Concierge! I have a gifting inquiry.'
      )}`
    : '';
  const instagramHandle = storeSettings?.instagramHandle || '_sweetixofficial';
  const instagramUrl =
    storeSettings?.instagramUrl || `https://www.instagram.com/${instagramHandle}`;
  const mailHref = `mailto:${supportEmail}?subject=${encodeURIComponent(
    'SWEETIX Order & Gifting Inquiry'
  )}`;

  return (
    <>
    <footer className="bg-[#24130F] text-[#FFF8EF] border-t border-[#C6A16B]/25 mt-10 pb-24 md:pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div className="space-y-3 sm:col-span-2 lg:col-span-1">
          <div className="flex items-center">
            <SweetixEmblem className="h-14 aspect-[1.82/1] p-1.5" />
          </div>
          <p className="font-luxury italic text-base text-[#E2C596]">
            {BRAND.footerTagline}
          </p>
          <p className="text-xs text-[#F6EBDC]/70 leading-relaxed">
            {BRAND.tagline} Personalized chocolates with your message and separately printed keepsake letters.
          </p>
        </div>

        <div className="space-y-2.5 text-sm">
          <h4 className="text-xs font-bold uppercase tracking-[0.18em] text-[#C6A16B]">
            Explore
          </h4>
          <ul className="space-y-1.5 text-xs text-[#F6EBDC]/80">
            <li>
              <button type="button" onClick={() => navigateTo('home')} className="hover:text-white cursor-pointer">
                Home
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigateTo('shop')} className="hover:text-white cursor-pointer">
                Shop Catalogue
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigateTo('customize')} className="hover:text-white cursor-pointer">
                Customize Studio
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigateTo('about')} className="hover:text-white cursor-pointer">
                Our Story
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigateTo('orders')} className="hover:text-white cursor-pointer">
                My Orders
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigateTo('leaderboard')} className="hover:text-white cursor-pointer">
                Top Gifters Leaderboard
              </button>
            </li>
          </ul>
        </div>

        <div className="space-y-2.5 text-sm">
          <h4 className="text-xs font-bold uppercase tracking-[0.18em] text-[#C6A16B]">
            Customer Care
          </h4>
          <ul className="space-y-1.5 text-xs text-[#F6EBDC]/80">
            <li>
              <button type="button" onClick={() => navigateTo('rewards')} className="hover:text-white cursor-pointer">
                SWEETIX Rewards
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigateTo('account', { accountSection: 'support' })}
                className="hover:text-white cursor-pointer"
              >
                Customer Support
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigateTo('orders')}
                className="hover:text-white cursor-pointer"
              >
                Order History &amp; Tracking
              </button>
            </li>
          </ul>
        </div>

        <div className="space-y-2.5 text-xs text-[#F6EBDC]/75">
          <h4 className="text-xs font-bold uppercase tracking-[0.18em] text-[#C6A16B]">
            Quality &amp; Safety
          </h4>
          <div className="space-y-1.5 text-xs text-[#F6EBDC]/75">
            {/* TODO: Add verified FSSAI License Number once issued */}
            <p>{BRAND.qualityPromise}</p>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 pt-1 text-xs text-[#C6A16B]">
            <button
              type="button"
              onClick={() => setActivePolicy('shipping')}
              className="hover:underline cursor-pointer"
            >
              Shipping &amp; Delivery Policy
            </button>
            <button
              type="button"
              onClick={() => setActivePolicy('refund')}
              className="hover:underline cursor-pointer"
            >
              Cancellation &amp; Refund Policy
            </button>
            <button
              type="button"
              onClick={() => setActivePolicy('privacy')}
              className="hover:underline cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setActivePolicy('terms')}
              className="hover:underline cursor-pointer"
            >
              Terms &amp; Conditions
            </button>
          </div>
        </div>
      </div>

      {/* Final Connect & Copyright Bar */}
      <div className="bg-[#1E120D] border-t border-[#D4AF37]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 text-[11px] text-[#F6EBDC]/70">
            <span className="font-semibold text-[#EAC58D]">
              SWEETIX CHOCOLATIER &bull; ESTD. 2027
            </span>
            <span className="hidden sm:inline text-[#D4AF37]/60">&bull;</span>
            <span>Launching 2027</span>
            <span className="hidden sm:inline text-[#D4AF37]/60">&bull;</span>
            <span>© {CURRENT_YEAR} SWEETIX Artisanal Chocolate Gifting.</span>
            <span className="hidden sm:inline text-[#D4AF37]/60">&bull;</span>
            <span className="italic text-[#E2C596]">Made with Love</span>
            {storeSettings?.fssaiNumber && (
              <>
                <span className="hidden sm:inline text-[#D4AF37]/60">&bull;</span>
                <span>FSSAI Reg. {storeSettings.fssaiNumber}</span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {hasWhatsapp && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#24130F] border border-[#D4AF37]/45 text-xs font-semibold text-[#F6EBDC] hover:text-[#D4AF37] hover:border-[#D4AF37] transition-all cursor-pointer"
              >
                <span>WhatsApp Concierge</span>
              </a>
            )}
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Follow SWEETIX on Instagram @${instagramHandle}`}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#24130F] border border-[#D4AF37]/45 text-xs font-semibold text-[#F6EBDC] hover:text-[#D4AF37] hover:border-[#D4AF37] hover:shadow-[0_0_14px_rgba(212,175,55,0.28)] transition-all cursor-pointer"
            >
              <InstagramLogoIcon className="w-4 h-4 text-[#D4AF37] shrink-0" />
              <span>@{instagramHandle}</span>
            </a>

            <a
              href={mailHref}
              aria-label={`Email SWEETIX Support at ${supportEmail}`}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#24130F] border border-[#D4AF37]/45 text-xs font-semibold text-[#F6EBDC] hover:text-[#D4AF37] hover:border-[#D4AF37] hover:shadow-[0_0_14px_rgba(212,175,55,0.28)] transition-all cursor-pointer"
            >
              <Mail className="w-4 h-4 text-[#D4AF37] shrink-0" />
              <span>{supportEmail}</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
    <PoliciesAndFaqModal
      activePolicy={activePolicy}
      onSelectPolicy={(tab) => setActivePolicy(tab)}
      onClose={() => setActivePolicy(null)}
    />
    </>
  );
}
