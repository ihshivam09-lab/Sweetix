import { ArrowUpDown, Heart, Search, SlidersHorizontal, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { SHOP_CATEGORIES } from '../data/sweetixData';
import { useSweetix } from '../context/SweetixContext';
import ProductCard from './ProductCard';
import QuickViewModal from './QuickViewModal';

export default function ShopScreen() {
  const {
    catalogProducts,
    productReviews,
    wishlist,
    shopCategory,
    setShopCategory,
    shopOccasion,
    setShopOccasion,
    shopSearch,
    setShopSearch,
  } = useSweetix();
  const [sortBy, setSortBy] = useState('featured');
  const [quickFilter, setQuickFilter] = useState('all'); // 'all' | 'wishlist' | 'customizable' | 'under999' | 'bestsellers'
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const filteredProducts = useMemo(() => {
    const getAvgRating = (id) => {
      const list = productReviews[id] || [];
      if (list.length === 0) return 0;
      return list.reduce((s, r) => s + Number(r.rating || 0), 0) / list.length;
    };
    const q = shopSearch.trim().toLowerCase();
    const list = catalogProducts.filter((product) => {
      const matchesCategory =
        shopCategory === 'All' ||
        product.categories.includes(shopCategory) ||
        (shopCategory === 'Festival Gift' && product.categories.includes('Festival'));
      const matchesOccasion =
        !shopOccasion || product.occasions.includes(shopOccasion);
      const matchesQuick =
        quickFilter === 'all' ||
        (quickFilter === 'wishlist' && wishlist.includes(product.id)) ||
        (quickFilter === 'customizable' && Boolean(product.canEngraveChocolate)) ||
        (quickFilter === 'under999' && Number(product.price || 0) <= 999) ||
        (quickFilter === 'bestsellers' &&
          (Boolean(product.bestseller) ||
            product.categories?.includes('Bestsellers')));
      const matchesSearch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q) ||
        product.occasions.some((o) => o.toLowerCase().includes(q));
      return matchesCategory && matchesOccasion && matchesQuick && matchesSearch;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'rating') return [...list].sort((a, b) => getAvgRating(b.id) - getAvgRating(a.id));
    return list;
  }, [catalogProducts, productReviews, wishlist, shopCategory, shopOccasion, quickFilter, shopSearch, sortBy]);

  const resetFilters = () => {
    setShopCategory('All');
    setShopOccasion(null);
    setQuickFilter('all');
    setShopSearch('');
    setSortBy('featured');
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#704638]">
            Artisanal Catalogue
          </span>
          <h1 className="font-luxury text-3xl sm:text-4xl font-bold text-[#24130F] mt-0.5">
            Shop Chocolates
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-[#704638]">
          Showing <strong className="text-[#24130F]">{filteredProducts.length}</strong> curated{' '}
          {filteredProducts.length === 1 ? 'creation' : 'creations'}
        </p>
      </div>

      {/* Search & Sort Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#704638] absolute left-4 top-1/2 -translate-y-1/2 z-10" />
          <input
            type="text"
            value={shopSearch}
            onChange={(e) => setShopSearch(e.target.value)}
            placeholder="Search chocolates..."
            className="w-full pl-11 pr-10 py-3 liquid-glass-pill text-sm text-[#24130F] placeholder:text-[#704638]/60 focus:outline-none"
          />
          {shopSearch && (
            <button
              type="button"
              onClick={() => setShopSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 liquid-glass-circle text-[#704638] cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'featured', label: 'Featured' },
            { id: 'price-asc', label: 'Low → High' },
            { id: 'price-desc', label: 'High → Low' },
            { id: 'rating', label: 'Top Rated' },
          ].map((opt) => {
            const active = sortBy === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSortBy(opt.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs cursor-pointer ${
                  active ? 'liquid-glass-pill-active' : 'liquid-glass-pill font-semibold'
                }`}
              >
                {active && <ArrowUpDown className="w-3 h-3 text-[#C8963E]" />}
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Category Pill Filter Tabs + Saved Wishlist Pill + Occasion Chip */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setQuickFilter((prev) => (prev === 'wishlist' ? 'all' : 'wishlist'))}
          className={`shrink-0 inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm cursor-pointer ${
            quickFilter === 'wishlist'
              ? 'liquid-glass-pill-active'
              : 'liquid-glass-pill font-semibold'
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${quickFilter === 'wishlist' ? 'fill-[#C8963E] text-[#C8963E]' : 'fill-[#C8963E]/40 text-[#C8963E]'}`} />
          <span>Saved / Wishlist ({wishlist.length})</span>
        </button>

        {SHOP_CATEGORIES.map((category) => {
          const isActive = shopCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setShopCategory(category)}
              className={`shrink-0 inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm cursor-pointer ${
                isActive ? 'liquid-glass-pill-active' : 'liquid-glass-pill font-semibold'
              }`}
            >
              {isActive && (
                <span className="w-4 h-4 rounded-full bg-[#C8963E] text-[#1C120D] inline-flex items-center justify-center text-[10px] font-bold shrink-0">
                  ✓
                </span>
              )}
              <span>{category}</span>
            </button>
          );
        })}

        {shopOccasion && (
          <button
            type="button"
            onClick={() => setShopOccasion(null)}
            className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-[#C6A16B]/25 text-[#24130F] border border-[#C6A16B] cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Occasion: {shopOccasion}</span>
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Product Grid: 2-column mobile / 4-column desktop */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onQuickView={(item) => setQuickViewProduct(item)}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-[#704638]/15 p-10 text-center space-y-3">
          <p className="font-luxury text-xl font-bold text-[#24130F]">
            No matching chocolates found
          </p>
          <p className="text-sm text-[#704638]">
            Try clearing your search or switching category filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-5 py-2.5 rounded-full bg-[#24130F] text-[#FFF8EF] text-sm font-semibold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      )}

      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </div>
  );
}
