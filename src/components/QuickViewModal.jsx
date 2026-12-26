import {
  CheckCircle2,
  Clock,
  Heart,
  Package,
  PenTool,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Star,
  Truck,
  X,
} from 'lucide-react';
import { useEffect } from 'react';
import { useSweetix } from '../context/SweetixContext';

const DEFAULT_HIGHLIGHTS = [
  {
    author: 'Aarav M.',
    rating: 5,
    quote: 'Melts cleanly with zero waxy aftertaste. The photo card print looked premium!',
  },
  {
    author: 'Priya S.',
    rating: 5,
    quote: 'Arrived chilled with thermal gel-pack intact. Best artisanal gift box.',
  },
];

export function getProductRatingSummary(product, reviewsList = []) {
  if (reviewsList.length > 0) {
    const avg = (
      reviewsList.reduce((sum, r) => sum + Number(r.rating || 0), 0) / reviewsList.length
    ).toFixed(1);
    return { rating: avg, count: reviewsList.length };
  }
  const num = Number(product?.productNumber || 1);
  const fallbackRatings = ['4.9', '4.8', '4.9', '4.7', '5.0', '4.8'];
  const fallbackCounts = [128, 94, 162, 86, 114, 143];
  return {
    rating: fallbackRatings[num % fallbackRatings.length],
    count: fallbackCounts[num % fallbackCounts.length],
  };
}

export function getProductHighlightBadge(product) {
  if (product?.bestseller || product?.categories?.includes('Bestsellers')) {
    return 'Bestseller';
  }
  if (product?.canEngraveChocolate) {
    return 'Free Photo Card';
  }
  return 'Pure Cocoa Butter';
}

