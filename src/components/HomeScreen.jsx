import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  FileText,
  Gem,
  Heart,
  MapPin,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { COLLECTIONS } from '../data/sweetixData';
import { useSweetix } from '../context/SweetixContext';
import ProductCard from './ProductCard';

export default function HomeScreen() {
  const {
    navigateTo,
    startCustomization,
    catalogProducts,
    heroSlides,
    verifiedShowcaseReviews,
  } = useSweetix();

  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef(null);

  const totalSlides = heroSlides.length;
  const safeSlide = totalSlides > 0 ? activeSlide % totalSlides : 0;

  // Read-only Hero Carousel: auto-slides every 3.5 seconds, pauses only on desktop hover
  useEffect(() => {
    if (isPaused || totalSlides <= 1) return undefined;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % totalSlides);
    }, 3500);
    return () => clearInterval(timer);
  }, [activeSlide, isPaused, totalSlides]);

  const goPrev = () => setActiveSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
  const goNext = () => setActiveSlide((prev) => (prev + 1) % totalSlides);

  const handleSlideAction = (action) => {
    if (!action) return;
    if (action.tab === 'customize') {
      startCustomization({
        productId: action.productId || 'celebration-bar-duo',
        step: action.step || 1,
      });
      return;
    }
    navigateTo(action.tab, {
      category: action.category,
      occasion: action.occasion ?? null,
      accountSection: action.accountSection ?? null,
    });
  };

  return (
    <div className="space-y-10 sm:space-y-14 pb-8">
      {/* Read-Only Hero Offer & Sale Banner Carousel */}
      <section
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#24130F] via-[#38221D] to-[#24130F] text-[#FFF8EF] shadow-xl border border-[#C6A16B]/30 group"
        onMouseEnter={() => {
          if (typeof window !== 'undefined' && window.matchMedia?.('(hover: hover)').matches) {
            setIsPaused(true);
          }
        }}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null) return;
          const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
          const delta = touchStartX.current - endX;
          if (Math.abs(delta) > 40) {
            if (delta > 0) goNext();
            else goPrev();
          }
          touchStartX.current = null;
        }}
        aria-roledescription="carousel"
        aria-label="SWEETIX Featured Offers"
      >
        <div
          className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#C6A16B]/15 blur-3xl pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-[#704638]/30 blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        {/* Horizontal Slides Track */}
        <div
          className="flex items-stretch transition-transform duration-700 ease-in-out"
          style={{ transform: `translateX(-${safeSlide * 100}%)` }}
        >
          {heroSlides.map((slide, idx) => (
            <div key={slide.id} className="w-full min-w-full shrink-0">
              <div className="relative grid grid-cols-1 md:grid-cols-12 items-center gap-5 md:gap-8 p-5 pb-12 sm:p-8 sm:pb-12 md:p-10 md:pb-14">
                {/* Top (Mobile) / Left 6 Cols (Desktop): Info & Dual CTAs */}
                <div className="md:col-span-6 min-w-0 space-y-3 sm:space-y-4 z-10 pr-0 sm:pr-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-[#C6A16B]/40 text-[#E2C596] text-[11px] sm:text-xs font-medium tracking-wide max-w-full">
                    <Sparkles className="w-3.5 h-3.5 text-[#C6A16B] shrink-0" />
                    <span className="truncate">{slide.badge}</span>
                  </div>

                  {idx === 0 ? (
                    <h1 className="font-luxury text-2xl sm:text-4xl lg:text-5xl font-bold leading-[1.12] tracking-tight text-white">
                      {slide.headline}
                    </h1>
                  ) : (
                    <h2 className="font-luxury text-2xl sm:text-4xl lg:text-5xl font-bold leading-[1.12] tracking-tight text-white">
                      {slide.headline}
                    </h2>
                  )}

                  <p className="text-xs sm:text-base text-[#F6EBDC]/85 max-w-lg leading-relaxed line-clamp-3">
                    {slide.subtitle}
                  </p>

                  <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => handleSlideAction(slide.ctaAction)}
                      className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3 rounded-full bg-[#C6A16B] hover:bg-[#d4b07b] text-[#24130F] font-bold text-xs sm:text-sm shadow-lg shadow-[#24130F]/40 transition-all cursor-pointer"
                    >
                      <span>{slide.ctaLabel}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSlideAction(slide.secondaryAction)}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full border border-[#C6A16B]/45 text-[#FFF8EF] hover:bg-white/10 font-medium text-xs sm:text-sm transition-colors cursor-pointer"
                    >
                      <span>{slide.secondaryLabel || 'Browse Shop'}</span>
                    </button>
                  </div>
                </div>

                {/* Bottom (Mobile) / Right 6 Cols (Desktop): Rounded 16:9 Banner Image */}
                <div className="md:col-span-6 min-w-0 flex justify-center">
                  <div
                    onClick={() => handleSlideAction(slide.ctaAction)}
                    className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden border border-[#C6A16B]/40 shadow-2xl bg-[#180B08] cursor-pointer"
                  >
                    <img
                      src={slide.image}
                      alt={slide.headline}
                      className={`w-full h-full object-center ${
                        slide.imageFit === 'cover' ? 'object-cover' : 'object-contain'
                      }`}
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Left / Right Carousel Arrows (Desktop) */}
        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous Banner"
          className="hidden md:flex absolute left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#24130F]/80 hover:bg-[#24130F] text-[#FFF8EF] border border-[#C6A16B]/50 items-center justify-center backdrop-blur-xs opacity-75 group-hover:opacity-100 transition-opacity cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={goNext}
          aria-label="Next Banner"
          className="hidden md:flex absolute right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#24130F]/80 hover:bg-[#24130F] text-[#FFF8EF] border border-[#C6A16B]/50 items-center justify-center backdrop-blur-xs opacity-75 group-hover:opacity-100 transition-opacity cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Champagne Gold Dot Indicators */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 bg-[#1A0D09]/75 backdrop-blur-xs px-3 py-1.5 rounded-full border border-[#C6A16B]/35">
          {heroSlides.map((slide, idx) => {
            const active = idx === safeSlide;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => setActiveSlide(idx)}
                aria-label={`Show slide ${idx + 1}: ${slide.headline}`}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  active ? 'w-6 bg-[#C6A16B]' : 'w-2 bg-[#FFF8EF]/45 hover:bg-[#FFF8EF]/75'
                }`}
              />
            );
          })}
        </div>
      </section>

      {/* Our Collections */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#704638]">
              Curated Occasions
            </span>
            <h2 className="font-luxury text-2xl sm:text-3xl font-bold text-[#24130F] mt-0.5">
              Our Collections
            </h2>
          </div>

          <button
            type="button"
            onClick={() => navigateTo('shop', { category: 'All', occasion: null })}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#704638] hover:text-[#24130F] transition-colors cursor-pointer"
          >
            <span>View All</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-5">
          {COLLECTIONS.map((col) => (
            <button
              key={col.id}
              type="button"
              onClick={() =>
                navigateTo('shop', { category: 'All', occasion: col.occasionFilter })
              }
              className="group relative bg-white rounded-2xl p-2.5 sm:p-3 border border-[#704638]/12 shadow-xs hover:shadow-md hover:border-[#C6A16B] transition-all text-left cursor-pointer"
            >
              <div className="relative aspect-[5/4] rounded-xl overflow-hidden bg-[#F6EBDC]">
                <img
                  src={col.image}
                  alt={col.title}
                  className="w-full h-full object-cover object-center"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#24130F]/65 via-transparent to-transparent" />
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#FFF8EF]/90 text-[#24130F]">
                  {col.badge}
                </span>
              </div>
              <div className="pt-2.5 px-1">
                <div className="flex items-center justify-between">
                  <h3 className="font-luxury text-base sm:text-lg font-bold text-[#24130F]">
                    {col.title}
                  </h3>
                  <ArrowRight className="w-3.5 h-3.5 text-[#C6A16B] transition-transform group-hover:translate-x-0.5" />
                </div>
                <p className="text-xs text-[#704638] mt-0.5 line-clamp-1">{col.subtitle}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Featured Chocolates */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#704638]">
              Signature Bestsellers
            </span>
            <h2 className="font-luxury text-2xl sm:text-3xl font-bold text-[#24130F] mt-0.5">
              Featured Chocolates
            </h2>
          </div>

          <button
            type="button"
            onClick={() => navigateTo('shop', { category: 'All', occasion: null })}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#704638] hover:text-[#24130F] transition-colors cursor-pointer"
          >
            <span>Explore Shop</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5">
          {catalogProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* SWEETIX USP Banner: Printed Letter Inside Box */}
      <section className="rounded-3xl bg-white border border-[#C6A16B]/40 p-5 sm:p-8 shadow-xs grid grid-cols-1 md:grid-cols-12 items-center gap-5 sm:gap-6">
        <div className="md:col-span-8 min-w-0 space-y-2.5">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#C6A16B]">
            <FileText className="w-4 h-4" />
            <span>The SWEETIX Signature Touch</span>
          </div>
          <h3 className="font-luxury text-2xl sm:text-3xl font-bold text-[#24130F]">
            Send a Personal Letter Inside Every Gift Box
          </h3>
          <p className="text-sm sm:text-base text-[#38221D] leading-relaxed">
            Engrave a name or short note on your chocolate, and upload a cherished JPG, PNG, or PDF letter. We print your greeting separately on archival ivory paper and pack it neatly alongside your chocolates — never printed on the chocolate itself.
          </p>
        </div>
        <div className="md:col-span-4 min-w-0 flex md:justify-end">
          <button
            type="button"
            onClick={() => startCustomization({ productId: 'celebration-bar-duo', step: 1 })}
            className="w-full md:w-auto px-6 py-3.5 rounded-full bg-[#24130F] hover:bg-[#38221D] text-[#FFF8EF] font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <span>Upload Your Greeting</span>
            <ArrowRight className="w-4 h-4 text-[#C6A16B]" />
          </button>
        </div>
      </section>

      {/* Verified Gifting Love Testimonials */}
      {verifiedShowcaseReviews.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#704638]">
                Customer Stories
              </span>
              <h2 className="font-luxury text-2xl sm:text-3xl font-bold text-[#24130F] mt-0.5">
                Verified Gifting Love
              </h2>
            </div>

            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#C6A16B]/50 shadow-xs self-start sm:self-auto">
              <Star className="w-4 h-4 fill-[#C6A16B] text-[#C6A16B]" />
              <span className="text-xs font-bold text-[#24130F]">
                {(
                  verifiedShowcaseReviews.reduce((s, r) => s + Number(r.rating || 5), 0) /
                  verifiedShowcaseReviews.length
                ).toFixed(1)}
                /5
              </span>
              <span className="text-[11px] text-[#704638]">
                ({verifiedShowcaseReviews.length}{' '}
                {verifiedShowcaseReviews.length === 1 ? 'review' : 'reviews'})
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-5">
            {verifiedShowcaseReviews.slice(0, 6).map((rev) => (
              <article
                key={rev.id}
                className="bg-white rounded-3xl p-4 sm:p-5 border border-[#704638]/12 shadow-xs flex flex-col justify-between gap-3"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`w-3.5 h-3.5 ${
                            s <= rev.rating
                              ? 'fill-[#C6A16B] text-[#C6A16B]'
                              : 'text-[#704638]/20'
                          }`}
                        />
                      ))}
                    </div>
                    {rev.isVerified && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold">
                        ✓ Verified Delivery
                      </span>
                    )}
                  </div>

                  <p className="text-xs sm:text-sm text-[#38221D] leading-relaxed line-clamp-3">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>

                <div className="pt-2.5 border-t border-[#704638]/10 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={rev.productImage}
                      alt={rev.productName}
                      className="w-9 h-9 rounded-xl object-cover border border-[#C6A16B]/40 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#24130F] truncate">{rev.author}</p>
                      <p className="text-[10px] text-[#704638] truncate">
                        {rev.productNames || rev.productName}
                      </p>
                    </div>
                  </div>
                  {rev.city && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFF8EF] border border-[#C6A16B]/40 text-[10px] font-semibold text-[#704638] shrink-0">
                      <MapPin className="w-2.5 h-2.5 text-[#C6A16B]" />
                      <span>{rev.city}</span>
                    </span>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Trust Strip */}
      <section className="grid sm:grid-cols-3 gap-3.5 sm:gap-5">
        <div className="bg-[#24130F] text-[#FFF8EF] rounded-2xl p-5 flex items-center gap-4 border border-[#C6A16B]/25">
          <div className="w-11 h-11 rounded-xl bg-[#38221D] border border-[#C6A16B]/40 flex items-center justify-center shrink-0">
            <Gem className="w-5 h-5 text-[#C6A16B]" />
          </div>
          <div>
            <h4 className="font-semibold text-sm sm:text-base">Premium Quality Chocolate</h4>
            <p className="text-xs text-[#F6EBDC]/75 mt-0.5">Crafted with fine Belgian couverture cocoa</p>
          </div>
        </div>

        <div className="bg-[#24130F] text-[#FFF8EF] rounded-2xl p-5 flex items-center gap-4 border border-[#C6A16B]/25">
          <div className="w-11 h-11 rounded-xl bg-[#38221D] border border-[#C6A16B]/40 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5 text-[#C6A16B]" />
          </div>
          <div>
            <h4 className="font-semibold text-sm sm:text-base">Secure &amp; Reliable Shopping</h4>
            <p className="text-xs text-[#F6EBDC]/75 mt-0.5">Food-grade packaging &amp; verified dispatch</p>
          </div>
        </div>

        <div className="bg-[#24130F] text-[#FFF8EF] rounded-2xl p-5 flex items-center gap-4 border border-[#C6A16B]/25">
          <div className="w-11 h-11 rounded-xl bg-[#38221D] border border-[#C6A16B]/40 flex items-center justify-center shrink-0">
            <Heart className="w-5 h-5 text-[#C6A16B]" />
          </div>
          <div>
            <h4 className="font-semibold text-sm sm:text-base">Made with Love</h4>
            <p className="text-xs text-[#F6EBDC]/75 mt-0.5">Personalized by hand for every celebration</p>
          </div>
        </div>
      </section>
    </div>
  );
}
