import { Heart, PenTool, ShoppingBag, Star, Trash2 } from 'lucide-react';
import { useSweetix } from '../../context/SweetixContext';

export default function WishlistView() {
  const {
    catalogProducts,
    wishlist,
    toggleWishlist,
    addToCart,
    startCustomization,
    navigateTo,
    setCartOpen,
  } = useSweetix();
  const wishlistedProducts = catalogProducts.filter((p) => wishlist.includes(p.id));

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-luxury text-2xl sm:text-3xl font-bold text-[#24130F]">
          My Wishlist ({wishlistedProducts.length})
        </h2>
        <p className="text-xs sm:text-sm text-[#704638]">
          Your saved SWEETIX favorites ready to personalize or send
        </p>
      </div>

      {wishlistedProducts.length === 0 ? (
        <div className="bg-white rounded-3xl p-8 text-center border border-[#704638]/15 space-y-3">
          <Heart className="w-9 h-9 text-[#C6A16B] mx-auto" />
          <p className="text-sm text-[#704638]">Your wishlist is currently empty.</p>
          <button
            type="button"
            onClick={() => navigateTo('shop')}
            className="px-5 py-2.5 rounded-full bg-[#24130F] text-[#FFF8EF] text-xs font-semibold cursor-pointer"
          >
            Explore Shop
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {wishlistedProducts.map((product) => (
            <div
              key={product.id}
              className="bg-white rounded-2xl border border-[#704638]/15 p-3.5 shadow-xs flex gap-3.5 items-center"
            >
              <div className="w-24 h-24 rounded-xl overflow-hidden bg-[#FAF0DC] border border-[#704638]/10 shrink-0">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover object-center"
                />
              </div>

              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-luxury text-sm sm:text-base font-bold text-[#24130F] line-clamp-2">
                    {product.name}
                  </h3>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id, product.name)}
                    className="p-1.5 rounded-lg text-[#704638] hover:text-red-700 hover:bg-[#FFF8EF] cursor-pointer shrink-0"
                    aria-label={`Remove ${product.name} from wishlist`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-3 text-xs">
                  <span className="font-bold text-sm text-[#24130F]">₹{product.price}</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#38221D]">
                    {product.rating}
                    <Star className="w-3 h-3 fill-[#C6A16B] text-[#C6A16B]" />
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (product.canEngraveChocolate) {
                      startCustomization({ productId: product.id, step: 1 });
                    } else {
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
                      setCartOpen(true);
                    }
                  }}
                  className="w-full mt-1 py-2 px-3 rounded-xl bg-[#24130F] hover:bg-[#38221D] text-[#FFF8EF] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {product.canEngraveChocolate ? (
                    <>
                      <PenTool className="w-3.5 h-3.5 text-[#C6A16B]" />
                      <span>Move to Customize</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-3.5 h-3.5 text-[#C6A16B]" />
                      <span>Move to Cart</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
