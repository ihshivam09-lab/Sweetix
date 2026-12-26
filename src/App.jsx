import { CheckCircle2, Info } from 'lucide-react';
import { useMemo } from 'react';
import { SweetixProvider, useSweetix } from './context/SweetixContext';
import SEO, { SITE_CONFIG, resolveSiteBaseUrl } from './components/SEO';
import AboutScreen from './components/AboutScreen';
import AccountScreen from './components/AccountScreen';
import AuthModal from './components/AuthModal';
import CartDrawer from './components/CartDrawer';
import ConfirmModal from './components/ConfirmModal';
import ContactLocationModal from './components/ContactLocationModal';
import CustomRequestPage from './components/CustomRequestPage';
import CustomizeScreen from './components/CustomizeScreen';
import RequestsInboxPage from './components/RequestsInboxPage';
import Footer from './components/Footer';
import Header from './components/Header';
import HomeScreen from './components/HomeScreen';
import InvoiceModal from './components/InvoiceModal';
import LeaderboardScreen from './components/LeaderboardScreen';
import LegalScreen from './components/LegalScreen';
import MobileBottomNav from './components/MobileBottomNav';
import OrderConfirmedModal from './components/OrderConfirmedModal';
import OrdersHubScreen from './components/OrdersHubScreen';
import ProductModal from './components/ProductModal';
import RewardsScreen from './components/RewardsScreen';
import ShopScreen from './components/ShopScreen';
import MaintenanceShutdownOverlay from './components/MaintenanceShutdownOverlay';
import AtriumChocolateSidebar from './components/ui/AtriumChocolateSidebar';