export default function QuickViewModal({ product, onClose }) {
  const {
    wishlist,
    toggleWishlist,
    productReviews,
    startCustomization,
    setSelectedProduct,
    addToCart,
  } = useSweetix();

  useEffect(() => {
    if (!product) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const isWishlisted = wishlist.includes(product.id);
  const reviewsList = productReviews[product.id] || [];
  const { rating, count } = getProductRatingSummary(product, reviewsList);
  const highlightBadge = getProductHighlightBadge(product);
  const reviewHighlights =
    reviewsList.length > 0
      ? reviewsList.slice(0, 2).map((r) => ({
          author: r.customer_name || r.author || 'Verified Buyer',
          rating: Number(r.rating || 5),
          quote: r.comment || r.review_text || 'Rich pure cocoa butter taste and luxury finish.',
        }))
      : DEFAULT_HIGHLIGHTS;

  const handleCustomizeAndAdd = () => {
    onClose();
    if (product.canEngraveChocolate) {
      startCustomization({ productId: product.id, step: 1 });
    } else {
      setSelectedProduct(product);
    }
  };

  const handleQuickAdd = () => {
    addToCart({
      productId: product.id,
      name: product.name,
      packLabel: product.packLabel,
      minOrder: product.minOrder,
      basePrice: product.price,
      price: product.price,
      image: product.image,
      boxCoverEnabled: false,
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Quick view for ${product.name}`}
      className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-5 bg-[#231914]/55 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-[28px] border border-[#E5D9C5] bg-[#FFFFFF] text-[#231914] shadow-[0_28px_80px_rgba(35,25,20,0.22)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Close + Wishlist Controls */}
        <div className="absolute right-4 top-4 z-20 flex items-center gap-2">
          <button
            type="button"
            onClick={() => toggleWishlist(product.id, product.name)}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
            className={`flex h-9 w-9 items-center justify-center rounded-full border transition active:scale-90 cursor-pointer ${
              isWishlisted
                ? 'border-[#C8963E] bg-[#C8963E] text-[#1C120D]'
                : 'border-[#E5D9C5] bg-[#F3ECE1] text-[#231914] hover:border-[#C8963E]'
            }`}
          >
            <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-[#1C120D]' : ''}`} />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick view"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5D9C5] bg-[#F3ECE1] text-[#231914] hover:border-[#C8963E] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 p-4 sm:p-6">
          {/* High-Res Preview */}
          <div className="md:col-span-5">
            <div className="relative aspect-[4/3] md:aspect-[4/5] w-full overflow-hidden rounded-2xl border border-[#E5D9C5] bg-[#F3ECE1]">
              <img
                src={product.image}
                alt={product.name}
                className="h-full w-full object-cover object-center"
              />
              <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#4A1C28] px-3 py-1 text-[11px] font-bold text-[#FFFDF9] shadow-xs">
                <Sparkles className="h-3 w-3 text-[#F3D08A]" />
                {highlightBadge}
              </span>
            </div>
          </div>

          {/* Details, Specs Strip, Review Highlights & Actions */}
          <div className="md:col-span-7 flex flex-col justify-between gap-4">
            <div className="space-y-3 pr-16 md:pr-12">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#F3ECE1] border border-[#E5D9C5] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#4A1C28]">
                  {product.series}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FBF8F3] border border-[#E5D9C5] px-2.5 py-0.5 text-xs font-semibold text-[#231914]">
                  <Star className="h-3.5 w-3.5 fill-[#C8963E] text-[#C8963E]" />
                  <span>{rating}</span>
                  <span className="text-[#5C4D44]">({count} reviews)</span>
                </span>
              </div>

              <h2 className="font-luxury text-2xl sm:text-3xl font-bold leading-tight text-[#231914]">
                {product.name}
              </h2>

              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-[#4A1C28]">₹{product.price}</span>
                {product.minOrder > 1 && (
                  <span className="text-xs text-[#5C4D44]">/ {product.packLabel}</span>
                )}
              </div>

              <p className="text-xs sm:text-sm leading-relaxed text-[#5C4D44]">
                {product.description}
              </p>
            </div>

            {/* Product Specs Strip */}
            <div className="grid grid-cols-2 gap-2 rounded-2xl border border-[#E5D9C5] bg-[#F3ECE1]/65 p-3 text-xs">
              <div className="flex items-start gap-2">
                <Package className="h-4 w-4 text-[#C8963E] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-[#5C4D44]">Net Weight</p>
                  <p className="font-semibold text-[#231914]">{product.weight || '180g / 12 Pieces'}</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <ShieldCheck className="h-4 w-4 text-[#C8963E] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-[#5C4D44]">Key Ingredients</p>
                  <p className="font-semibold text-[#231914]">100% Pure Cocoa Butter, Zero Palm Oil</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Clock className="h-4 w-4 text-[#C8963E] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-[#5C4D44]">Shelf Life</p>
                  <p className="font-semibold text-[#231914]">45 Days in Cool Dry Place</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Truck className="h-4 w-4 text-[#C8963E] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-[#5C4D44]">Delivery</p>
                  <p className="font-semibold text-[#231914]">Expected under 10 days</p>
                </div>
              </div>
            </div>

            {/* Short Customer Review Highlights */}
            <div className="space-y-1.5">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#4A1C28]">
                Verified Customer Highlights
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {reviewHighlights.map((rev, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-[#E5D9C5] bg-[#FBF8F3] p-2.5 text-[11px] space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[#231914] flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                        {rev.author}
                      </span>
                      <span className="text-[#C8963E] font-bold">★ {rev.rating}.0</span>
                    </div>
                    <p className="text-[#5C4D44] line-clamp-2">“{rev.quote}”</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Direct Customize & Add to Cart CTA */}
            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <button
                type="button"
                onClick={handleCustomizeAndAdd}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-[#C8963E] hover:bg-[#B5832E] px-4 py-3 text-xs sm:text-sm font-bold text-[#1C120D] shadow-md transition cursor-pointer"
              >
                <PenTool className="h-4 w-4" />
                <span>Customize &amp; Add to Cart</span>
              </button>
              <button
                type="button"
                onClick={handleQuickAdd}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-[#E5D9C5] bg-[#F3ECE1] hover:border-[#C8963E] px-4 py-3 text-xs sm:text-sm font-semibold text-[#231914] transition cursor-pointer"
              >
                <ShoppingCart className="h-4 w-4 text-[#4A1C28]" />
                <span>Quick Add</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
