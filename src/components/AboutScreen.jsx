import {
  ArrowRight,
  Award,
  CheckCircle2,
  Flame,
  Gift,
  Heart,
  Layers,
  MapPin,
  PackageCheck,
  PenTool,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Star,
  User,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useSweetix } from '../context/SweetixContext';
import TeamLanyardRail from './ui/TeamLanyardRail';
import FounderSkillsMatrix from './about/FounderSkillsMatrix';
import { FaqSection } from './PoliciesAndFaqModal';

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const handler = (e) => setReduced(e.matches);
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, []);
  return reduced;
}

function RevealSection({ children, className = '', delay = 0, id }) {
  const ref = useRef(null);
  const reducedMotion = usePrefersReducedMotion();
  const [visible, setVisible] = useState(reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setVisible(true);
      return undefined;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion]);

  return (
    <section
      id={id}
      ref={ref}
      style={reducedMotion ? undefined : { transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      } ${className}`}
    >
      {children}
    </section>
  );
}

function SpotlightCard({ children, className = '', onClick }) {
  const cardRef = useRef(null);
  const [glow, setGlow] = useState({ x: 50, y: 50, active: false });

  const handleMouseMove = (e) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setGlow({ x, y, active: true });
  };

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setGlow((prev) => ({ ...prev, active: false }))}
      className={`relative overflow-hidden rounded-3xl border border-[#704638]/15 bg-white text-[#24130F] shadow-xs transition-all duration-300 hover:border-[#C6A16B] hover:-translate-y-0.5 hover:shadow-md ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: glow.active ? 1 : 0,
          background: `radial-gradient(420px circle at ${glow.x}% ${glow.y}%, rgba(234, 197, 141, 0.2), transparent 60%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

function CountUpStat({ target, decimals = 0, prefix = '', suffix = '', label, icon: Icon }) {
  const ref = useRef(null);
  const reducedMotion = usePrefersReducedMotion();
  const [display, setDisplay] = useState(reducedMotion ? target : 0);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (reducedMotion) {
      setDisplay(target);
      return undefined;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setDisplay(target);
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimatedRef.current) {
          hasAnimatedRef.current = true;
          const duration = 1100;
          const start = performance.now();
          const tick = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = target * eased;
            setDisplay(decimals > 0 ? Number(current.toFixed(decimals)) : Math.round(current));
            if (progress < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target, decimals, reducedMotion]);

  return (
    <SpotlightCard className="p-5 sm:p-6 text-center !bg-[#24130F] !border-[#C6A16B]/50 !text-[#FFF8EF]">
      <div ref={ref} className="flex flex-col items-center justify-center space-y-2">
        <div className="w-10 h-10 rounded-full bg-[#EAC58D]/15 border border-[#D9AD70]/45 flex items-center justify-center text-[#EAC58D]">
          <Icon className="w-5 h-5" />
        </div>
        <p className="font-luxury text-3xl sm:text-4xl font-bold tracking-tight text-[#EAC58D]">
          {prefix}
          {decimals > 0 ? Number(display).toFixed(decimals) : display}
          {suffix}
        </p>
        <p className="text-xs sm:text-sm text-[#F6EBDC]/90 leading-snug max-w-[190px]">{label}</p>
      </div>
    </SpotlightCard>
  );
}

const PURITY_PILLARS = [
  {
    icon: ShieldCheck,
    title: '100% Pure Cocoa Butter — Zero Palm Oil',
    subtitle: 'Rich velvet melt, zero waxy shortcuts',
  },
  {
    icon: PenTool,
    title: 'Bespoke Name Engraving',
    subtitle: 'Custom messages & printed keepsake cards',
  },
  {
    icon: Snowflake,
    title: 'Insulated Thermal Gel-Pack Delivery',
    subtitle: 'Glossy & unmelted across India',
  },
  {
    icon: Sparkles,
    title: 'Small-Batch Freshness',
    subtitle: 'Hand-poured fresh for every order',
  },
];

const FOUR_OCCASIONS = [
  {
    num: '01',
    title: 'Festive Gifting',
    icon: Gift,
    description:
      'Diwali, Raksha Bandhan & Eid luxury hampers crafted to replace ordinary sweets with unforgettable couverture chocolate.',
    actionTab: 'shop',
    actionCategory: 'Festival',
  },
  {
    num: '02',
    title: 'Personalized Engraving',
    icon: PenTool,
    description:
      'Names, dates, and heartfelt messages etched onto rich chocolate bars for birthdays and anniversaries.',
    actionTab: 'customize',
  },
  {
    num: '03',
    title: 'Midnight Cravings',
    icon: Heart,
    description:
      'Velvet truffles, roasted almond bark, and dark ganache crafted for pure self-indulgence.',
    actionTab: 'shop',
    actionCategory: 'Premium',
  },
  {
    num: '04',
    title: 'Pan-India Thermal Dispatch',
    icon: Snowflake,
    description:
      'Sealed in insulated thermal gel-packs so every box arrives glossy and unmelted anywhere in India.',
    actionTab: 'shop',
    actionCategory: 'All',
  },
];

const JOURNEY_CHAPTERS = [
  {
    numeral: '१',
    tag: 'Chapter 01 • Supaul, Bihar',
    title: 'Age 14, Class 10th Dreamer in Supaul, Bihar',
    copy: 'Noticing how everyday chocolates were full of palm oil and waxiness while true luxury felt out of reach for Indian celebrations.',
  },
  {
    numeral: '२',
    tag: 'Chapter 02 • Late-Evening Craft',
    title: 'Books by Day, Cocoa Craft by Evening',
    copy: 'Balancing Class 10th board studies with mastering couverture tempering, custom chocolate engravings, and heat-safe packaging.',
  },
  {
    numeral: '३',
    tag: 'Chapter 03 • ESTD. 2027',
    title: 'Birth of SWEETIX (sweetix.in)',
    copy: 'Building a full-fledged luxury chocolatier storefront from scratch with bespoke personalization, loyalty rewards, and nationwide shipping.',
  },
  {
    numeral: '४',
    tag: 'Chapter 04 • Launching in 2027',
    title: 'Launching in 2027 Across India',
    copy: 'Crafting the recipe, technology, and pure cocoa craft today — officially launching SWEETIX Chocolatier across India in 2027.',
  },
];

const CRAFT_STAGES = [
  {
    numeral: '१',
    icon: Flame,
    title: 'Cocoa Roasting & Melting',
    description:
      'Single-origin inspired cocoa slowly melted in copper bowls with pure cocoa butter and zero palm oil.',
  },
  {
    numeral: '२',
    icon: Layers,
    title: 'Silk Tempering',
    description:
      'Precision-tempered to the exact degree for that signature mirror-gloss shine and crisp snap.',
  },
  {
    numeral: '३',
    icon: PenTool,
    title: 'Custom Gold Engraving',
    description:
      'Hand-poured in small batches and etched with names, dates, and luxury gold-foil sleeves.',
  },
  {
    numeral: '४',
    icon: PackageCheck,
    title: 'Thermal Gel-Pack Sealing',
    description:
      'Sealed inside insulated thermal liners with cooling gel packs for unmelted pan-India delivery.',
  },
];

const FLAVOR_TABS = [
  {
    id: 'dark',
    label: '70% Belgian Dark',
    title: 'Intense Velvet Couverture',
    notes: 'Roasted cocoa nibs, Madagascar vanilla, zero bitterness',
    cocoa: '70% Pure Cocoa',
    pairing: 'Espresso, Festive Hampers & Midnight Cravings',
  },
  {
    id: 'milk',
    label: 'Creamy Milk Couverture',
    title: 'Silky Golden-Hour Milk',
    notes: 'Pure cocoa butter, caramelized milk solids, melt-in-mouth heart',
    cocoa: '35–42% Pure Cocoa',
    pairing: 'Custom Engraved Bars, Birthdays & Romantic Gifting',
  },
  {
    id: 'nuts',
    label: 'Roasted Nut & Saffron',
    title: 'Royal Dry-Fruit & Praline',
    notes: 'California almonds, Turkish hazelnuts, Kashmiri saffron accents',
    cocoa: 'Artisan Reserve',
    pairing: 'Diwali, Weddings & Grand Celebration Boxes',
  },
];

const SIGNATURE_COLLECTIONS = [
  {
    id: 'crimson-reserve-box',
    title: 'Artisan Dark Truffles',
    subtitle: 'Hand-finished pistachio, raspberry & gold-leaf ganache',
    image: '/images/prod-2-burgundy-box.jpg',
    fallbackCategory: 'Gift Pack',
    badge: 'Bestseller',
  },
  {
    id: 'celebration-bar-duo',
    title: 'Custom Engraved Gift Bars',
    subtitle: 'Your name or message etched onto Belgian cocoa bars',
    image: '/images/prod-1-bar.jpg',
    fallbackCategory: 'Celebration Time',
    badge: 'Customizable',
  },
  {
    id: 'noir-grand-assortment',
    title: 'Royal Dry-Fruit & Nut Barks',
    subtitle: 'Roasted hazelnuts, California almonds & dark couverture',
    image: '/images/prod-4-noir-box.jpg',
    fallbackCategory: 'Premium',
    badge: 'Chef’s Reserve',
  },
];

export default function AboutScreen() {
  const { navigateTo, catalogProducts, setSelectedProduct } = useSweetix();
  const reducedMotion = usePrefersReducedMotion();
  const [activeJourneyStep, setActiveJourneyStep] = useState(0);
  const [activeFlavorId, setActiveFlavorId] = useState('dark');
  const founderPhotoSrc = '/images/founder-shivam.jpg';
  const [founderPhotoError, setFounderPhotoError] = useState(false);
  const [portraitTilt, setPortraitTilt] = useState({ rx: 0, ry: 0 });
  const [beamProgress, setBeamProgress] = useState(0.25);
  const timelineRef = useRef(null);

  useEffect(() => {
    if (reducedMotion) {
      setBeamProgress(1);
      return undefined;
    }
    const updateBeam = () => {
      const el = timelineRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const raw = (vh * 0.72 - rect.top) / Math.max(rect.height, 1);
      setBeamProgress(Math.max(0.12, Math.min(1, raw)));
    };
    updateBeam();
    window.addEventListener('scroll', updateBeam, { passive: true });
    return () => window.removeEventListener('scroll', updateBeam);
  }, [reducedMotion]);

  const scrollToFounder = () => {
    const el = document.getElementById('founder-section');
    if (el) {
      el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  const handlePortraitMove = (e) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setPortraitTilt({ rx: Number((-py * 9).toFixed(2)), ry: Number((px * 9).toFixed(2)) });
  };

  const openCollectionProduct = (item) => {
    const matched = catalogProducts.find((p) => p.id === item.id);
    if (matched) {
      setSelectedProduct(matched);
    } else {
      navigateTo('shop', { category: item.fallbackCategory || 'All' });
    }
  };

  const activeFlavor = FLAVOR_TABS.find((t) => t.id === activeFlavorId) || FLAVOR_TABS[0];
  return (
    <div className="space-y-12 sm:space-y-16 pb-12">
      {/* SECTION 1: Compact Editorial Hero + 4 Purity Pillars */}
      <RevealSection className="relative overflow-hidden rounded-[2rem] bg-white text-[#24130F] border border-[#704638]/15 shadow-sm">
        <div className="relative z-10 px-5 py-6 sm:px-8 sm:py-8">
          <div className="max-w-2xl mx-auto text-center space-y-3">
            <span className="inline-block px-3.5 py-1 rounded-full border border-[#C6A16B]/50 bg-[#FFF8EF] text-[10px] font-bold uppercase tracking-[0.2em] text-[#704638]">
              OUR STORY • SWEETIX CHOCOLATIER • ESTD. 2027
            </span>

            <h1 className="font-luxury text-xl sm:text-3xl font-bold leading-snug text-[#24130F]">
              From a Class 10th dreamer in Bihar to crafting pure cocoa happiness across India.
            </h1>

            <p className="text-xs sm:text-sm text-[#704638] max-w-xl mx-auto">
              Zero palm oil. 100% pure cocoa butter. Handcrafted luxury gifts made to order.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => navigateTo('shop', { category: 'All' })}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-[#24130F] text-[#FFF8EF] font-bold text-xs sm:text-sm shadow-sm hover:bg-[#38221D] transition-all cursor-pointer"
              >
                <span>Explore Our Chocolates</span>
                <ArrowRight className="w-4 h-4 text-[#C6A16B]" />
              </button>
              <button
                type="button"
                onClick={scrollToFounder}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-[#FFF8EF] border border-[#C6A16B] text-[#24130F] font-semibold text-xs sm:text-sm hover:bg-[#F6EBDC] transition-all cursor-pointer"
              >
                <span>Meet the Young Founder</span>
              </button>
            </div>
          </div>

          {/* 4 Purity Pillars */}
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {PURITY_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <SpotlightCard key={pillar.title} className="p-4 bg-[#FFF8EF]/70">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#24130F] text-[#EAC58D] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-xs sm:text-sm font-bold text-[#24130F] leading-snug">{pillar.title}</p>
                      <p className="text-[11px] text-[#704638] font-medium">{pillar.subtitle}</p>
                    </div>
                  </div>
                </SpotlightCard>
              );
            })}
          </div>
        </div>
      </RevealSection>

      {/* SECTION 2: "Every Sweet Moment" — The 4 Occasions of SWEETIX */}
      <RevealSection className="space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#704638]">
            CRAFTED FOR YOUR SWEETEST MOMENTS
          </p>
          <h2 className="font-luxury text-2xl sm:text-4xl font-bold text-[#24130F]">
            Every Sweet Moment Deserves Pure Cocoa
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {FOUR_OCCASIONS.map((item) => {
            const Icon = item.icon;
            return (
              <SpotlightCard
                key={item.num}
                onClick={() =>
                  navigateTo(
                    item.actionTab,
                    item.actionCategory ? { category: item.actionCategory } : {}
                  )
                }
                className="p-6 cursor-pointer group"
              >
                <div className="flex flex-col justify-between h-full space-y-5">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold tracking-[0.2em] text-[#704638]">
                        {item.num}
                      </span>
                      <div className="w-9 h-9 rounded-full bg-[#FFF8EF] border border-[#C6A16B]/45 flex items-center justify-center text-[#704638] group-hover:scale-110 transition-transform">
                        <Icon className="w-4 h-4" />
                      </div>
                    </div>
                    <h3 className="font-luxury text-xl font-bold text-[#24130F]">{item.title}</h3>
                    <p className="text-xs sm:text-sm text-[#704638] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#24130F] group-hover:text-[#704638]">
                    <span>Explore</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      </RevealSection>

      {/* SECTION 3: "How It Started" — 4-Chapter Journey with Animated Tracing Beam */}
      <RevealSection className="rounded-[2rem] bg-[#140803] text-[#FFF8EF] border border-[#D9AD70]/35 p-6 sm:p-10 lg:p-12 shadow-xl space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#D9AD70]/20 pb-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#D9AD70]">
              HOW IT STARTED • एक सपना बिहार से
            </p>
            <h2 className="font-luxury text-2xl sm:text-4xl font-bold text-[#FFF8EF]">
              From a Class 10th Desk in Supaul to India’s Luxury Gift Table
            </h2>
          </div>
          <span className="text-xs text-[#EAC58D]/85 font-medium">
            Scroll or tap any chapter (`१` – `४`)
          </span>
        </div>

        <div ref={timelineRef} className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Left Feature Card */}
          <div className="lg:col-span-5 rounded-3xl bg-white border border-[#704638]/15 shadow-sm p-6 sm:p-8 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFF8EF] border border-[#C6A16B]/50 text-[#704638] text-xs font-bold">
              <span>{JOURNEY_CHAPTERS[activeJourneyStep].numeral}</span>
              <span>•</span>
              <span>{JOURNEY_CHAPTERS[activeJourneyStep].tag}</span>
            </div>
            <h3 className="font-luxury text-2xl sm:text-3xl font-bold text-[#24130F]">
              {JOURNEY_CHAPTERS[activeJourneyStep].title}
            </h3>
            <p className="text-sm sm:text-base text-[#38221D] leading-relaxed">
              {JOURNEY_CHAPTERS[activeJourneyStep].copy}
            </p>
            <div className="pt-2 flex items-center gap-2 text-xs text-[#704638]">
              <MapPin className="w-4 h-4 shrink-0" />
              <span>Supaul, Bihar • Built at Age 14 • ESTD. 2027 • Launching 2027</span>
            </div>
          </div>

          {/* Right Vertical Tracing Beam Timeline */}
          <div className="lg:col-span-7 relative pl-8 sm:pl-10 space-y-4">
            {/* Background Rail */}
            <div
              aria-hidden="true"
              className="absolute left-3.5 sm:left-4 top-4 bottom-4 w-0.5 bg-[#D9AD70]/20 rounded-full"
            />
            {/* Animated Golden Tracing Beam */}
            <div
              aria-hidden="true"
              className="absolute left-3.5 sm:left-4 top-4 w-0.5 bg-gradient-to-b from-[#EAC58D] via-[#D9AD70] to-[#EAC58D] rounded-full transition-all duration-150"
              style={{ height: `calc((100% - 2rem) * ${beamProgress})` }}
            />

            {JOURNEY_CHAPTERS.map((chapter, idx) => {
              const isSelected = activeJourneyStep === idx;
              return (
                <button
                  key={chapter.numeral}
                  type="button"
                  onClick={() => setActiveJourneyStep(idx)}
                  className={`relative w-full text-left p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#241007] border-[#EAC58D]/70 shadow-lg'
                      : 'bg-[#241007]/45 border-[#D9AD70]/20 hover:border-[#D9AD70]/45'
                  }`}
                >
                  <span
                    className={`absolute -left-[2.15rem] sm:-left-[2.35rem] top-5 w-8 h-8 rounded-full flex items-center justify-center font-luxury text-sm font-bold border transition-colors ${
                      isSelected
                        ? 'bg-[#EAC58D] text-[#140803] border-[#EAC58D] shadow-[0_0_15px_rgba(234,197,141,0.6)]'
                        : 'bg-[#140803] text-[#EAC58D] border-[#D9AD70]/50'
                    }`}
                  >
                    {chapter.numeral}
                  </span>
                  <p className="text-[11px] uppercase tracking-wider text-[#D9AD70] font-semibold">
                    {chapter.tag}
                  </p>
                  <h4 className="font-luxury text-lg font-bold text-[#FFF8EF] mt-0.5">
                    {chapter.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-[#F6EBDC]/80 leading-relaxed mt-1">
                    {chapter.copy}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </RevealSection>

      {/* SECTION 4: "SWEETIX In Numbers" (21st.dev Animated Count-Up Metrics) */}
      <RevealSection className="space-y-5">
        <div className="text-center space-y-1.5">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#704638]">
            SWEETIX CHOCOLATIER • ESTD. 2027 • LAUNCHING 2027
          </p>
          <h2 className="font-luxury text-2xl sm:text-3xl font-bold text-[#24130F]">
            Pure Craftsmanship, Measured with Pride
          </h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5 sm:gap-4">
          <CountUpStat
            target={2027}
            prefix="ESTD. "
            label="Official launch year of SWEETIX Chocolatier"
            icon={Sparkles}
          />
          <CountUpStat
            target={14}
            suffix=" Yrs"
            label="Founder Age when starting SWEETIX"
            icon={Award}
          />
          <CountUpStat
            target={100}
            suffix="%"
            label="Pure cocoa butter, zero palm oil"
            icon={CheckCircle2}
          />
          <CountUpStat
            target={10}
            prefix="<"
            suffix=" Days"
            label="Pan-India thermal gel-pack delivery"
            icon={Snowflake}
          />
          <CountUpStat
            target={4.9}
            decimals={1}
            suffix="★"
            label="Loved by chocolate & gift lovers"
            icon={Star}
          />
        </div>
      </RevealSection>

      {/* SECTION 5: 4-Stage Artisan Chocolate Factory */}
      <RevealSection className="rounded-[2rem] bg-white text-[#24130F] border border-[#704638]/15 overflow-hidden shadow-sm">
        <div className="p-6 sm:p-10 lg:p-12 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#704638]">
              THE CRAFT STUDIO • हमारी कारीगरी
            </p>
            <h2 className="font-luxury text-2xl sm:text-4xl font-bold text-[#24130F]">
              4-Stage Artisan Chocolate Factory
            </h2>
          </div>

          {/* 4-Stage Craft Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CRAFT_STAGES.map((stage) => {
              const Icon = stage.icon;
              return (
                <SpotlightCard key={stage.numeral} className="p-5 bg-[#FFF8EF]/65 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="w-8 h-8 rounded-full bg-[#24130F] text-[#EAC58D] font-luxury text-base font-bold flex items-center justify-center">
                        {stage.numeral}
                      </span>
                      <Icon className="w-4 h-4 text-[#704638]" />
                    </div>
                    <h3 className="font-luxury text-lg font-bold text-[#24130F]">{stage.title}</h3>
                    <p className="text-xs text-[#704638] leading-relaxed">{stage.description}</p>
                  </div>
                </SpotlightCard>
              );
            })}
          </div>

          {/* Interactive Flavor & Craft Tab Switcher */}
          <div className="rounded-3xl bg-[#FFF8EF] border border-[#C6A16B]/40 p-5 sm:p-7 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#704638]">
                  INTERACTIVE FLAVOR PROFILE
                </p>
                <h3 className="font-luxury text-xl font-bold text-[#24130F]">
                  Explore Our Couverture Bases
                </h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {FLAVOR_TABS.map((tab) => {
                  const active = tab.id === activeFlavorId;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveFlavorId(tab.id)}
                      className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                        active
                          ? 'bg-[#24130F] text-[#FFF8EF] shadow-sm'
                          : 'bg-white text-[#38221D] border border-[#704638]/20 hover:border-[#C6A16B]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4 pt-2 border-t border-[#C6A16B]/25 text-xs sm:text-sm">
              <div className="p-4 rounded-2xl bg-white border border-[#704638]/15">
                <p className="text-[10px] uppercase tracking-wider text-[#704638] font-bold">
                  Signature Style
                </p>
                <p className="font-luxury text-lg font-bold text-[#24130F] mt-1">
                  {activeFlavor.title}
                </p>
                <p className="text-xs text-[#704638] mt-1">{activeFlavor.notes}</p>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-[#704638]/15">
                <p className="text-[10px] uppercase tracking-wider text-[#704638] font-bold">
                  Cocoa Composition
                </p>
                <p className="font-luxury text-lg font-bold text-[#24130F] mt-1">
                  {activeFlavor.cocoa}
                </p>
                <p className="text-xs text-[#704638] mt-1">100% Pure Cocoa Butter</p>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-[#704638]/15">
                <p className="text-[10px] uppercase tracking-wider text-[#704638] font-bold">
                  Best Paired For
                </p>
                <p className="font-luxury text-lg font-bold text-[#24130F] mt-1">
                  {activeFlavor.pairing}
                </p>
              </div>
            </div>
          </div>
        </div>
      </RevealSection>

      {/* SECTION 6: "The Founder" — Clean Liquid Glass Chocolate Card */}
      <RevealSection id="founder-section" className="scroll-mt-24">
        <div className="relative overflow-hidden rounded-[2rem] bg-[#140803]/92 backdrop-blur-xl text-[#FFF8EF] border border-[#EAC58D]/35 p-6 sm:p-10 lg:p-12 shadow-[0_24px_60px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,244,224,0.14)]">
          <div className="relative z-10 grid lg:grid-cols-12 gap-8 items-center">
            {/* Left: Clean Liquid Glass Founder Portrait Card */}
            <div className="lg:col-span-4 flex flex-col items-center relative">
              <div
                onMouseMove={handlePortraitMove}
                onMouseLeave={() => setPortraitTilt({ rx: 0, ry: 0 })}
                style={
                  reducedMotion
                    ? undefined
                    : {
                        transform: `perspective(950px) rotateX(${portraitTilt.rx}deg) rotateY(${portraitTilt.ry}deg)`,
                      }
                }
                className="relative w-full max-w-[340px] rounded-[2rem] p-3 bg-[#24130F]/75 backdrop-blur-xl border border-[#EAC58D]/40 shadow-[0_24px_60px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,244,224,0.18)] transition-transform duration-200 ease-out"
              >
                <div className="relative rounded-[1.5rem] overflow-hidden">
                  <div className="relative overflow-hidden rounded-[1.4rem] aspect-[4/5] bg-gradient-to-b from-[#241007] to-[#140803] border border-[#D9AD70]/35 flex items-center justify-center">
                    {!founderPhotoError ? (
                      <img
                        src={founderPhotoSrc}
                        alt="Shivam Raj — Founder of SWEETIX Chocolatier"
                        onError={() => setFounderPhotoError(true)}
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-center p-6 space-y-4">
                        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#EAC58D]/25 to-[#D9AD70]/10 border-2 border-[#EAC58D]/60 flex items-center justify-center text-[#EAC58D]">
                          <User className="w-11 h-11" />
                        </div>
                        <p className="font-luxury text-2xl font-bold text-[#EAC58D]">Shivam Raj</p>
                        <p className="text-xs uppercase tracking-[0.2em] text-[#F6EBDC]/75">
                          Founder • SWEETIX Chocolatier
                        </p>
                      </div>
                    )}

                    <div className="absolute inset-x-3 bottom-3 rounded-2xl bg-[#140803]/85 backdrop-blur-md border border-[#D9AD70]/45 px-4 py-2.5 flex items-center justify-between">
                      <div>
                        <p className="font-luxury text-sm font-bold text-[#EAC58D]">Shivam Raj</p>
                        <p className="text-[11px] text-[#F6EBDC]/80">Class 10th • Age 14</p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-[#EAC58D]/15 border border-[#EAC58D]/40 text-[10px] font-bold text-[#EAC58D]">
                        Supaul, Bihar
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Center: Founder Personal Story & Signature Quote */}
            <div className="lg:col-span-4 space-y-5 text-center lg:text-left">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EAC58D]/12 border border-[#D9AD70]/45 text-[10px] font-bold uppercase tracking-[0.2em] text-[#EAC58D]">
                  <span>MEET THE FOUNDER • ESTD. 2027</span>
                </div>
                <h2 className="font-luxury text-3xl sm:text-4xl font-bold text-[#FFF8EF]">
                  Shivam Raj <span className="text-[#EAC58D] font-normal">(शिवम राज)</span>
                </h2>
                <p className="text-sm font-semibold text-[#D9AD70]">
                  14-Year-Old Class 10th Student &amp; Founder • Launching 2027
                </p>
              </div>

              <p className="text-sm sm:text-base text-[#F6EBDC]/90 leading-relaxed">
                “I am <strong className="text-[#EAC58D]">Shivam Raj</strong>, a{' '}
                <strong className="text-[#EAC58D]">14-year-old student of Class 10th</strong> from
                Supaul, Bihar. Crafting the recipe, technology, and pure cocoa craft today —
                officially launching <strong className="text-[#EAC58D]">SWEETIX Chocolatier</strong>{' '}
                across India in <strong className="text-[#EAC58D]">2027</strong>.”
              </p>

              <blockquote className="rounded-2xl bg-[#140803]/75 border-l-4 border-[#EAC58D] p-5 space-y-2 text-left">
                <p className="font-luxury italic text-lg text-[#EAC58D] leading-snug">
                  “True luxury isn&apos;t made on a factory assembly line—it&apos;s crafted with
                  patience, pure cocoa, and heart.”
                </p>
                <footer className="text-xs font-semibold tracking-wide text-[#D9AD70]">
                  — Shivam Raj, Founder of SWEETIX
                </footer>
              </blockquote>
            </div>

            {/* Right: Full-Length Studio Portrait Card */}
            <div className="lg:col-span-4 flex flex-col items-center relative">
              <div
                onMouseMove={handlePortraitMove}
                onMouseLeave={() => setPortraitTilt({ rx: 0, ry: 0 })}
                style={
                  reducedMotion
                    ? undefined
                    : {
                        transform: `perspective(950px) rotateX(${portraitTilt.rx}deg) rotateY(${portraitTilt.ry}deg)`,
                      }
                }
                className="relative w-full max-w-[340px] rounded-[2rem] p-[3px] overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.6)] transition-transform duration-200 ease-out"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-1/2 animate-sweetix-border-spin bg-[conic-gradient(from_180deg,transparent_0deg,#EAC58D_70deg,#FFF8EF_110deg,transparent_170deg,transparent_360deg)]"
                />
                <div className="relative rounded-[1.85rem] p-3 bg-[#1A0B05]/95 backdrop-blur-md">
                  <div className="relative overflow-hidden rounded-[1.4rem] aspect-[4/5] bg-[#0B0604] border border-[#D9AD70]/35">
                    <img
                      src="/images/founder-shivam-studio.jpg"
                      alt="Shivam Raj — Founder of SWEETIX Chocolatier Studio Portrait"
                      className="w-full h-full object-cover object-top"
                    />
                    <div className="absolute inset-x-3 bottom-3 rounded-2xl bg-[#140803]/85 backdrop-blur-md border border-[#D9AD70]/45 px-4 py-2.5 flex items-center justify-between">
                      <div>
                        <p className="font-luxury text-sm font-bold text-[#EAC58D]">SWEETIX Vision</p>
                        <p className="text-[11px] text-[#F6EBDC]/80">Handcrafted Luxury</p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-[#EAC58D]/15 border border-[#EAC58D]/40 text-[10px] font-bold text-[#EAC58D]">
                        ESTD. 2027
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <FounderSkillsMatrix />
        </div>
      </RevealSection>

      {/* SECTION 7: Signature Collections Preview & Explore CTA */}
      <RevealSection className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#704638]">
              SIGNATURE COLLECTIONS
            </p>
            <h2 className="font-luxury text-2xl sm:text-3xl font-bold text-[#24130F]">
              Taste the SWEETIX Craft
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigateTo('shop', { category: 'All' })}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#704638] hover:text-[#24130F] cursor-pointer"
          >
            <span>View Full Catalogue</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {SIGNATURE_COLLECTIONS.map((col) => (
            <SpotlightCard
              key={col.id}
              onClick={() => openCollectionProduct(col)}
              className="group cursor-pointer flex flex-col"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[#140803]">
                <img
                  src={col.image}
                  alt={col.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#140803]/85 border border-[#D9AD70]/50 text-[10px] font-bold uppercase tracking-wider text-[#EAC58D]">
                  {col.badge}
                </span>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-1">
                  <h3 className="font-luxury text-xl font-bold text-[#FFF8EF]">{col.title}</h3>
                  <p className="text-xs sm:text-sm text-[#F6EBDC]/80">{col.subtitle}</p>
                </div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#EAC58D]">
                  <span>Explore Collection</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </SpotlightCard>
          ))}
        </div>

        <div className="rounded-3xl bg-gradient-to-r from-[#140803] via-[#241007] to-[#140803] border border-[#D9AD70]/35 p-7 sm:p-10 text-center space-y-4">
          <h3 className="font-luxury text-2xl sm:text-3xl font-bold text-[#FFF8EF]">
            Ready to Gift Pure Happiness?
          </h3>
          <p className="text-xs sm:text-sm text-[#F6EBDC]/80 max-w-xl mx-auto">
            Personalize your chocolate box with custom engraving, a complimentary printed greeting
            card, and pan-India thermal gel-pack protection.
          </p>
          <button
            type="button"
            onClick={() => navigateTo('shop', { category: 'All' })}
            className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-gradient-to-r from-[#EAC58D] to-[#D9AD70] text-[#140803] font-bold text-sm shadow-lg hover:brightness-105 transition-all cursor-pointer"
          >
            <span>Shop SWEETIX Collection →</span>
          </button>
        </div>
      </RevealSection>

      <RevealSection>
        <FaqSection />
      </RevealSection>

      <RevealSection>
        <TeamLanyardRail />
      </RevealSection>
    </div>
  );
}
