import { Home, Package, ShoppingBag, ShoppingCart, Sparkles } from 'lucide-react';
import { useSweetix } from '../context/SweetixContext';

export default function MobileBottomNav() {
  const { activeTab, navigateTo, cartCount, setCartOpen } = useSweetix();

  const handleHome = () => {
    navigateTo('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleShop = () => {
    navigateTo('shop');
  };

  const handleCustomize = () => {
    navigateTo('customize');
  };

  const handleCart = () => {
    if (typeof setCartOpen === 'function') {
      setCartOpen(true);
    }
    navigateTo('cart');
  };

  const handleOrders = () => {
    navigateTo('orders');
  };

  const items = [
    { id: 'home', label: 'Home', icon: Home, onClick: handleHome, active: activeTab === 'home' },
    { id: 'shop', label: 'Shop', icon: ShoppingBag, onClick: handleShop, active: activeTab === 'shop' },
    {
      id: 'customize',
      label: 'Customize',
      icon: Sparkles,
      onClick: handleCustomize,
      active: activeTab === 'customize',
    },
    {
      id: 'cart',
      label: 'Cart',
      icon: ShoppingCart,
      onClick: handleCart,
      active: activeTab === 'cart' || activeTab === 'checkout',
      badge: cartCount,
    },
    { id: 'orders', label: 'Orders', icon: Package, onClick: handleOrders, active: activeTab === 'orders' },
  ];

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="min-[720px]:hidden fixed bottom-2.5 left-3 right-3 z-40 rounded-[24px] bg-[#FFFFFF]/95 backdrop-blur-xl border border-[#E5D9C5] text-[#231914] shadow-[0_14px_36px_rgba(35,25,20,0.14)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="max-w-lg mx-auto grid grid-cols-5 h-15 px-1.5">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className={`relative flex flex-col items-center justify-center gap-0.5 rounded-2xl my-1 transition-colors cursor-pointer ${
                item.active
                  ? 'bg-[#C8963E]/18 text-[#231914] border border-[#C8963E]/60'
                  : 'text-[#5C4D44] hover:text-[#231914]'
              }`}
            >
              <span className="relative p-1 rounded-xl">
                <Icon className={`w-4.5 h-4.5 ${item.active ? 'stroke-[2.3] text-[#4A1C28]' : 'stroke-[1.8]'}`} />
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="absolute -top-1 -right-1.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#4A1C28] text-[#FFFDF9] text-[9px] font-extrabold flex items-center justify-center shadow-xs">
                    {item.badge}
                  </span>
                )}
              </span>
              <span className={`text-[10px] leading-none ${item.active ? 'font-bold text-[#231914]' : 'font-medium'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
