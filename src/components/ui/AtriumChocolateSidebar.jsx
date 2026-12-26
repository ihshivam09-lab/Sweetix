import {
  Award,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Home,
  Menu,
  Moon,
  Package,
  PenTool,
  Search,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Sun,
  Trophy,
  User,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useSweetix } from '../../context/SweetixContext';
import './atrium-sidebar.css';

const ATRIUM_COLLECTIONS = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'shop', label: 'Shop', icon: ShoppingBag },
  { id: 'customize', label: 'Custom Box', icon: PenTool },
  { id: 'custom-request', label: 'Request Customization', icon: Sparkles },
  { id: 'about', label: 'Our Story', icon: BookOpen },
  { id: 'orders', label: 'My Orders & Requests', icon: Package },
  { id: 'rewards', label: 'Rewards', icon: Award },
  { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
  { id: 'account', label: 'Account', icon: User },
];

export default function AtriumChocolateSidebar() {
  const { activeTab, navigateTo, cartCount, setCartOpen } = useSweetix();
  const [expanded, setExpanded] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [duskMode, setDuskMode] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem('sweetix_atrium_dusk') === 'true';
  });
  const [fallbackSweep, setFallbackSweep] = useState(null);
  const toggleBtnRef = useRef(null);
  const mobileToggleBtnRef = useRef(null);

  useEffect(() => {
    const onToggle = () => setMobileOpen((prev) => !prev);
    const onClose = () => setMobileOpen(false);
    window.addEventListener('sweetix:toggle-menu', onToggle);
    window.addEventListener('sweetix:close-menu', onClose);
    return () => {
      window.removeEventListener('sweetix:toggle-menu', onToggle);
      window.removeEventListener('sweetix:close-menu', onClose);
    };
  }, []);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent('sweetix:menu-state', { detail: { open: mobileOpen } }));
  }, [mobileOpen]);

  useEffect(() => {
    const root = document.documentElement;
    if (duskMode) {
      root.setAttribute('data-atrium-dusk', 'true');
    } else {
      root.removeAttribute('data-atrium-dusk');
    }
    try {
      window.localStorage.setItem('sweetix_atrium_dusk', String(duskMode));
    } catch {
      // ignore storage errors
    }
  }, [duskMode]);

  const handleDuskToggle = (event) => {
    const btn = event?.currentTarget || toggleBtnRef.current || mobileToggleBtnRef.current;
    const rect = btn?.getBoundingClientRect();
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const y = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
    const maxRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const root = document.documentElement;
    root.style.setProperty('--atrium-x', `${x}px`);
    root.style.setProperty('--atrium-y', `${y}px`);
    root.style.setProperty('--atrium-r', `${maxRadius}px`);

    const nextDusk = !duskMode;

    if (typeof document.startViewTransition === 'function') {
      document.startViewTransition(() => {
        setDuskMode(nextDusk);
      });
      return;
    }

    // Clean CSS radial fallback when View Transitions API is unavailable
    setFallbackSweep({
      id: Date.now(),
      color: nextDusk ? 'rgba(18, 11, 8, 0.36)' : 'rgba(255, 248, 240, 0.36)',
    });
    setDuskMode(nextDusk);
    window.setTimeout(() => setFallbackSweep(null), 580);
  };

  const handleNavigate = (tabId) => {
    navigateTo(tabId);
    setExpanded(false);
    setMobileOpen(false);
  };

  const handleSearchShortcut = () => {
    navigateTo('shop');
    setExpanded(false);
    setMobileOpen(false);
    window.setTimeout(() => {
      const searchInput = document.querySelector('input[type="search"], input[placeholder*="Search" i]');
      if (searchInput instanceof HTMLElement) {
        searchInput.focus();
      }
    }, 180);
  };

  const handleCartShortcut = () => {
    setExpanded(false);
    setMobileOpen(false);
    if (typeof setCartOpen === 'function') {
      setCartOpen(true);
    }
    navigateTo('checkout');
  };

  const renderSheets = (isWide, isMobileDrawer = false) => (
    <div className="flex h-full flex-col gap-2.5 p-2.5">
      {/* SHEET 1: Menu Header & Quick Flavor Search (No Logo) */}
      <div className="atrium-sheet rounded-2xl p-2">
        <div className={`flex ${isWide ? 'flex-row items-center justify-between gap-2' : 'flex-col items-center gap-1.5'}`}>
          <div className={`flex min-w-0 items-center gap-2.5 ${isWide ? 'px-1' : ''}`}>
            <span
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#C88A4B]/40 bg-[#C88A4B]/12"
              aria-hidden="true"
            >
              <Menu className="h-4 w-4" style={{ color: 'var(--atrium-accent)' }} />
            </span>
            {isWide && (
              <div className="min-w-0">
                <p className="truncate font-serif text-sm font-bold tracking-wider uppercase">
                  Menu
                </p>
              </div>
            )}
          </div>

          {!isMobileDrawer ? (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              aria-label={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-current/15 opacity-80 transition hover:opacity-100 cursor-pointer"
            >
              {expanded ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-current/15 opacity-80 hover:opacity-100 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={handleSearchShortcut}
          title="Quick Flavor Search"
          className={`mt-2 flex w-full items-center rounded-xl border border-current/12 bg-black/5 px-2.5 py-2 text-xs transition hover:border-[#C88A4B]/50 cursor-pointer ${
            isWide ? 'justify-start gap-2.5' : 'justify-center'
          }`}
        >
          <Search className="h-3.5 w-3.5 shrink-0 opacity-80" />
          {isWide && <span className="truncate opacity-75">Search flavors &amp; boxes…</span>}
        </button>
      </div>

      {/* SHEET 2: Collections / Sections */}
      <nav
        aria-label="Atrium Chocolate Navigation"
        className="atrium-sheet atrium-scroll flex-1 space-y-1 overflow-y-auto rounded-2xl p-2"
      >
        {isWide && (
          <p className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-[0.2em] opacity-55">
            Collections
          </p>
        )}
        {ATRIUM_COLLECTIONS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              data-active={isActive}
              onClick={() => handleNavigate(item.id)}
              title={!isWide ? item.label : undefined}
              className={`atrium-nav-item flex w-full items-center rounded-xl px-2.5 py-2 text-xs font-medium cursor-pointer ${
                isWide ? 'justify-start gap-3' : 'justify-center'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {isWide && <span className="truncate">{item.label}</span>}
              {isWide && isActive && (
                <span
                  className="ml-auto h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: 'var(--atrium-accent)' }}
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* SHEET 3: Quick Cart, Custom Box & Dusk Mode Reveal */}
      <div className="atrium-sheet space-y-1.5 rounded-2xl p-2">
        <button
          type="button"
          onClick={handleCartShortcut}
          title="Quick Cart"
          className={`relative flex w-full items-center rounded-xl px-2.5 py-2 text-xs font-semibold transition hover:bg-black/5 cursor-pointer ${
            isWide ? 'justify-between' : 'justify-center'
          }`}
        >
          <span className="flex items-center gap-2.5">
            <ShoppingCart className="h-4 w-4 shrink-0" />
            {isWide && <span>Quick Cart</span>}
          </span>
          <span
            className={`${
              isWide ? '' : 'absolute -right-1 -top-1'
            } flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[10px] font-bold`}
            style={{
              backgroundColor: 'var(--atrium-accent)',
              color: 'var(--atrium-accent-ink)',
            }}
          >
            {cartCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleNavigate('customize')}
          title="Custom Box"
          className={`flex w-full items-center rounded-xl border border-current/12 px-2.5 py-2 text-xs font-medium transition hover:border-[#C88A4B]/55 cursor-pointer ${
            isWide ? 'justify-start gap-2.5' : 'justify-center'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--atrium-accent)' }} />
          {isWide && <span className="truncate">Custom Box Studio</span>}
        </button>

        <button
          ref={isMobileDrawer ? mobileToggleBtnRef : toggleBtnRef}
          type="button"
          onClick={handleDuskToggle}
          title={duskMode ? 'Switch to Daylight Cocoa' : 'Switch to Dusk Mode'}
          aria-pressed={duskMode}
          className={`flex w-full items-center rounded-xl px-2.5 py-2 text-xs font-semibold transition cursor-pointer ${
            isWide ? 'justify-between' : 'justify-center'
          }`}
          style={{
            backgroundColor: 'var(--atrium-accent)',
            color: 'var(--atrium-accent-ink)',
          }}
        >
          <span className="flex items-center gap-2">
            {duskMode ? <Sun className="h-3.5 w-3.5 shrink-0" /> : <Moon className="h-3.5 w-3.5 shrink-0" />}
            {isWide && <span>{duskMode ? 'Daylight Cocoa' : 'Dusk Mode'}</span>}
          </span>
          {isWide && (
            <span className="text-[9px] uppercase tracking-widest opacity-80">
              {duskMode ? 'Light' : 'Dark'}
            </span>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Fallback radial sweep when View Transitions API is unsupported */}
      {fallbackSweep && (
        <div
          key={fallbackSweep.id}
          className="atrium-radial-fallback"
          style={{ background: fallbackSweep.color }}
        />
      )}

      {/* MOBILE (<720px): Slide-Over Frosted Glass Menu Drawer (hidden at >=720px) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 min-[720px]:hidden">
          <div
            className="absolute inset-0 bg-black/45 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside
            aria-label="SWEETIX Frosted Menu Drawer"
            className="atrium-slab fixed inset-y-3 left-3 w-[268px] rounded-[26px]"
          >
            {renderSheets(true, true)}
          </aside>
        </div>
      )}
    </>
  );
}