function SweetixShell() {
  const { activeTab, toast, catalogProducts, productReviews, selectedProduct } = useSweetix();

  const seoMeta = useMemo(() => {
    const baseUrl = resolveSiteBaseUrl();
    const orgSchema = {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: SITE_CONFIG.siteName,
      url: baseUrl,
      logo: `${baseUrl}/images/sweetix-logo.png`,
      email: SITE_CONFIG.supportEmail,
      sameAs: [SITE_CONFIG.instagramUrl],
    };
    const websiteSchema = {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: SITE_CONFIG.siteName,
      url: baseUrl,
      inLanguage: SITE_CONFIG.language,
    };

    const buildProductSchema = (prod) => {
      const verifiedRevs = (productReviews[prod.id] || []).filter((r) => r.isVerified);
      const schema = {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: prod.name,
        description: prod.description,
        image: prod.image?.startsWith('http')
          ? prod.image
          : `${baseUrl}${prod.image?.startsWith('/') ? prod.image : `/${prod.image}`}`,
        brand: {
          '@type': 'Brand',
          name: SITE_CONFIG.siteName,
        },
        offers: {
          '@type': 'Offer',
          priceCurrency: 'INR',
          price: String(prod.price),
          availability:
            (prod.stock ?? 100) > 0
              ? 'https://schema.org/InStock'
              : 'https://schema.org/OutOfStock',
          url: `${baseUrl}/?tab=shop`,
        },
      };
      if (verifiedRevs.length > 0) {
        const avg =
          verifiedRevs.reduce((s, r) => s + Number(r.rating || 5), 0) / verifiedRevs.length;
        schema.aggregateRating = {
          '@type': 'AggregateRating',
          ratingValue: Number(avg.toFixed(1)),
          reviewCount: verifiedRevs.length,
          bestRating: 5,
          worstRating: 1,
        };
      }
      return schema;
    };

    if (selectedProduct) {
      return {
        title: selectedProduct.name,
        description: selectedProduct.description,
        path: '/?tab=shop',
        image: selectedProduct.image,
        type: 'product',
        noindex: false,
        jsonLd: [orgSchema, buildProductSchema(selectedProduct)],
      };
    }

    const tabSeoMap = {
      home: {
        title: undefined,
        description: SITE_CONFIG.defaultDescription,
        path: '/',
        noindex: false,
        jsonLd: [orgSchema, websiteSchema, ...catalogProducts.map(buildProductSchema)],
      },
      shop: {
        title: 'Shop Personalized Chocolate Gifts & Hampers',
        description:
          'Browse handcrafted SWEETIX Belgian chocolate bars, truffle boxes, chocolate hearts, and luxury gift hampers with custom greeting cards.',
        path: '/?view=shop',
        noindex: false,
        jsonLd: [orgSchema, ...catalogProducts.map(buildProductSchema)],
      },
      product: {
        title: selectedProduct?.name || 'Chocolate Gift Box',
        description: selectedProduct?.description || SITE_CONFIG.defaultDescription,
        path: selectedProduct?.id ? `/?view=product&id=${selectedProduct.id}` : '/?view=shop',
        image: selectedProduct?.image,
        type: 'product',
        noindex: false,
        jsonLd: selectedProduct ? [orgSchema, buildProductSchema(selectedProduct)] : [orgSchema],
      },
      cart: {
        title: 'My Shopping Cart',
        description: 'Review your personalized SWEETIX chocolate gifts and apply reward coupons.',
        path: '/?view=cart',
        noindex: true,
        jsonLd: [orgSchema],
      },
      checkout: {
        title: '3-Step Smart Checkout',
        description: 'Complete your SWEETIX personalized chocolate gift order.',
        path: '/?view=checkout',
        noindex: true,
        jsonLd: [orgSchema],
      },
      onboarding: {
        title: 'Set Up Delivery Details',
        description: 'Save your delivery address and +91 mobile number for SWEETIX orders.',
        path: '/?view=onboarding',
        noindex: true,
        jsonLd: [orgSchema],
      },
      invoice: {
        title: 'Order Receipt',
        description: 'View or download your SWEETIX order receipt.',
        path: '/?view=invoice',
        noindex: true,
        jsonLd: [orgSchema],
      },
      'order-confirmed': {
        title: 'Order Confirmed — Thank You!',
        description: 'Your SWEETIX personalized chocolate order is confirmed.',
        path: '/?view=order-confirmed',
        noindex: true,
        jsonLd: [orgSchema],
      },
      customize: {
        title: 'Customize Studio — Chocolate Engraving & Greeting Cards',
        description:
          'Engrave your custom message on Belgian chocolate, upload a greeting card or photo, and customize your gift box cover.',
        path: '/?tab=customize',
        noindex: false,
        jsonLd: [orgSchema],
      },
      rewards: {
        title: 'Loyalty Rewards & Referral Program',
        description:
          'Earn 15 points per ₹100 spent on SWEETIX orders and refer friends for 100 bonus points on ₹499+ orders.',
        path: '/?tab=rewards',
        noindex: false,
        jsonLd: [orgSchema],
      },
      leaderboard: {
        title: 'Top Gifters Live Leaderboard',
        description:
          'Live verified rankings of SWEETIX gift lovers celebrating every sweet moment across India.',
        path: '/?tab=leaderboard',
        noindex: false,
        jsonLd: [orgSchema],
      },
      legal: {
        title: 'Terms & Conditions and Privacy Policy',
        description:
          'Read SWEETIX Terms & Conditions, Privacy Policy, data collection transparency, and cancellation guidelines.',
        path: '/?tab=legal',
        noindex: false,
        jsonLd: [orgSchema],
      },
      about: {
        title: 'Our Story — Handcrafted Luxury Chocolates',
        description:
          'Discover the story of SWEETIX Chocolatier, founded by 14-year-old Shivam Raj in Bihar — 100% pure cocoa butter, custom engraving, and pan-India thermal delivery.',
        path: '/?view=about',
        noindex: false,
        jsonLd: [orgSchema],
      },
      'custom-request': {
        title: 'Request Your Own Customization — Bespoke & Bulk Concierge',
        description:
          'Tell us your vision — bespoke luxury hampers, wedding favors, and mixed chocolate retail stock curated by SWEETIX Chocolatier.',
        path: '/?view=custom-request',
        noindex: false,
        jsonLd: [orgSchema],
      },
      'requests-inbox': {
        title: 'Daily Requests Inbox — SWEETIX Concierge',
        description: 'View and manage incoming bespoke and bulk chocolate customization requests.',
        path: '/?view=requests-inbox',
        noindex: true,
        jsonLd: [orgSchema],
      },
      orders: {
        title: 'My Orders & Live Tracking',
        description: 'View and track your personalized SWEETIX chocolate orders.',
        path: '/orders',
        noindex: true,
        jsonLd: [orgSchema],
      },
      account: {
        title: 'My Account & Settings',
        description: 'Manage your SWEETIX profile, addresses, wishlist, and account settings.',
        path: '/account',
        noindex: true,
        jsonLd: [orgSchema],
      },
    };

    return tabSeoMap[activeTab] || tabSeoMap.home;
  }, [activeTab, catalogProducts, productReviews, selectedProduct]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF8F3] text-[#231914] overflow-x-hidden">
      <SEO {...seoMeta} />
      <Header />

      <main className="flex-1 max-w-7xl w-full mx-auto px-3.5 sm:px-6 lg:px-8 pt-4 sm:pt-8">
        {activeTab === 'home' && <HomeScreen />}
        {activeTab === 'shop' && <ShopScreen />}
        {activeTab === 'product' && <ProductModal />}
        {activeTab === 'cart' && <CartDrawer />}
        {activeTab === 'checkout' && <CartDrawer />}
        {activeTab === 'about' && <AboutScreen />}
        {activeTab === 'customize' && <CustomizeScreen />}
        {activeTab === 'custom-request' && <CustomRequestPage />}
        {activeTab === 'requests-inbox' && <RequestsInboxPage />}
        {activeTab === 'orders' && <OrdersHubScreen />}
        {activeTab === 'order-confirmed' && <OrderConfirmedModal />}
        {activeTab === 'invoice' && <InvoiceModal />}
        {activeTab === 'onboarding' && <ContactLocationModal />}
        {activeTab === 'rewards' && <RewardsScreen />}
        {activeTab === 'leaderboard' && <LeaderboardScreen />}
        {activeTab === 'account' && <AccountScreen />}
        {activeTab === 'legal' && <LegalScreen />}
      </main>

      <Footer />
      <AtriumChocolateSidebar />
      <MobileBottomNav />
      <AuthModal />
      <ConfirmModal />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 lg:bottom-6 left-3.5 right-3.5 sm:left-auto sm:right-6 z-50 sm:max-w-sm bg-[#24130F] text-[#FFF8EF] border border-[#C6A16B]/60 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5"
        >
          {toast.tone === 'info' ? (
            <Info className="w-4 h-4 text-[#C6A16B] shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          )}
          <span className="text-xs sm:text-sm font-medium">{toast.message}</span>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <SweetixProvider>
      <MaintenanceShutdownOverlay>
        <SweetixShell />
      </MaintenanceShutdownOverlay>
    </SweetixProvider>
  );
}
