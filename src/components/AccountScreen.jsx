import {
  ArrowLeft,
  Bookmark,
  ChevronRight,
  Copy,
  Crown,
  Heart,
  HelpCircle,
  LogIn,
  LogOut,
  MapPin,
  Package,
  Settings,
  Share2,
  Trash2,
  Trophy,
} from 'lucide-react';
import { useSweetix } from '../context/SweetixContext';
import AddressesView from './account/AddressesView';
import OrdersView from './account/OrdersView';
import ProfileSettingsView from './account/ProfileSettingsView';
import SupportView from './account/SupportView';
import WishlistView from './account/WishlistView';

export default function AccountScreen() {
  const {
    user,
    toggleLogin,
    openAuthModal,
    catalogProducts,
    points,
    orders,
    wishlist,
    savedDesigns,
    deleteSavedDesign,
    startCustomization,
    addresses,
    accountSection,
    setAccountSection,
    navigateTo,
    requestConfirm,
    referralCode,
    profileReferredBy,
    referralRewardCredited,
    showToast,
  } = useSweetix();

  const wishlistedProducts = catalogProducts.filter((p) => wishlist.includes(p.id));

  const menuRows = [
    {
      id: 'orders',
      label: 'My Orders',
      subtitle: `${orders.length} active & past orders`,
      icon: Package,
      onClick: () => navigateTo('orders'),
    },
    {
      id: 'leaderboard',
      label: 'Leaderboard',
      subtitle: 'Top Gifters ranking & your live position',
      icon: Trophy,
      onClick: () => navigateTo('leaderboard'),
    },
    {
      id: 'addresses',
      label: 'My Addresses',
      subtitle: `${addresses.length} saved delivery addresses`,
      icon: MapPin,
      onClick: () => setAccountSection('addresses'),
    },
    {
      id: 'rewards',
      label: 'My Rewards',
      subtitle: `${points} Reward Points • 15 Points per ₹100 Spent`,
      icon: Crown,
      onClick: () => navigateTo('rewards'),
    },
    {
      id: 'wishlist',
      label: 'Wishlist',
      subtitle: `${wishlistedProducts.length} saved chocolates`,
      icon: Heart,
      onClick: () => setAccountSection('wishlist'),
    },
    {
      id: 'saved',
      label: 'Saved Designs',
      subtitle: `${savedDesigns.length} custom chocolate designs`,
      icon: Bookmark,
      onClick: () => setAccountSection('saved'),
    },
    {
      id: 'support',
      label: 'Support',
      subtitle: 'Order help, tickets & FAQs',
      icon: HelpCircle,
      onClick: () => setAccountSection('support'),
    },
    {
      id: 'settings',
      label: 'Settings',
      subtitle: 'Profile, notifications, UPI & security',
      icon: Settings,
      onClick: () => setAccountSection('settings'),
    },
  ];

  // Sub-views
  if (accountSection) {
    return (
      <div className="max-w-3xl mx-auto w-full min-w-0 space-y-6 pb-8">
        <button
          type="button"
          onClick={() => setAccountSection(null)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#704638] hover:text-[#24130F] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to My Account</span>
        </button>

        {accountSection === 'orders' && <OrdersView />}
        {accountSection === 'addresses' && <AddressesView />}
        {accountSection === 'wishlist' && <WishlistView />}
        {accountSection === 'support' && <SupportView />}
        {accountSection === 'settings' && <ProfileSettingsView />}

        {accountSection === 'saved' && (
          <div className="space-y-4">
            <h2 className="font-luxury text-2xl sm:text-3xl font-bold text-[#24130F]">
              Saved Chocolate Designs
            </h2>
            {savedDesigns.length > 0 ? (
              <div className="space-y-3">
                {savedDesigns.map((d) => (
                  <div
                    key={d.id}
                    className="bg-white rounded-2xl p-4 border border-[#704638]/15 flex items-center justify-between gap-4"
                  >
                    <div>
                      <p className="font-luxury text-base font-bold text-[#24130F]">
                        &ldquo;{d.message}&rdquo;
                      </p>
                      <p className="text-xs text-[#704638] mt-0.5">
                        {d.productName} • {d.style} Style • {d.finish} • Saved {d.createdAt}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          startCustomization({
                            productId: d.productId,
                            message: d.message,
                            step: 3,
                          })
                        }
                        className="px-4 py-2 rounded-full bg-[#24130F] text-[#FFF8EF] text-xs font-semibold cursor-pointer"
                      >
                        Load
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          requestConfirm({
                            title: 'Delete Saved Design?',
                            message: `Delete saved design "${d.message}" for ${d.productName}?`,
                            confirmLabel: 'Delete',
                            cancelLabel: 'Keep',
                            onConfirm: () => deleteSavedDesign(d.id),
                          })
                        }
                        className="p-2 text-[#704638] hover:text-red-700 cursor-pointer"
                        aria-label="Delete saved design"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-8 text-center border border-[#704638]/15 space-y-3">
                <Bookmark className="w-8 h-8 text-[#C6A16B] mx-auto" />
                <p className="text-sm text-[#704638]">
                  No saved designs yet. Use &ldquo;Save Design&rdquo; in the Customize Studio.
                </p>
                <button
                  type="button"
                  onClick={() => startCustomization({ step: 1 })}
                  className="px-5 py-2.5 rounded-full bg-[#24130F] text-[#FFF8EF] text-xs font-semibold cursor-pointer"
                >
                  Open Customize Studio
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // Main Account Menu Screen
  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-8">
      <div>
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#704638]">
          Member Profile
        </span>
        <h1 className="font-luxury text-3xl sm:text-4xl font-bold text-[#24130F] mt-0.5">
          My Account
        </h1>
      </div>

      {/* Profile Header */}
      <div className="bg-white rounded-3xl border border-[#704638]/15 p-6 text-center shadow-xs relative overflow-hidden">
        <div
          className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#F6EBDC] to-transparent pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-col items-center">
          <div className="h-16 sm:h-20 aspect-[1.82/1] rounded-2xl overflow-hidden bg-[#FFF4E0] border-2 border-[#C6A16B]/60 shadow-md flex items-center justify-center p-1.5">
            <img
              src="/images/sweetix-logo.png"
              alt="SWEETIX Chocolatier"
              className="w-full h-full object-contain object-center"
            />
          </div>

          <h2 className="font-luxury text-2xl font-bold text-[#24130F] mt-3">
            {user.loggedIn ? user.name : 'Guest Chocolate Lover'}
          </h2>
          <p className="text-xs sm:text-sm text-[#704638] mt-0.5">
            {user.loggedIn
              ? `${user.username || '@sweetix_lover'} • ${user.email}`
              : 'Sign in with Google or Email to sync orders, rewards & saved designs'}
          </p>

          {!user.loggedIn && (
            <button
              type="button"
              onClick={() => openAuthModal()}
              className="mt-4 px-6 py-2.5 rounded-full bg-[#24130F] hover:bg-[#38221D] text-[#FFF8EF] text-xs sm:text-sm font-bold inline-flex items-center gap-2 shadow-sm cursor-pointer"
            >
              <LogIn className="w-4 h-4 text-[#C6A16B]" />
              <span>Login / Sign Up</span>
            </button>
          )}
        </div>
      </div>

      {/* Refer & Earn 100 Points */}
      {user.loggedIn && referralCode && (
        <div className="bg-gradient-to-r from-[#24130F] to-[#38221D] text-[#FFF8EF] rounded-3xl border border-[#C6A16B]/45 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-[#C6A16B]/50 flex items-center justify-center shrink-0">
              <Share2 className="w-5 h-5 text-[#C6A16B]" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#C6A16B]">
                  Code: {referralCode}
                </p>
                {profileReferredBy && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      referralRewardCredited
                        ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40'
                        : 'bg-amber-500/20 text-amber-200 border border-amber-400/40'
                    }`}
                  >
                    {referralRewardCredited ? '✓ +100 Pts Credited' : 'Pending ₹499+ Order'}
                  </span>
                )}
              </div>
              <h3 className="font-luxury text-lg font-bold">
                Refer &amp; Earn 100 Points
              </h3>
              <p className="text-xs text-[#F6EBDC]/80">
                Share your invite link — you earn 100 Bonus Points as soon as your friend places
                their first order of ₹499 or more!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              const origin =
                typeof window !== 'undefined' ? window.location.origin : 'https://sweetix.in';
              const link = `${origin}/?ref=${referralCode}`;
              if (navigator.clipboard?.writeText) {
                navigator.clipboard.writeText(link).catch(() => {});
              }
              showToast('Referral link copied!');
            }}
            className="w-full sm:w-auto px-4 py-2.5 rounded-full bg-[#C6A16B] hover:bg-[#d4b07b] text-[#24130F] text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>Copy Referral Link</span>
          </button>
        </div>
      )}

      {/* Navigation List */}
      <div className="bg-white rounded-3xl border border-[#704638]/15 divide-y divide-[#704638]/10 shadow-xs overflow-hidden">
        {menuRows.map((row) => {
          const Icon = row.icon;
          return (
            <button
              key={row.id}
              type="button"
              onClick={row.onClick}
              className="w-full px-5 py-4 flex items-center justify-between gap-4 hover:bg-[#FFF8EF]/70 transition-colors text-left cursor-pointer"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#FFF8EF] border border-[#704638]/15 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-[#24130F]" />
                </div>
                <div>
                  <p className="text-sm sm:text-base font-semibold text-[#24130F]">{row.label}</p>
                  <p className="text-xs text-[#704638]">{row.subtitle}</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#704638]" />
            </button>
          );
        })}

        {/* Logout / Sign In Row */}
        <button
          type="button"
          onClick={() => {
            if (user.loggedIn) {
              requestConfirm({
                title: 'Sign Out?',
                message: 'Are you sure you want to logout from SWEETIX on this device?',
                confirmLabel: 'Logout',
                cancelLabel: 'Stay Signed In',
                onConfirm: toggleLogin,
              });
            } else {
              openAuthModal();
            }
          }}
          className="w-full px-5 py-4 flex items-center justify-between gap-4 hover:bg-[#FFF8EF]/70 transition-colors text-left cursor-pointer"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#FFF8EF] border border-[#704638]/15 flex items-center justify-center shrink-0">
              {user.loggedIn ? (
                <LogOut className="w-5 h-5 text-[#704638]" />
              ) : (
                <LogIn className="w-5 h-5 text-[#C6A16B]" />
              )}
            </div>
            <div>
              <p className="text-sm sm:text-base font-semibold text-[#24130F]">
                {user.loggedIn ? 'Logout' : 'Sign In'}
              </p>
              <p className="text-xs text-[#704638]">
                {user.loggedIn ? 'Sign out of this device' : 'Reconnect as Sweetix Lover'}
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#704638]" />
        </button>
      </div>
    </div>
  );
}
