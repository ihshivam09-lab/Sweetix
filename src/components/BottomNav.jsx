import { Award, Home, PenTool, ShoppingBag, User } from 'lucide-react';
import { useSweetix } from '../context/SweetixContext';

const TABS = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'shop', label: 'Shop', icon: ShoppingBag },
  { id: 'customize', label: 'Customize', icon: PenTool },
  { id: 'rewards', label: 'Rewards', icon: Award },
  { id: 'account', label: 'Account', icon: User },
];

export default function BottomNav() {
  const { activeTab, navigateTo } = useSweetix();

  return (
    <nav
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#704638]/15 shadow-[0_-6px_24px_rgba(36,19,15,0.08)] pb-[env(safe-area-inset-bottom)]"
      aria-label="Mobile Navigation"
    >
      <div className="max-w-lg mx-auto grid grid-cols-5 h-16 px-1">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive =
            activeTab === tab.id || (tab.id === 'account' && activeTab === 'orders');
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => navigateTo(tab.id, tab.id === 'account' ? { accountSection: null } : {})}
              className={`relative flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                isActive ? 'text-[#24130F]' : 'text-[#704638]/75 hover:text-[#24130F]'
              }`}
            >
              {isActive && (
                <span className="absolute top-0 w-8 h-0.5 rounded-full bg-[#C6A16B]" />
              )}
              <span
                className={`p-1.5 rounded-xl transition-colors ${
                  isActive ? 'bg-[#FFF8EF] text-[#24130F]' : ''
                }`}
              >
                <Icon
                  className={`w-5 h-5 ${
                    isActive ? 'stroke-[2.3] text-[#24130F]' : 'stroke-[1.75]'
                  }`}
                />
              </span>
              <span className={`text-[11px] leading-none ${isActive ? 'font-bold' : 'font-medium'}`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
