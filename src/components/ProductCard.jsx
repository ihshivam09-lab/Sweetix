import { Eye, Heart, ImagePlus, PenTool, Play, Plus, Star } from 'lucide-react';
import { useSweetix } from '../context/SweetixContext';
import { getProductHighlightBadge, getProductRatingSummary } from './QuickViewModal';

export default function ProductCard({ product, onQuickView }) {
  const {
    wishlist,
    toggleWishlist,
    addToCart,
    startCustomization,
    setSelectedProduct,
    productReviews,
  } = useSweetix();
  const isWishlisted = wishlist.includes(product.id);
  const reviewsList = productReviews[product.id] || [];
  const { rating, count } = getProductRatingSummary(product, reviewsList);
  const highlightBadge = getProductHighlightBadge(product);
  const handleOpenPreview = () => {
    if (typeof onQuickView === 'function') {
      onQuickView(product);
    } else {
      setSelectedProduct(product);
    }
  };

  return (
    <article className="group bg-white rounded-2xl border border-[#704638]/15 shadow-xs hover:shadow-md hover:border-[#C6A16B]/70 transition-all duration-300 overflow-hidden flex flex-col">
      {/* Contained Image Box - no overflow */}
      <div className="p-2 pb-0">
        <div
          onClick={handleOpenPreview}
          className="relative aspect-[5/4] w-full rounded-xl bg-[#FAF0DC] overflow-hidden cursor-pointer border border-[#704638]/10"
        >
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />

          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#24130F]/85 text-[#E2C596] backdrop-blur-xs">
            {highlightBadge}
          </span>

          {typeof onQuickView === 'function' && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onQuickView(product);
              }}
              className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/90 hover:bg-white text-[#24130F] text-[10px] font-bold shadow-sm backdrop-blur-xs cursor-pointer transition-all"
              aria-label={`Quick view ${product.name}`}
            >
              <Eye className="w-3 h-3 text-[#704638]" />
              <span>Quick View</span>
            </button>
          )}

          {product.videoUrl && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedProduct({ ...product, _openVideo: true });
              }}
              className="absolute bottom-2 left-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#24130F]/90 hover:bg-[#24130F] border border-[#C6A16B] text-[#E2C596] text-[10px] font-bold shadow-md backdrop-blur-xs cursor-pointer transition-transform hover:scale-105"
              aria-label={`Watch video for ${product.name}`}
            >
              <Play className="w-2.5 h-2.5 fill-[#C6A16B] text-[#C6A16B]" />
              <span>Watch Video</span>
            </button>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(product.id, product.name);
            }}
            aria-label={
              isWishlisted
                ? `Remove ${product.name} from wishlist`
                : `Save ${product.name} to wishlist`
            }
            className={`absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md transition-all active:scale-90 hover:scale-105 cursor-pointer shadow-xs ${
              isWishlisted
                ? 'bg-[#24130F] text-[#C6A16B]'
                : 'bg-white/90 text-[#38221D] hover:bg-white'
            }`}
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[#C6A16B] text-[#C6A16B]' : ''}`} />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between gap-2.5">
        <div onClick={() => setSelectedProduct(product)} className="cursor-pointer space-y-1">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#704638]">
              #{product.productNumber} •{' '}
              {product.canEngraveChocolate ? 'Engraving + Card' : 'Greeting + Box Cover'}
            </span>
            {(product.isActive === false || Number(product.stock ?? 1) <= 0) && (
              <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[10px] font-bold uppercase">
                Sold Out
              </span>
            )}
          </div>

          <h3 className="font-luxury text-sm sm:text-base font-bold text-[#24130F] leading-snug line-clamp-2 group-hover:text-[#704638] transition-colors">
            {product.name}
          </h3>
          <p className="text-[11px] text-[#704638] line-clamp-1">{product.weight}</p>
        </div>

        {/* Price + Min Order + Rating */}
        <div className="space-y-0.5 pt-1">
          <div className="flex items-center justify-between">
            <div className="flex items-baseline gap-1.5">
              <span className="text-base sm:text-lg font-bold text-[#24130F]">
                ₹{product.price}
              </span>
              {product.minOrder > 1 && (
                <span className="text-[10px] sm:text-[11px] font-semibold text-[#704638]">
                  / {product.packLabel}
                </span>
              )}
            </div>
            <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#38221D]">
              <Star className="w-3.5 h-3.5 fill-[#C6A16B] text-[#C6A16B]" />
              <span>{rating}</span>
              <span className="text-[10px] text-[#704638]">({count})</span>
            </span>
          </div>
          <p className="text-[10px] sm:text-[11px] font-medium text-[#704638]">
            {product.priceSublabel}
          </p>
        </div>

        {/* Action Buttons - stacked cleanly on narrow mobile, side-by-side on sm+ */}
        <div className="flex flex-col sm:grid sm:grid-cols-2 gap-1.5 pt-1">
          {product.canEngraveChocolate ? (
            <button
              type="button"
              onClick={() => startCustomization({ productId: product.id, step: 1 })}
              className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl border border-[#C6A16B] text-[#24130F] hover:bg-[#FFF8EF] text-xs font-semibold transition-colors cursor-pointer"
            >
              <PenTool className="w-3.5 h-3.5 text-[#704638] shrink-0" />
              <span>Customize</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSelectedProduct(product)}
              className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl border border-[#C6A16B] text-[#24130F] hover:bg-[#FFF8EF] text-xs font-semibold transition-colors cursor-pointer"
            >
              <ImagePlus className="w-3.5 h-3.5 text-[#704638] shrink-0" />
              <span>Card / Box</span>
            </button>
          )}

          <button
            type="button"
            disabled={product.isActive === false || Number(product.stock ?? 1) <= 0}
            onClick={() =>
              addToCart({
                productId: product.id,
                name: product.name,
                packLabel: product.packLabel,
                minOrder: product.minOrder,
                basePrice: product.price,
                price: product.price,
                image: product.image,
                boxCoverEnabled: false,
              })
            }
            className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-[#24130F] text-[#FFF8EF] hover:bg-[#38221D] disabled:opacity-50 disabled:cursor-not-allowed text-xs font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#C6A16B] shrink-0" />
            <span>
              {product.isActive === false || Number(product.stock ?? 1) <= 0
                ? 'Sold Out'
                : 'Add to Cart'}
            </span>
          </button>
        </div>
      </div>
    </article>
  );
}
