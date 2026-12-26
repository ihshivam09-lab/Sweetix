import {
  Heart,
  LogIn,
  Menu,
  Search,
  ShoppingCart,
  Trophy,
  User,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useSweetix } from '../context/SweetixContext';

export function SweetixEmblem({ className = 'h-11 sm:h-12 aspect-[1.82/1]' }) {
  return (
    <div
      className={`relative rounded-xl overflow-hidden bg-[#FFF4E0] border border-[#C6A16B]/55 shadow-xs flex items-center justify-center p-1 shrink-0 ${className}`}
    >
      <img
        src="/images/sweetix-logo.png"
        alt="SWEETIX Chocolatier"
        className="w-full h-full object-contain object-center"
      />
    </div>
  );
}

export default function Header() {
  const {
    activeTab,
    navigateTo,
    cartCount,
    setCartOpen,
    wishlist,
    user,
    openAuthModal,
  } = useSweetix();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const headerRef = useRef(null);

  useEffect(() => {
    const syncState = (e) => {
      if (typeof e?.detail?.open === 'boolean') {
        setMobileMenuOpen(e.detail.open);
      }
    };
    window.addEventListener('sweetix:menu-state', syncState);
    return () => window.removeEventListener('sweetix:menu-state', syncState);
  }, []);

  return (
    <>
    <header
      ref={headerRef}
      className="sticky top-0 z-40 bg-[#FBF8F3]/95 backdrop-blur-md border-b border-[#E5D9C5]"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-1.5 sm:gap-4">
        {/* Left: Mobile Hamburger Menu + Official SWEETIX Chocolatier Logo */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent('sweetix:toggle-menu'))}
            className="min-[720px]:hidden min-w-[44px] min-h-[44px] rounded-full bg-white border border-[#704638]/15 text-[#24130F] hover:border-[#C6A16B] flex items-center justify-center transition-colors cursor-pointer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={() => {
              window.dispatchEvent(new CustomEvent('sweetix:close-menu'));
              navigateTo('home');
            }}
            className="flex items-center group focus:outline-none cursor-pointer shrink-0 min-h-[44px]"
            aria-label="SWEETIX Home"
          >
            <SweetixEmblem className="h-10 sm:h-12 aspect-[1.82/1] transition-opacity duration-300 group-hover:opacity-95" />
          </button>
        </div>

        {/* Center: Top-Horizontal Navigation Bar (>=720px) */}
        <nav
          aria-label="Primary Navigation"
          className="hidden min-[720px]:flex items-center gap-0.5 lg:gap-1 bg-[#FFFFFF] border border-[#E5D9C5] rounded-full px-1.5 py-1 shadow-xs overflow-x-auto no-scrollbar"
        >
          {[
            { id: 'home', label: 'Home' },
            { id: 'shop', label: 'Shop' },
            { id: 'customize', label: 'Custom Box' },
            { id: 'custom-request', label: 'Request Customization', bespokeDot: true },
            { id: 'about', label: 'Our Story' },
            { id: 'orders', label: 'My Orders & Requests' },
          ].map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`relative shrink-0 inline-flex items-center gap-1.5 px-2.5 lg:px-3.5 py-1.5 rounded-full text-xs lg:text-sm font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#C8963E] text-[#1C120D] shadow-xs'
                    : 'text-[#231914] hover:text-[#231914] hover:bg-[#F3ECE1]'
                }`}
              >
                {item.bespokeDot && (
                  <span
                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${isActive ? 'bg-[#4A1C28]' : 'bg-[#C8963E]'}`}
                    title="Bespoke"
                  />
                )}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right: Leaderboard (mobile), Search, Wishlist, Login/Account, Cart */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {!user.loggedIn ? (
            <button
              type="button"
              onClick={() => openAuthModal()}
              className="flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-2.5 sm:px-3.5 rounded-full bg-white border border-[#C6A16B] text-[#24130F] hover:bg-[#FFF8EF] text-xs font-bold transition-colors cursor-pointer"
              aria-label="Login or Sign Up"
            >
              <LogIn className="w-4 h-4 text-[#704638]" />
              <span className="hidden sm:inline">Login</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => navigateTo('account', { accountSection: null })}
                className="hidden sm:flex items-center gap-1.5 min-h-[44px] px-3 rounded-full bg-white border border-[#704638]/20 text-[#24130F] hover:border-[#C6A16B] text-xs font-semibold transition-colors cursor-pointer"
                title="My Account"
              >
                <User className="w-3.5 h-3.5 text-[#C6A16B]" />
                <span className="max-w-[90px] truncate">{user.name?.split(' ')[0]}</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => navigateTo('leaderboard')}
            className={`min-[720px]:hidden flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full border transition-colors cursor-pointer ${
              activeTab === 'leaderboard'
                ? 'bg-[#24130F] border-[#24130F] text-[#C6A16B]'
                : 'bg-white border-[#704638]/15 text-[#24130F] hover:border-[#C6A16B]'
            }`}
            aria-label="Top Gifters Leaderboard"
            title="Top Gifters Leaderboard"
          >
            <Trophy className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => navigateTo('shop')}
            className="hidden sm:flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full bg-white border border-[#704638]/15 text-[#24130F] hover:border-[#C6A16B] hover:bg-[#FFF8EF] transition-colors cursor-pointer"
            aria-label="Search Chocolates"
            title="Search Chocolates"
          >
            <Search className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          <button
            type="button"
            onClick={() => navigateTo('account', { accountSection: 'wishlist' })}
            className="flex items-center justify-center relative min-w-[44px] min-h-[44px] rounded-full bg-white border border-[#704638]/15 text-[#24130F] hover:border-[#C6A16B] hover:bg-[#FFF8EF] transition-colors cursor-pointer"
            aria-label={`Wishlist (${wishlist.length})`}
            title="Wishlist"
          >
            <Heart className={`w-4 h-4 sm:w-5 sm:h-5 ${wishlist.length > 0 ? 'text-[#24130F]' : ''}`} />
            {wishlist.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#704638] text-white text-[10px] font-bold flex items-center justify-center">
                {wishlist.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="relative flex items-center justify-center gap-1.5 sm:gap-2 min-w-[44px] min-h-[44px] px-2.5 sm:px-4 rounded-full bg-[#24130F] text-[#FFF8EF] hover:bg-[#38221D] transition-all shadow-sm cursor-pointer"
            aria-label={`Open Cart (${cartCount})`}
          >
            <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5 text-[#C6A16B]" />
            <span className="hidden sm:inline text-sm font-medium">Cart</span>
            <span className="min-w-[20px] h-[20px] px-1.5 rounded-full bg-[#C6A16B] text-[#24130F] text-xs font-bold flex items-center justify-center">
              {cartCount}
            </span>
          </button>
        </div>
      </div>
    </header>
    </>
  );
}
