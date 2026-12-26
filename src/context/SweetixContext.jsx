import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  deleteUser,
  getRedirectResult,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail as firebaseSendPasswordReset,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut as firebaseSignOut,
  updatePassword as firebaseUpdatePassword,
  updateProfile,
} from 'firebase/auth';
import {
  ACTIVE_COUPONS,
  HERO_SLIDES,
  INITIAL_ADDRESSES,
  INITIAL_CART_ITEMS,
  INITIAL_ORDERS,
  INITIAL_SUPPORT_TICKETS,
  PRODUCTS,
} from '../data/sweetixData';
import {
  firebaseAuth,
  googleAuthProvider,
  isFirebaseConfigured,
  toSessionUser,
} from '../lib/firebase';
import { fetchClientPublicIp } from '../lib/locationTelemetry';
import { verifyRazorpayPayment } from '../lib/razorpay';
import {
  dataUrlToBlob,
  isSupabaseConfigured,
  readFileAsDataUrl,
  supabase,
  uploadPrivateFileWithProgress,
} from '../lib/supabase';
import {
  clearDeliveryCookie,
  isDeliveryDetailsComplete,
  readDeliveryCookie,
  writeDeliveryCookie,
} from '../utils/deliveryCookie';
import { sanitizeText } from '../utils/sanitize';

function formatFirebaseError(err) {
  if (err) {
    console.error('SWEETIX Auth error:', err?.code || err?.message || err);
  }
  const code = err?.code || '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email or password. Please check your credentials and try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Please switch to Login.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters long.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/popup-closed-by-user':
      return 'Google Sign-In was closed before completing login.';
    case 'auth/popup-blocked':
      return 'Pop-up was blocked by your browser. Please allow pop-ups and try again.';
    case 'auth/unauthorized-domain':
      return 'This domain is not authorized in Firebase Authentication. Please add it to Firebase Console → Authentication → Settings → Authorized domains.';
    case 'auth/operation-not-allowed':
      return 'This sign-in option is temporarily unavailable. Please try again in a moment.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment before trying again.';
    case 'auth/requires-recent-login':
      return 'For your security, please sign out and sign back in before updating your password.';
    default:
      return 'Unable to sign in right now. Please try again.';
  }
}

const SweetixContext = createContext(null);

const STORAGE_KEYS = {
  cart: 'sweetix_cart_v1',
  wishlist: 'sweetix_wishlist_v1',
  points: 'sweetix_points_v1',
  loyaltyDiscount: 'sweetix_loyalty_discount_v1',
  orders: 'sweetix_orders_v1',
  savedDesigns: 'sweetix_saved_designs_v1',
  coupon: 'sweetix_coupon_v1',
  addresses: 'sweetix_addresses_v1',
  user: 'sweetix_user_v1',
  claimedActions: 'sweetix_claimed_actions_v1',
  tickets: 'sweetix_tickets_v1',
  reviews: 'sweetix_reviews_v1',
  referralCode: 'sweetix_ref_code_v1',
};

export function normalizeIndianPhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  const trimmed =
    digits.length === 12 && digits.startsWith('91')
      ? digits.slice(2)
      : digits.length === 11 && digits.startsWith('0')
        ? digits.slice(1)
        : digits;
  if (!/^\d{10}$/.test(trimmed)) return null;
  return `+91${trimmed}`;
}

const LEGACY_IMAGE_MAP = {
  '/images/product-bar.png': '/images/prod-1-bar.jpg',
  '/images/product-bar.jpg': '/images/prod-1-bar.jpg',
  '/images/product-truffle.png': '/images/prod-2-burgundy-box.jpg',
  '/images/product-truffle.jpg': '/images/prod-2-burgundy-box.jpg',
  '/images/product-hearts.png': '/images/prod-6-hearts.jpg',
  '/images/product-hearts.jpg': '/images/prod-6-hearts.jpg',
  '/images/product-hamper.png': '/images/prod-5-hamper.jpg',
  '/images/product-hamper.jpg': '/images/prod-5-hamper.jpg',
  '/images/sweetix-hamper.jpg': '/images/prod-5-hamper.jpg',
  '/images/sweetix-hearts.jpg': '/images/prod-6-hearts.jpg',
  '/images/sweetix-truffles-collection.jpg': '/images/prod-7-grand-love.jpg',
};

const VALID_PRODUCT_IDS = new Set(PRODUCTS.map((p) => p.id));

function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed = JSON.parse(raw);
    if (key === STORAGE_KEYS.cart && Array.isArray(parsed)) {
      return parsed
        .filter((item) => VALID_PRODUCT_IDS.has(item.productId))
        .map((item) => ({
          ...item,
          image: LEGACY_IMAGE_MAP[item.image] || item.image,
          price: Math.max(item.price || 499, 499),
        }));
    }
    if (key === STORAGE_KEYS.wishlist && Array.isArray(parsed)) {
      return parsed.filter((id) => VALID_PRODUCT_IDS.has(id));
    }
    return parsed;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function mapDbProduct(row) {
  return {
    id: row.id,
    productNumber: row.product_number,
    series: row.series,
    name: row.name,
    shortName: row.short_name,
    price: row.price,
    minOrder: row.min_order,
    packLabel: row.pack_label,
    priceSublabel: row.price_sublabel,
    rating: Number(row.rating || 0),
    categories: row.categories || [],
    occasions: row.occasions || [],
    canEngraveChocolate: Boolean(row.can_engrave_chocolate),
    variants: Array.isArray(row.variants) ? row.variants : [],
    weight: row.weight,
    image: row.image_url,
    videoUrl: row.video_url || null,
    galleryImages: Array.isArray(row.gallery_images) ? row.gallery_images : [],
    badge: row.badge,
    description: row.description,
    ingredients: row.ingredients,
    allergens: row.allergens,
    stock: row.stock ?? 100,
    isActive: row.is_active !== false,
  };
}

function mapDbOrder(row) {
  const orderedList = Array.isArray(row.ordered_products)
    ? row.ordered_products
    : Array.isArray(row.order_items)
      ? row.order_items
      : [];

  return {
    id: row.order_number || row.id,
    dbId: row.id,
    customerName: row.customer_name || '',
    phone: row.phone_number || '',
    city: row.city || row.delivery_address?.city || '',
    pincode: row.pincode || row.delivery_address?.pincode || '',
    earnedPoints: Number(row.earned_points ?? 0),
    deliveryDate: row.delivery_date || null,
    occasion: row.occasion || '',
    isFastOrder: Boolean(row.is_fast_order),
    courierName: row.courier_name || '',
    trackingNumber: row.tracking_number || '',
    trackingUrl: row.tracking_url || '',
    damageClaimStatus: row.damage_claim_status || null,
    damageVideoPath: row.damage_video_path || null,
    damageVideoUrl: row.damage_video_url || null,
    damageReason: row.damage_reason || '',
    damageClaimedAt: row.damage_claimed_at || null,
    selectedTemplate: row.selected_template || null,
    uploadedPhotoUrls: Array.isArray(row.uploaded_photo_urls) ? row.uploaded_photo_urls : [],
    recipientName: row.recipient_name || '',
    senderName: row.sender_name || '',
    customNote: row.custom_note || '',
    placedDate: new Date(row.created_at).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
    expectedDate:
      row.expected_date && !/^expected in 2 days?$/i.test(String(row.expected_date).trim())
        ? row.expected_date
        : 'Expected under 10 days',
    subtotal: Number(row.subtotal_price ?? row.subtotal ?? 0),
    deliveryFee: Number(row.delivery_charge ?? row.delivery_fee ?? 0),
    discountAmount: Number(row.discount_amount ?? 0),
    couponDiscount: Number(row.coupon_discount ?? row.discount_amount ?? 0),
    rewardPointsUsed: Number(row.reward_points_used ?? 0),
    rewardDiscount: Number(row.reward_discount ?? 0),
    couponCode: row.coupon_code || '',
    appliedCoupons: Array.isArray(row.applied_coupons) ? row.applied_coupons : [],
    appliedCouponsBreakdown: Array.isArray(row.applied_coupons_breakdown)
      ? row.applied_coupons_breakdown
      : [],
    total: Number(row.total_price ?? row.total_amount ?? 0),
    paymentMethod: row.payment_method,
    paymentStatus: row.payment_status || 'Pending',
    razorpayOrderId: row.razorpay_order_id || '',
    razorpayPaymentId: row.razorpay_payment_id || '',
    paidAt: row.paid_at || row.razorpay_verified_at || null,
    deliveredAt: row.delivered_at || null,
    hidePriceOnInvoice: Boolean(row.hide_price_on_invoice),
    status: row.order_status || row.status || 'Order Placed',
    statusStep: row.status_step ?? 1,
    googleMapsLink: row.google_maps_link || row.delivery_address?.google_maps_url || null,
    items: orderedList.map((oi) => ({
      productId: oi.product_id,
      name: oi.product_name,
      quantity: oi.quantity,
      price: Number(oi.unit_price ?? 0),
      itemTotal: Number(oi.item_total ?? (oi.unit_price || 0) * (oi.quantity || 1)),
      image: oi.image_url,
      customMessage: oi.engraving_text ?? oi.custom_text ?? '',
      engravingStyle: oi.engraving_style || 'Classic',
      flavorChoice: oi.flavor_choice || oi.variant_label || '',
      printedLetterName: oi.greeting_file_name,
      greetingFilePath: oi.greeting_letter_path ?? oi.greeting_file_path,
      boxCoverEnabled: Boolean(oi.box_cover_enabled),
      boxCoverFileName: oi.box_cover_file_name,
      boxCoverFilePath: oi.box_cover_path ?? oi.box_cover_file_path,
    })),
    address:
      row.delivery_location
        ? `${row.delivery_location}, ${row.city || ''}${row.state ? `, ${row.state}` : ''}${
            row.pincode ? ` - ${row.pincode}` : ''
          }`.replace(/^,\s*/, '')
        : row.delivery_address?.formatted ||
          `${row.delivery_address?.houseNo || ''}, ${row.delivery_address?.city || ''}`,
    timeline: Array.isArray(row.timeline) ? row.timeline : [],
  };
}

const VALID_VIEWS = new Set([
  'home',
  'shop',
  'product',
  'cart',
  'checkout',
  'about',
  'customize',
  'custom-request',
  'requests-inbox',
  'orders',
  'rewards',
  'leaderboard',
  'account',
  'onboarding',
  'invoice',
  'order-confirmed',
  'legal',
]);

function parseUrlViewState() {
  if (typeof window === 'undefined') {
    return { tab: 'home', productId: null, orderId: null };
  }
  const params = new URLSearchParams(window.location.search);
  const rawView = params.get('view') || params.get('tab');
  const productId = params.get('id') || null;
  const orderId = params.get('order') || null;
  if (window.location.hash === '#our-story') {
    return { tab: 'about', productId: null, orderId: null };
  }
  const normalized = rawView === 'track' ? 'orders' : rawView;
  if (normalized && VALID_VIEWS.has(normalized)) {
    return { tab: normalized, productId, orderId };
  }
  return { tab: 'home', productId, orderId };
}

function buildUrlForView(tab, options = {}) {
  if (tab === 'home') return '/';
  if (tab === 'product') {
    return options.productId
      ? `/?view=product&id=${encodeURIComponent(options.productId)}`
      : '/?view=shop';
  }
  if (tab === 'orders') {
    return options.orderId
      ? `/?view=orders&order=${encodeURIComponent(options.orderId)}`
      : '/?view=orders';
  }
  if (tab === 'invoice') {
    return options.orderId
      ? `/?view=invoice&order=${encodeURIComponent(options.orderId)}`
      : '/?view=orders';
  }
  return `/?view=${encodeURIComponent(tab)}`;
}

function scrollToTopInstant() {
  if (typeof window === 'undefined') return;
  try {
    window.scrollTo({ top: 0, behavior: 'instant' });
  } catch {
    window.scrollTo(0, 0);
  }
}

export function SweetixProvider({ children }) {
  const initialUrlState = useMemo(() => parseUrlViewState(), []);
  const [activeTab, setActiveTab] = useState(initialUrlState.tab);
  const activeTabRef = useRef(activeTab);
  useEffect(() => {
    activeTabRef.current = activeTab;
  }, [activeTab]);
  const [shopCategory, setShopCategory] = useState('All');
  const [shopOccasion, setShopOccasion] = useState(null);
  const [shopSearch, setShopSearch] = useState('');
  const [selectedProductState, setSelectedProductState] = useState(null);
  const [pendingProductId, setPendingProductId] = useState(initialUrlState.productId);
  const [accountSection, setAccountSection] = useState(null);
  const [toast, setToast] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [invoiceOrderIdState, setInvoiceOrderIdState] = useState(initialUrlState.orderId);

  // Auth Modal State (Guest-First UX)
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalReason, setAuthModalReason] = useState('');
  const [pendingCheckoutAfterAuth, setPendingCheckoutAfterAuth] = useState(false);
  const resumeCheckoutAfterOnboardingRef = useRef(false);
  const [pendingOrdersAfterAuth, setPendingOrdersAfterAuth] = useState(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('tab') === 'orders';
  });
  const pendingCheckoutAfterAuthRef = useRef(false);
  const pendingOrdersAfterAuthRef = useRef(pendingOrdersAfterAuth);
  useEffect(() => {
    pendingCheckoutAfterAuthRef.current = pendingCheckoutAfterAuth;
  }, [pendingCheckoutAfterAuth]);
  useEffect(() => {
    pendingOrdersAfterAuthRef.current = pendingOrdersAfterAuth;
  }, [pendingOrdersAfterAuth]);
  const [authFormDraft, setAuthFormDraft] = useState({
    mode: 'login',
    fullName: '',
    email: '',
    password: '',
    phone: '',
    agreedToTerms: false,
  });
  const [legalSection, setLegalSection] = useState('all'); // 'all' | 'terms' | 'privacy'
  const [legalReturnState, setLegalReturnState] = useState(null);
  const [preselectedSupportOrderId, setPreselectedSupportOrderId] = useState(null);
  const [sessionUser, setSessionUser] = useState(() => {
    try {
      const raw = localStorage.getItem('sweetix_verified_session');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [customerProfile, setCustomerProfile] = useState(null);
  const [authReady, setAuthReady] = useState(!isFirebaseConfigured);
  const pendingTermsAcceptedRef = useRef(false);
  const pendingFullNameRef = useRef('');
  const pendingPhoneRef = useRef('');
  const preOnboardingTabRef = useRef('home');
  const deliverySetupCompletedRef = useRef(
    typeof window !== 'undefined' && sessionStorage.getItem('sweetix_delivery_setup_done') === '1'
  );

  const hasCompleteCustomerProfile = useMemo(() => {
    const emailToCheck = customerProfile?.email || sessionUser?.email;
    const cookieDetails = emailToCheck ? readDeliveryCookie(emailToCheck) : null;
    if (customerProfile) {
      if (customerProfile.profile_completed === true) return true;
      const cpComplete = isDeliveryDetailsComplete({
        phone_number: customerProfile.phone_number,
        delivery_address:
          customerProfile.delivery_address || customerProfile.location_address || '',
        city: customerProfile.city,
        state: customerProfile.state,
        pincode: customerProfile.pincode,
      });
      if (cpComplete) return true;
    }
    return isDeliveryDetailsComplete(cookieDetails);
  }, [customerProfile, sessionUser?.email]);
  const [mapsFailed, setMapsFailed] = useState(false);
  const [detectedLocation, setDetectedLocation] = useState(null);
  const [boxCoverAddonPrice, setBoxCoverAddonPrice] = useState(100);
  const [selectedRewardCouponCodes, setSelectedRewardCouponCodes] = useState([]);
  const mapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
  const mapsAvailable = Boolean(mapsApiKey) && !mapsFailed;

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const prevHandler = window.gm_authFailure;
    window.gm_authFailure = () => {
      setMapsFailed(true);
      if (typeof prevHandler === 'function') prevHandler();
    };
    return () => {
      window.gm_authFailure = prevHandler;
    };
  }, []);

  const contactModalOpen = activeTab === 'onboarding';
  const cartOpen = activeTab === 'cart' || activeTab === 'checkout';

  const openContactModal = useCallback(() => {
    if (activeTabRef.current !== 'onboarding') {
      preOnboardingTabRef.current = activeTabRef.current || 'home';
    }
    setActiveTab('onboarding');
    if (typeof window !== 'undefined') {
      const targetUrl = buildUrlForView('onboarding');
      if (`${window.location.pathname}${window.location.search}` !== targetUrl) {
        window.history.pushState(null, '', targetUrl);
      }
    }
    scrollToTopInstant();
  }, []);

  const closeContactModal = useCallback(() => {
    if (activeTabRef.current === 'onboarding') {
      const backTab =
        preOnboardingTabRef.current && preOnboardingTabRef.current !== 'onboarding'
          ? preOnboardingTabRef.current
          : 'home';
      setActiveTab(backTab);
      if (typeof window !== 'undefined') {
        const targetUrl = buildUrlForView(backTab);
        if (`${window.location.pathname}${window.location.search}` !== targetUrl) {
          window.history.pushState(null, '', targetUrl);
        }
      }
      scrollToTopInstant();
    }
  }, []);

  const setContactModalOpen = useCallback(
    (nextOpen) => {
      if (nextOpen) openContactModal();
      else closeContactModal();
    },
    [openContactModal, closeContactModal]
  );

  // Catalog & Hero Banners (loaded from Supabase with instant local fallback)
  const [catalogProducts, setCatalogProducts] = useState(PRODUCTS);
  const [dbHeroSlides, setDbHeroSlides] = useState(HERO_SLIDES);
  const [storeSettings, setStoreSettings] = useState({
    supportEmail: 'sweetix.care@gmail.com',
    instagramHandle: '_sweetixofficial',
    instagramUrl: 'https://www.instagram.com/_sweetixofficial',
  });

  // Persistent States
  const [cart, setCart] = useState(() => readStorage(STORAGE_KEYS.cart, INITIAL_CART_ITEMS));
  const [wishlist, setWishlist] = useState(() => {
    const v1 = readStorage(STORAGE_KEYS.wishlist, []);
    if (Array.isArray(v1) && v1.length > 0) return v1;
    return readStorage('sweetix_wishlist', []);
  });
  const [points, setPoints] = useState(() => readStorage(STORAGE_KEYS.points, 0));
  const [rewardCoupons, setRewardCoupons] = useState([]);
  const [loyaltyDiscountPercent, setLoyaltyDiscountPercent] = useState(0);
  const [orders, setOrders] = useState(() => readStorage(STORAGE_KEYS.orders, INITIAL_ORDERS));
  const [activeOrderId, setActiveOrderId] = useState(() => {
    if (typeof window === 'undefined') return null;
    return new URLSearchParams(window.location.search).get('order') || null;
  });
  const [lastPlacedOrder, setLastPlacedOrderState] = useState(() => {
    try {
      const raw = sessionStorage.getItem('sweetix_last_placed_order');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const setLastPlacedOrder = useCallback((val) => {
    setLastPlacedOrderState(val);
    try {
      if (val) sessionStorage.setItem('sweetix_last_placed_order', JSON.stringify(val));
      else sessionStorage.removeItem('sweetix_last_placed_order');
    } catch {
      // Ignore storage errors
    }
  }, []);
  const [savedDesigns, setSavedDesigns] = useState(() =>
    readStorage(STORAGE_KEYS.savedDesigns, [])
  );
  const [appliedCouponCode, setAppliedCouponCode] = useState(() => {
    const stored = readStorage(STORAGE_KEYS.coupon, '');
    return ACTIVE_COUPONS.some((c) => c.code === stored) ? stored : '';
  });
  const [validatedCoupon, setValidatedCoupon] = useState(null);
  const [addresses, setAddresses] = useState(() =>
    readStorage(STORAGE_KEYS.addresses, INITIAL_ADDRESSES)
  );
  const [user, setUser] = useState(() => {
    const stored = readStorage(STORAGE_KEYS.user, {});
    return {
      name: 'Guest Chocolate Lover',
      username: '@sweetix_guest',
      email: '',
      phone: '',
      phoneVerified: false,
      gender: 'Prefer not to say',
      specialDate: '',
      specialDateLabel: 'Birthday',
      loggedIn: false,
      ...stored,
      notifications: {
        whatsappUpdates: true,
        greetingApprovalAlerts: true,
        festiveSaleAlerts: true,
        ...(stored?.notifications || {}),
      },
      privacy: {
        deleteLettersAfterDelivery: false,
        ...(stored?.privacy || {}),
      },
      savedUpiIds: stored?.savedUpiIds || [],
    };
  });
  const [claimedActions, setClaimedActions] = useState(() =>
    readStorage(STORAGE_KEYS.claimedActions, [])
  );
  const [supportTickets, setSupportTickets] = useState(() =>
    readStorage(STORAGE_KEYS.tickets, INITIAL_SUPPORT_TICKETS)
  );
  const [productReviews, setProductReviews] = useState({});
  const [verifiedShowcaseReviews, setVerifiedShowcaseReviews] = useState([]);
  const [reviewedOrderIds, setReviewedOrderIds] = useState([]);
  const [referredByCode] = useState(() => {
    if (typeof window === 'undefined') return '';
    const fromUrl = new URLSearchParams(window.location.search).get('ref');
    if (fromUrl && /^SW-[A-Z0-9]{4}$/i.test(fromUrl.trim())) {
      const normalized = fromUrl.trim().toUpperCase();
      writeStorage(STORAGE_KEYS.referralCode, normalized);
      return normalized;
    }
    const stored = readStorage(STORAGE_KEYS.referralCode, '');
    return typeof stored === 'string' && /^SW-[A-Z0-9]{4}$/i.test(stored) ? stored : '';
  });

  // Customize Studio draft state
  const [customDraft, setCustomDraft] = useState({
    productId: 'celebration-bar-duo',
    step: 1,
    message: 'Happy Birthday',
    style: 'Classic',
    recipientName: '',
    uploadedFile: null,
    boxCoverEnabled: false,
    boxCoverFile: null,
  });

  // Sync guest/offline state to localStorage
  useEffect(() => writeStorage(STORAGE_KEYS.cart, cart), [cart]);
  useEffect(() => {
    writeStorage(STORAGE_KEYS.wishlist, wishlist);
    writeStorage('sweetix_wishlist', wishlist);
  }, [wishlist]);
  useEffect(() => writeStorage(STORAGE_KEYS.points, points), [points]);
  useEffect(
    () => writeStorage(STORAGE_KEYS.loyaltyDiscount, loyaltyDiscountPercent),
    [loyaltyDiscountPercent]
  );
  useEffect(() => writeStorage(STORAGE_KEYS.orders, orders), [orders]);
  useEffect(() => writeStorage(STORAGE_KEYS.savedDesigns, savedDesigns), [savedDesigns]);
  useEffect(() => writeStorage(STORAGE_KEYS.coupon, appliedCouponCode), [appliedCouponCode]);
  useEffect(() => writeStorage(STORAGE_KEYS.addresses, addresses), [addresses]);
  useEffect(() => writeStorage(STORAGE_KEYS.user, user), [user]);
  useEffect(() => writeStorage(STORAGE_KEYS.claimedActions, claimedActions), [claimedActions]);
  useEffect(() => writeStorage(STORAGE_KEYS.tickets, supportTickets), [supportTickets]);
  useEffect(() => writeStorage(STORAGE_KEYS.reviews, productReviews), [productReviews]);

  const showToast = useCallback((message, tone = 'success') => {
    setToast({ id: Date.now(), message, tone });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3400);
    return () => clearTimeout(timer);
  }, [toast]);

  const openAuthModal = useCallback((reason = '', options = {}) => {
    setAuthModalReason(reason);
    if (options.checkoutAfterAuth) {
      setPendingCheckoutAfterAuth(true);
    }
    if (options.ordersAfterAuth) {
      setPendingOrdersAfterAuth(true);
    }
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
    setAuthModalReason('');
    setPendingCheckoutAfterAuth(false);
    setPendingOrdersAfterAuth(false);
  }, []);

  const openLegalPage = useCallback(
    (section = 'all', { fromAuth = false } = {}) => {
      setLegalSection(section);
      setLegalReturnState({
        tab: activeTab === 'legal' ? legalReturnState?.tab || 'home' : activeTab,
        reopenAuth: fromAuth,
        authReason: fromAuth ? authModalReason : '',
        checkoutAfterAuth: fromAuth ? pendingCheckoutAfterAuth : false,
        ordersAfterAuth: fromAuth ? pendingOrdersAfterAuth : false,
      });
      if (fromAuth) {
        setAuthModalOpen(false);
      }
      setActiveTab('legal');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [
      activeTab,
      authModalReason,
      legalReturnState,
      pendingCheckoutAfterAuth,
      pendingOrdersAfterAuth,
    ]
  );

  const closeLegalPage = useCallback(() => {
    const returnTab = legalReturnState?.tab || 'home';
    const shouldReopenAuth = Boolean(legalReturnState?.reopenAuth);
    const savedReason = legalReturnState?.authReason || '';
    const savedCheckout = Boolean(legalReturnState?.checkoutAfterAuth);
    const savedOrders = Boolean(legalReturnState?.ordersAfterAuth);

    setLegalReturnState(null);
    setActiveTab(returnTab);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (shouldReopenAuth) {
      setAuthModalReason(savedReason);
      setPendingCheckoutAfterAuth(savedCheckout);
      setPendingOrdersAfterAuth(savedOrders);
      setAuthModalOpen(true);
    }
  }, [legalReturnState]);

  // Load public catalog, banners, and reviews from Supabase
  const loadPublicCatalog = useCallback(async () => {
    if (!supabase) return;
    try {
      const [{ data: prods }, { data: banners }, { data: revs }, { data: settingsRows }] =
        await Promise.all([
          supabase.from('products').select('*').order('product_number'),
          supabase.from('hero_banners').select('*').eq('active', true).order('sort_order'),
          supabase.from('product_reviews').select('*').order('created_at', { ascending: false }),
          supabase
            .from('store_settings')
            .select('key, value')
            .in('key', [
              'support_email',
              'support_whatsapp',
              'instagram_handle',
              'instagram_url',
              'box_cover_addon_price',
              'fssai_number',
            ]),
        ]);

      if (Array.isArray(settingsRows) && settingsRows.length > 0) {
        const map = Object.fromEntries(settingsRows.map((r) => [r.key, r.value]));
        setStoreSettings((prev) => ({
          supportEmail: (map.support_email || '').trim() || prev.supportEmail,
          supportWhatsapp: (map.support_whatsapp || '').trim() || prev.supportWhatsapp || '',
          instagramHandle: (map.instagram_handle || '').trim().replace(/^@/, '') || prev.instagramHandle,
          instagramUrl: (map.instagram_url || '').trim() || prev.instagramUrl,
          fssaiNumber: (map.fssai_number || '').trim(),
        }));
        const parsedAddon = Number(map.box_cover_addon_price);
        if (Number.isFinite(parsedAddon) && parsedAddon >= 0) {
          setBoxCoverAddonPrice(parsedAddon);
        }
      }

      if (Array.isArray(prods) && prods.length > 0) {
        setCatalogProducts(prods.map(mapDbProduct));
      }
      if (Array.isArray(banners) && banners.length > 0) {
        setDbHeroSlides(
          banners.map((b) => ({
            id: b.id,
            badge: b.badge,
            headline: b.title,
            subtitle: b.subtitle,
            ctaLabel: b.cta_label,
            ctaAction: b.cta_link,
            secondaryLabel: 'Browse Shop',
            secondaryAction: { tab: 'shop', category: 'All' },
            image: b.image_url,
            imageFit: b.image_fit || 'contain',
          }))
        );
      }
      if (Array.isArray(revs)) {
        const prodList = Array.isArray(prods) && prods.length > 0 ? prods.map(mapDbProduct) : PRODUCTS;
        const prodMap = Object.fromEntries(prodList.map((p) => [p.id, p]));
        const grouped = {};
        const showcase = [];
        revs.forEach((r) => {
          if (r.is_approved === false || !r.order_id) return;
          const displayAuthor = r.customer_name || r.author_name || 'Verified Gifter';
          const displayComment = r.review_text || r.comment || '';
          const isVerified = r.is_verified_delivery !== false && Boolean(r.order_id);
          const formattedDate = new Date(r.created_at).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          });
          const prodKey = r.product_id || 'celebration-bar-duo';
          if (!grouped[prodKey]) grouped[prodKey] = [];
          grouped[prodKey].push({
            id: r.id,
            orderId: r.order_id,
            author: displayAuthor,
            city: r.city || '',
            isVerified,
            rating: Number(r.rating || 5),
            date: formattedDate,
            comment: displayComment,
          });
          const prodInfo = prodMap[prodKey];
          showcase.push({
            id: r.id,
            orderId: r.order_id,
            productId: prodKey,
            productNames: r.product_names || prodInfo?.name || 'SWEETIX Chocolate Gift',
            productName: prodInfo?.name || r.product_names || 'SWEETIX Chocolate Gift',
            productImage: prodInfo?.image || '/images/prod-1-bar.jpg',
            author: displayAuthor,
            city: r.city || '',
            isVerified,
            rating: Number(r.rating || 5),
            date: formattedDate,
            comment: displayComment,
          });
        });
        setProductReviews(grouped);
        setVerifiedShowcaseReviews(showcase);
      }
    } catch {
      // Fall back gracefully to bundled static data
    }
  }, []);

  const syncCustomerProfile = useCallback(async (authUser, overrides = {}) => {
    if (!supabase || !authUser?.id) return null;
    try {
      const candidateEmail = (overrides.email || authUser.email || '').trim().toLowerCase();

      let existing = null;
      const { data: byUid } = await supabase
        .from('customer_profiles')
        .select('*')
        .eq('firebase_uid', authUser.id)
        .maybeSingle();
      existing = byUid;

      if (!existing && candidateEmail) {
        const { data: byEmail } = await supabase
          .from('customer_profiles')
          .select('*')
          .ilike('email', candidateEmail)
          .maybeSingle();
        existing = byEmail;
      }

      const resolvedEmail = (
        overrides.email ||
        authUser.email ||
        existing?.email ||
        ''
      )
        .trim()
        .toLowerCase();
      if (!resolvedEmail) return null;

      const resolvedName = (
        overrides.fullName ||
        existing?.full_name ||
        authUser.displayName ||
        resolvedEmail.split('@')[0] ||
        'Sweetix Lover'
      ).trim();

      const resolvedAvatar =
        overrides.avatarUrl !== undefined
          ? overrides.avatarUrl
          : existing?.avatar_url || authUser.photoURL || null;

      let data = null;
      let error = null;

      if (!existing) {
        // Brand-new user or previously deleted account logging back in: insert fresh profile row
        const insertPayload = {
          firebase_uid: authUser.id,
          user_id: authUser.id,
          google_id:
            overrides.googleId !== undefined
              ? overrides.googleId
              : authUser.googleId || null,
          auth_provider:
            overrides.authProvider ||
            (authUser.authProvider === 'google' ? 'google' : 'email'),
          email: resolvedEmail,
          full_name: resolvedName,
          avatar_url: resolvedAvatar,
          phone_number: overrides.phoneNumber ?? null,
          location_address: overrides.deliveryAddress ?? overrides.locationAddress ?? null,
          delivery_address: overrides.deliveryAddress ?? overrides.locationAddress ?? null,
          city: overrides.city ?? null,
          state: overrides.state ?? null,
          pincode: overrides.pincode ?? null,
          latitude: overrides.latitude ?? null,
          longitude: overrides.longitude ?? null,
          detected_latitude: overrides.detectedLatitude ?? overrides.latitude ?? null,
          detected_longitude: overrides.detectedLongitude ?? overrides.longitude ?? null,
          google_maps_link:
            overrides.googleMapsLink ??
            (typeof overrides.latitude === 'number' && typeof overrides.longitude === 'number'
              ? `https://www.google.com/maps?q=${overrides.latitude},${overrides.longitude}`
              : null),
          reward_points: 0,
          is_admin: false,
          profile_completed: Boolean(overrides.profileCompleted),
          referred_by: referredByCode || null,
          referred_by_code: referredByCode || null,
          terms_accepted_at: new Date().toISOString(),
          last_login_at: new Date().toISOString(),
          created_at: new Date().toISOString(),
        };

        const res = await supabase
          .from('customer_profiles')
          .upsert(insertPayload, { onConflict: 'firebase_uid' })
          .select()
          .maybeSingle();
        data = res.data;
        error = res.error;
      } else {
        // Existing profile: preserve saved phone, delivery_address, reward_points, and is_admin
        // unless explicit overrides were provided (e.g. from Settings/Onboarding).
        const resolvedAddress =
          overrides.deliveryAddress !== undefined
            ? overrides.deliveryAddress
            : overrides.locationAddress !== undefined
              ? overrides.locationAddress
              : existing.delivery_address || existing.location_address || null;
        const resolvedLat =
          overrides.latitude !== undefined ? overrides.latitude : existing.latitude ?? null;
        const resolvedLng =
          overrides.longitude !== undefined ? overrides.longitude : existing.longitude ?? null;

        const updatePayload = {
          firebase_uid: authUser.id,
          user_id: authUser.id,
          email: existing.email || resolvedEmail,
          full_name: existing.full_name?.trim() ? existing.full_name : resolvedName,
          avatar_url: existing.avatar_url || resolvedAvatar,
          last_login_at: new Date().toISOString(),
        };

        if (overrides.fullName) updatePayload.full_name = overrides.fullName.trim();
        if (overrides.phoneNumber !== undefined) updatePayload.phone_number = overrides.phoneNumber;
        if (overrides.deliveryAddress !== undefined || overrides.locationAddress !== undefined) {
          updatePayload.delivery_address = resolvedAddress;
          updatePayload.location_address = resolvedAddress;
        }
        if (overrides.city !== undefined) updatePayload.city = overrides.city;
        if (overrides.state !== undefined) updatePayload.state = overrides.state;
        if (overrides.pincode !== undefined) updatePayload.pincode = overrides.pincode;
        if (overrides.latitude !== undefined) {
          updatePayload.latitude = resolvedLat;
          updatePayload.detected_latitude = overrides.detectedLatitude ?? resolvedLat;
        }
        if (overrides.longitude !== undefined) {
          updatePayload.longitude = resolvedLng;
          updatePayload.detected_longitude = overrides.detectedLongitude ?? resolvedLng;
        }
        if (overrides.googleMapsLink !== undefined) {
          updatePayload.google_maps_link = overrides.googleMapsLink;
        }
        if (overrides.profileCompleted !== undefined) {
          updatePayload.profile_completed = Boolean(overrides.profileCompleted);
        }
        if (overrides.ipAddress) {
          updatePayload.ip_address = overrides.ipAddress;
          updatePayload.last_ip_address = overrides.ipAddress;
        }
        if (overrides.locationUpdatedAt) {
          updatePayload.location_updated_at = overrides.locationUpdatedAt;
        }

        const res = await supabase
          .from('customer_profiles')
          .update(updatePayload)
          .eq('id', existing.id)
          .select()
          .maybeSingle();
        data = res.data;
        error = res.error;
      }

      if (error || !data) {
        if (error) {
          console.error('customer_profiles upsert error, falling back to Edge Function:', error);
        }
        try {
          const idToken = firebaseAuth?.currentUser
            ? await firebaseAuth.currentUser.getIdToken(true)
            : '';
          if (idToken) {
            const { data: fnData, error: fnErr } = await supabase.functions.invoke(
              'save-customer-profile',
              {
                headers: {
                  'x-firebase-token': idToken,
                },
                body: {
                  email: resolvedEmail,
                  full_name: overrides.fullName || resolvedName,
                  avatar_url: resolvedAvatar,
                  google_id:
                    overrides.googleId !== undefined
                      ? overrides.googleId
                      : authUser.googleId || null,
                  auth_provider:
                    overrides.authProvider ||
                    (authUser.authProvider === 'google' ? 'google' : 'email'),
                  phone_number: overrides.phoneNumber ?? existing?.phone_number ?? null,
                  delivery_address:
                    overrides.deliveryAddress ??
                    overrides.locationAddress ??
                    existing?.delivery_address ??
                    existing?.location_address ??
                    null,
                  location_address:
                    overrides.locationAddress ??
                    overrides.deliveryAddress ??
                    existing?.location_address ??
                    existing?.delivery_address ??
                    null,
                  city: overrides.city ?? existing?.city ?? null,
                  state: overrides.state ?? existing?.state ?? null,
                  pincode: overrides.pincode ?? existing?.pincode ?? null,
                  latitude: overrides.latitude ?? existing?.latitude ?? null,
                  longitude: overrides.longitude ?? existing?.longitude ?? null,
                  detected_latitude:
                    overrides.detectedLatitude ?? overrides.latitude ?? existing?.detected_latitude ?? null,
                  detected_longitude:
                    overrides.detectedLongitude ?? overrides.longitude ?? existing?.detected_longitude ?? null,
                  google_maps_link: overrides.googleMapsLink ?? existing?.google_maps_link ?? null,
                  ip_address: overrides.ipAddress || existing?.ip_address || null,
                  location_updated_at: overrides.locationUpdatedAt || new Date().toISOString(),
                  profile_completed:
                    overrides.profileCompleted !== undefined
                      ? Boolean(overrides.profileCompleted)
                      : Boolean(existing?.profile_completed),
                },
              }
            );
            if (!fnErr && fnData?.ok && fnData?.profile) {
              data = fnData.profile;
              error = null;
            } else {
              console.error('save-customer-profile fallback error:', fnErr || fnData);
            }
          }
        } catch (fallbackErr) {
          console.error('save-customer-profile fallback exception:', fallbackErr);
        }
      }

      if (error) {
        console.error('customer_profiles upsert error:', error);
        return null;
      }
      if (data) {
        setCustomerProfile(data);
        if (!data.welcome_email_sent_at && resolvedEmail) {
          const sentStamp = new Date().toISOString();
          supabase
            .from('customer_profiles')
            .update({ welcome_email_sent_at: sentStamp })
            .eq('firebase_uid', authUser.id)
            .is('welcome_email_sent_at', null)
            .then(() => {
              supabase.functions
                .invoke('send-welcome-email', {
                  body: {
                    customer_email: resolvedEmail,
                    customer_name: data.full_name || authUser.displayName || 'Chocolate Lover',
                  },
                })
                .catch(() => {});
            })
            .catch(() => {});
        }
        const cookieShape = {
          user_id: authUser.id,
          email: resolvedEmail,
          full_name: data.full_name,
          phone_number: data.phone_number,
          delivery_address: data.delivery_address || data.location_address || '',
          city: data.city || '',
          state: data.state || '',
          pincode: data.pincode || '',
          google_maps_link: data.google_maps_link || null,
          detected_latitude: data.detected_latitude ?? data.latitude ?? null,
          detected_longitude: data.detected_longitude ?? data.longitude ?? null,
        };
        if (isDeliveryDetailsComplete(cookieShape)) {
          writeDeliveryCookie(resolvedEmail, cookieShape);
        }
        if (
          data.detected_location_label ||
          (typeof data.detected_latitude === 'number' && typeof data.detected_longitude === 'number')
        ) {
          setDetectedLocation({
            latitude: data.detected_latitude ?? null,
            longitude: data.detected_longitude ?? null,
            label: data.detected_location_label || data.city || '',
          });
        }
      }
      return data;
    } catch (syncErr) {
      console.error('customer_profiles sync exception:', syncErr);
      return null;
    }
  }, [referredByCode]);

  // Load authenticated user's profile, addresses, wishlist, designs, orders, tickets
  const loadUserWorkspace = useCallback(
    async (authUser, options = {}) => {
      if (!authUser) return;

      const acceptedTerms = Boolean(options.termsAccepted || pendingTermsAcceptedRef.current);
      const preferredName =
        options.fullName || pendingFullNameRef.current || authUser.displayName || '';
      const preferredPhone = options.phone || pendingPhoneRef.current || '';

      const fallbackHandleBase = (authUser.email?.split('@')[0] || 'sweetix')
        .toLowerCase()
        .replace(/[^a-z0-9_]/g, '_')
        .slice(0, 16);
      const fallbackHandle = `@${fallbackHandleBase || 'sweetix'}_${authUser.id.slice(0, 4).toLowerCase()}`;
      const fallbackName =
        preferredName || authUser.email?.split('@')[0] || 'Sweetix Lover';

      if (!supabase) {
        setUser((prev) => ({
          ...prev,
          name: fallbackName,
          username: prev.username && prev.username !== '@sweetix_guest' ? prev.username : fallbackHandle,
          email: authUser.email || '',
          phone: preferredPhone || prev.phone || '',
          loggedIn: true,
        }));
        return;
      }

      try {
        // Ensure user profile exists in Supabase public.users for Firebase UID (text)
        const { data: upsertedProfile } = await supabase.rpc('upsert_sweetix_profile', {
          p_full_name: preferredName || null,
          p_email: authUser.email || null,
          p_terms_accepted: acceptedTerms,
          p_phone: preferredPhone || null,
        });

        pendingTermsAcceptedRef.current = false;
        pendingFullNameRef.current = '';
        pendingPhoneRef.current = '';

        const [
          { data: profile },
          { data: dbAddresses },
          { data: dbWishlist },
          { data: dbDesigns },
          { data: dbOrders },
          { data: dbTickets },
          { data: dbRewardCoupons },
          { data: dbUserReviews },
        ] = await Promise.all([
          supabase.from('users').select('*').eq('id', authUser.id).maybeSingle(),
          supabase
            .from('addresses')
            .select('*')
            .eq('user_id', authUser.id)
            .order('created_at', { ascending: false }),
          supabase.from('wishlist_items').select('product_id').eq('user_id', authUser.id),
          supabase
            .from('saved_designs')
            .select('*')
            .eq('user_id', authUser.id)
            .order('created_at', { ascending: false }),
          supabase
            .from('customer_orders')
            .select('*')
            .eq('user_id', authUser.id)
            .order('created_at', { ascending: false }),
          supabase
            .from('support_tickets')
            .select('*, support_messages(*)')
            .eq('user_id', authUser.id)
            .order('created_at', { ascending: false }),
          supabase
            .from('reward_coupons')
            .select('*')
            .eq('user_id', authUser.id)
            .order('created_at', { ascending: false }),
          supabase
            .from('product_reviews')
            .select('order_id')
            .eq('user_id', authUser.id)
            .not('order_id', 'is', null),
        ]);

        if (Array.isArray(dbUserReviews)) {
          setReviewedOrderIds(dbUserReviews.map((r) => r.order_id).filter(Boolean));
        }

        const resolvedProfile = profile || upsertedProfile;
        if (resolvedProfile) {
          setUser({
            name: resolvedProfile.full_name || fallbackName,
            username: resolvedProfile.username || fallbackHandle,
            email: resolvedProfile.email || authUser.email || '',
            phone: resolvedProfile.phone || '',
            phoneVerified: Boolean(resolvedProfile.phone_verified),
            gender: resolvedProfile.gender || 'Prefer not to say',
            specialDate: resolvedProfile.special_date || '',
            specialDateLabel: resolvedProfile.special_date_label || 'Birthday',
            notifications: resolvedProfile.notification_prefs || {
              whatsappUpdates: true,
              greetingApprovalAlerts: true,
              festiveSaleAlerts: true,
            },
            privacy: resolvedProfile.privacy_prefs || { deleteLettersAfterDelivery: false },
            savedUpiIds: Array.isArray(resolvedProfile.saved_upi_ids)
              ? resolvedProfile.saved_upi_ids
              : [],
            loggedIn: true,
          });
          setPoints(resolvedProfile.reward_points ?? 0);
          setLoyaltyDiscountPercent(resolvedProfile.loyalty_discount_percent ?? 0);
        } else {
          setUser((prev) => ({
            ...prev,
            name: fallbackName,
            username: fallbackHandle,
            email: authUser.email || '',
            loggedIn: true,
          }));
        }

        let mappedAddrs = [];
        if (Array.isArray(dbAddresses)) {
          mappedAddrs = dbAddresses.map((a) => ({
            id: a.id,
            label: a.label,
            name: a.full_name,
            phone: a.phone,
            pincode: a.pincode,
            houseNo: a.house_no || a.address_line2 || '',
            street: a.street || a.address_line1 || '',
            addressLine1: a.address_line1 || a.street || '',
            addressLine2: a.address_line2 || a.house_no || '',
            city: a.city,
            state: a.state,
            latitude: typeof a.latitude === 'number' ? a.latitude : null,
            longitude: typeof a.longitude === 'number' ? a.longitude : null,
            formattedMapAddress: a.formatted_map_address || '',
            googleMapsUrl:
              a.google_maps_url ||
              (typeof a.latitude === 'number' && typeof a.longitude === 'number'
                ? `https://maps.google.com/?q=${a.latitude},${a.longitude}`
                : null),
            line1: `${a.house_no || a.address_line2 || ''}${
              a.street || a.address_line1 ? `, ${a.street || a.address_line1}` : ''
            }`.replace(/^,\s*/, ''),
            isDefault: a.is_default,
          }));
          setAddresses(mappedAddrs);
        }

        const primaryAddr = mappedAddrs.find((a) => a.isDefault) || mappedAddrs[0] || null;
        const resolvedPhone = resolvedProfile?.phone?.trim() || preferredPhone || '';

        if (Array.isArray(dbRewardCoupons)) {
          setRewardCoupons(dbRewardCoupons);
        }

        const emailCookie = readDeliveryCookie(authUser.email);

        // Keep public.customer_profiles synced by firebase_uid & email
        const syncedCp = await syncCustomerProfile(authUser, {
          fullName:
            resolvedProfile?.full_name || emailCookie?.full_name || fallbackName,
          email: resolvedProfile?.email || authUser.email || '',
          phoneNumber: resolvedPhone || emailCookie?.phone_number || undefined,
          locationAddress: primaryAddr
            ? primaryAddr.formattedMapAddress ||
              `${primaryAddr.houseNo || ''}${
                primaryAddr.street ? `, ${primaryAddr.street}` : ''
              }`.replace(/^,\s*/, '') ||
              undefined
            : emailCookie?.delivery_address || undefined,
          city: primaryAddr?.city || resolvedProfile?.city || emailCookie?.city || undefined,
          state: primaryAddr?.state || resolvedProfile?.state || emailCookie?.state || undefined,
          pincode:
            primaryAddr?.pincode || resolvedProfile?.pincode || emailCookie?.pincode || undefined,
          latitude:
            typeof primaryAddr?.latitude === 'number'
              ? primaryAddr.latitude
              : resolvedProfile?.latitude ?? emailCookie?.detected_latitude ?? undefined,
          longitude:
            typeof primaryAddr?.longitude === 'number'
              ? primaryAddr.longitude
              : resolvedProfile?.longitude ?? emailCookie?.detected_longitude ?? undefined,
          googleMapsLink:
            primaryAddr?.googleMapsUrl || emailCookie?.google_maps_link || undefined,
        });

        const cpPts =
          typeof syncedCp?.reward_points === 'number'
            ? syncedCp.reward_points
            : resolvedProfile?.reward_points ?? 0;
        setPoints(cpPts);

        const cpComplete =
          Boolean(syncedCp?.profile_completed === true) &&
          isDeliveryDetailsComplete({
            full_name: syncedCp?.full_name || emailCookie?.full_name || '',
            phone_number: syncedCp?.phone_number || emailCookie?.phone_number,
            delivery_address:
              syncedCp?.delivery_address ||
              syncedCp?.location_address ||
              emailCookie?.delivery_address ||
              '',
            city: syncedCp?.city || emailCookie?.city,
            state: syncedCp?.state || emailCookie?.state,
            pincode: syncedCp?.pincode || emailCookie?.pincode,
          });
        if (!cpComplete && !options.skipOnboarding) {
          setContactModalOpen(true);
        } else {
          setContactModalOpen(false);
        }

        // Merge any guest wishlist items into Supabase wishlist
        const dbWishIds = (dbWishlist || []).map((w) => w.product_id);
        const guestWishIds = readStorage(STORAGE_KEYS.wishlist, []);
        const toMerge = guestWishIds.filter((id) => !dbWishIds.includes(id));
        if (toMerge.length > 0) {
          await supabase
            .from('wishlist_items')
            .insert(toMerge.map((pid) => ({ user_id: authUser.id, product_id: pid })));
        }
        setWishlist(Array.from(new Set([...dbWishIds, ...toMerge])));

        if (Array.isArray(dbDesigns)) {
          setSavedDesigns(
            dbDesigns.map((d) => ({
              id: d.id,
              productId: d.product_id,
              productName: d.product_name,
              price: d.price,
              message: d.message,
              style: d.style,
              finish: d.finish,
              includeHearts: d.include_hearts,
              uploadedFileName: d.uploaded_file_name,
              boxCoverEnabled: d.box_cover_enabled,
              createdAt: new Date(d.created_at).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              }),
            }))
          );
        }

        if (Array.isArray(dbOrders)) {
          const mappedOrders = dbOrders.map(mapDbOrder);
          setOrders(mappedOrders);
        }

        if (Array.isArray(dbTickets)) {
          setSupportTickets(
            dbTickets.map((t) => ({
              id: t.ticket_number,
              dbId: t.id,
              orderId: t.order_number || 'General',
              issueType: t.issue_type,
              status: t.status,
              createdAt: new Date(t.created_at).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              }),
              messages: (t.support_messages || []).map((m) => ({
                sender: m.sender_role,
                text: m.message,
                time: new Date(m.created_at).toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
                }),
              })),
            }))
          );
        }
      } catch {
        // Non-blocking fallback
      }
    },
    [syncCustomerProfile]
  );

  // Subscribe to Firebase Auth state + initial catalog fetch
  useEffect(() => {
    loadPublicCatalog();
    if (!firebaseAuth) {
      setAuthReady(true);
      return undefined;
    }

    let mounted = true;
    try {
      if (sessionStorage.getItem('sweetix_google_redirect_terms') === '1') {
        pendingTermsAcceptedRef.current = true;
      }
    } catch {
      // ignore storage errors
    }
    getRedirectResult(firebaseAuth)
      .then((cred) => {
        try {
          sessionStorage.removeItem('sweetix_google_redirect_terms');
        } catch {
          // ignore
        }
        if (cred?.user && mounted) {
          showToast('Signed in with Google! Your guest cart has been merged.');
        }
      })
      .catch((err) => {
        try {
          sessionStorage.removeItem('sweetix_google_redirect_terms');
        } catch {
          // ignore
        }
        if (mounted && err?.code) {
          showToast(formatFirebaseError(err));
        }
      });

    const unsubscribe = onAuthStateChanged(firebaseAuth, async (fbUser) => {
      if (!mounted) return;
      const isVerified = Boolean(
        fbUser &&
          (fbUser.emailVerified ||
            fbUser.providerData?.some((p) => p.providerId && p.providerId !== 'password'))
      );

      if (fbUser && isVerified) {
        const normalized = toSessionUser(fbUser);
        try {
          localStorage.setItem(
            'sweetix_verified_session',
            JSON.stringify({
              id: normalized.id,
              email: normalized.email,
              displayName: normalized.displayName,
              photoURL: normalized.photoURL,
            })
          );
        } catch {
          // ignore storage errors
        }
        // Instant 0ms restoration from email-bound cookie if present
        const instantCookie = readDeliveryCookie(normalized.email);
        if (instantCookie && isDeliveryDetailsComplete(instantCookie)) {
          setCustomerProfile((prev) => prev || instantCookie);
          setUser((prev) => ({
            ...prev,
            name: instantCookie.full_name || prev.name,
            phone: instantCookie.phone_number || prev.phone,
            email: normalized.email || prev.email,
            loggedIn: true,
          }));
        }
        setSessionUser((prev) => {
          const isNewSignIn = !prev || prev.id !== normalized.id;
          if (isNewSignIn) {
            setAuthModalOpen(false);
            if (pendingCheckoutAfterAuthRef.current) {
              pendingCheckoutAfterAuthRef.current = false;
              setPendingCheckoutAfterAuth(false);
              resumeCheckoutAfterOnboardingRef.current = true;
              setCartOpen(true);
            } else if (pendingOrdersAfterAuthRef.current) {
              pendingOrdersAfterAuthRef.current = false;
              setPendingOrdersAfterAuth(false);
              setActiveOrderId((curr) => curr || null);
              setActiveTab('orders');
            }
          }
          return normalized;
        });
        await loadUserWorkspace(normalized);
      } else if (!fbUser && !firebaseAuth?.currentUser) {
        try {
          localStorage.removeItem('sweetix_verified_session');
        } catch {
          // ignore storage errors
        }
        setSessionUser(null);
        setCustomerProfile(null);
        setUser((prev) => ({
          ...prev,
          name: 'Guest Chocolate Lover',
          username: '@sweetix_guest',
          email: '',
          loggedIn: false,
        }));
        setPoints(0);
        setRewardCoupons([]);
        setLoyaltyDiscountPercent(0);
        setOrders([]);
        setAddresses([]);
        setSavedDesigns([]);
        setSupportTickets([]);
      }
      setAuthReady(true);
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [loadPublicCatalog, loadUserWorkspace]);

  // Live Supabase Realtime subscription for catalog, banners, reviews, and store_settings
  useEffect(() => {
    if (!supabase) return undefined;
    const channel = supabase
      .channel('sweetix-live-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, () => {
        loadPublicCatalog();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'hero_banners' }, () => {
        loadPublicCatalog();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'product_reviews' }, () => {
        loadPublicCatalog();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'store_settings' }, () => {
        loadPublicCatalog();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'promo_codes' }, (payload) => {
        if (payload.eventType === 'DELETE' && payload.old?.code) {
          setAppliedCouponCode((curr) => {
            if (curr && curr.toUpperCase() === String(payload.old.code).toUpperCase()) {
              setValidatedCoupon(null);
              return '';
            }
            return curr;
          });
        } else if (payload.eventType === 'UPDATE' && payload.new && !payload.new.is_active) {
          setAppliedCouponCode((curr) => {
            if (curr && curr.toUpperCase() === String(payload.new.code).toUpperCase()) {
              setValidatedCoupon(null);
              return '';
            }
            return curr;
          });
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadPublicCatalog]);

  // Live Supabase Realtime subscription + 5s polling fallback for customer_orders status & AWB tracking updates
  useEffect(() => {
    if (!supabase || !sessionUser?.id) return undefined;

    const refreshUserOrders = async () => {
      try {
        const { data } = await supabase
          .from('customer_orders')
          .select('*')
          .eq('user_id', sessionUser.id)
          .order('created_at', { ascending: false });
        if (Array.isArray(data)) {
          setOrders(data.map(mapDbOrder));
        }
      } catch {
        // ignore transient network errors
      }
    };

    const channel = supabase
      .channel(`customer-orders-live-${sessionUser.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'customer_orders',
          filter: `user_id=eq.${sessionUser.id}`,
        },
        (payload) => {
          if (payload.eventType === 'INSERT' && payload.new) {
            const mapped = mapDbOrder(payload.new);
            setOrders((prev) => {
              const filtered = prev.filter((o) => o.dbId !== mapped.dbId);
              return [mapped, ...filtered];
            });
          } else if (payload.eventType === 'UPDATE' && payload.new) {
            const mapped = mapDbOrder(payload.new);
            setOrders((prev) =>
              prev.map((o) => (o.dbId === mapped.dbId ? mapped : o))
            );
          } else if (payload.eventType === 'DELETE' && payload.old?.id) {
            setOrders((prev) => prev.filter((o) => o.dbId !== payload.old.id));
          }
        }
      )
      .subscribe();

    const isOrdersView =
      activeTab === 'orders' || activeTab === 'track' || activeTab === 'account';
    const pollId = isOrdersView ? window.setInterval(refreshUserOrders, 5000) : null;

    return () => {
      if (pollId) window.clearInterval(pollId);
      supabase.removeChannel(channel);
    };
  }, [sessionUser?.id, activeTab]);

  // Firebase Auth Actions (with Supabase Third-Party JWT sync)
  const signInWithGoogle = async ({ termsAccepted = false } = {}) => {
    if (!firebaseAuth) {
      return {
        ok: false,
        message: 'Unable to sign in right now. Please try again in a moment.',
      };
    }
    if (!termsAccepted) {
      return {
        ok: false,
        message: 'Please accept the Terms & Conditions and Privacy Policy before continuing.',
      };
    }

    try {
      pendingTermsAcceptedRef.current = true;
      const cred = await signInWithPopup(firebaseAuth, googleAuthProvider);
      await cred.user.getIdToken(true);
      const normalized = toSessionUser(cred.user);
      setSessionUser(normalized);
      await loadUserWorkspace(normalized, { termsAccepted: true });
      showToast('Signed in with Google! Your guest cart has been merged.');
      setAuthModalOpen(false);
      if (pendingCheckoutAfterAuth) {
        setPendingCheckoutAfterAuth(false);
        setCartOpen(true);
      } else if (pendingOrdersAfterAuth) {
        setPendingOrdersAfterAuth(false);
        setActiveOrderId((curr) => curr || null);
        setActiveTab('orders');
      }
      return { ok: true };
    } catch (err) {
      if (
        err?.code === 'auth/popup-blocked' ||
        err?.code === 'auth/operation-not-supported-in-this-environment'
      ) {
        try {
          sessionStorage.setItem('sweetix_google_redirect_terms', '1');
          await signInWithRedirect(firebaseAuth, googleAuthProvider);
          return { ok: true };
        } catch (redirectErr) {
          pendingTermsAcceptedRef.current = false;
          return { ok: false, message: formatFirebaseError(redirectErr) };
        }
      }
      pendingTermsAcceptedRef.current = false;
      return { ok: false, message: formatFirebaseError(err) };
    }
  };

  const signInWithEmail = async ({ email, password }) => {
    if (!firebaseAuth) {
      return {
        ok: false,
        message: 'Unable to sign in right now. Please try again in a moment.',
      };
    }
    try {
      const cred = await signInWithEmailAndPassword(firebaseAuth, email, password);
      await cred.user.reload();
      if (!cred.user.emailVerified) {
        return {
          ok: false,
          needsEmailVerification: true,
          message:
            'Your email address is not verified yet. Please click the verification link in your inbox or resend below.',
        };
      }
      await cred.user.getIdToken(true);
      const normalized = toSessionUser(cred.user);
      setSessionUser(normalized);
      await loadUserWorkspace(normalized);
      showToast('Welcome back! Your guest cart has been merged.');
      setAuthModalOpen(false);
      if (pendingCheckoutAfterAuth) {
        setPendingCheckoutAfterAuth(false);
        setCartOpen(true);
      } else if (pendingOrdersAfterAuth) {
        setPendingOrdersAfterAuth(false);
        setActiveOrderId((curr) => curr || null);
        setActiveTab('orders');
      }
      return { ok: true };
    } catch (err) {
      return { ok: false, message: formatFirebaseError(err) };
    }
  };

  const signUpWithEmail = async ({
    fullName,
    phone = '',
    email,
    password,
    termsAccepted = false,
  }) => {
    if (!firebaseAuth) {
      return {
        ok: false,
        message: 'Unable to create your account right now. Please try again in a moment.',
      };
    }
    const normalizedPhone = normalizeIndianPhone(phone);
    if (!normalizedPhone) {
      return {
        ok: false,
        message: 'Please enter a valid 10-digit mobile number (+91).',
      };
    }
    if (!termsAccepted) {
      return {
        ok: false,
        message: 'Please accept the Terms & Conditions and Privacy Policy to create your account.',
      };
    }
    try {
      pendingTermsAcceptedRef.current = true;
      pendingFullNameRef.current = fullName;
      pendingPhoneRef.current = normalizedPhone;
      const cred = await createUserWithEmailAndPassword(firebaseAuth, email, password);
      await updateProfile(cred.user, { displayName: fullName });
      await sendEmailVerification(cred.user, {
        url: window.location.origin,
      });

      // Best-effort profile pre-creation in Supabase users + customer_profiles
      if (supabase) {
        try {
          await cred.user.getIdToken(true);
          const normalizedNewUser = toSessionUser(cred.user);
          await supabase.rpc('upsert_sweetix_profile', {
            p_full_name: fullName,
            p_email: email,
            p_terms_accepted: true,
            p_phone: normalizedPhone,
          });
          await syncCustomerProfile(normalizedNewUser, {
            fullName,
            email,
            phoneNumber: normalizedPhone,
            authProvider: 'email',
          });
        } catch (syncErr) {
          console.error('Supabase profile pre-sync notice:', syncErr);
        }
      }

      return { ok: true, needsEmailVerification: !cred.user.emailVerified };
    } catch (err) {
      pendingTermsAcceptedRef.current = false;
      pendingFullNameRef.current = '';
      pendingPhoneRef.current = '';
      return { ok: false, message: formatFirebaseError(err) };
    }
  };

  const checkEmailVerification = async () => {
    if (!firebaseAuth?.currentUser) {
      return { ok: false, message: 'No pending verification session found. Please sign in.' };
    }
    try {
      await firebaseAuth.currentUser.reload();
      if (!firebaseAuth.currentUser.emailVerified) {
        return {
          ok: false,
          message: 'Email is still not verified. Please click the link we sent to your inbox.',
        };
      }
      await firebaseAuth.currentUser.getIdToken(true);
      const normalized = toSessionUser(firebaseAuth.currentUser);
      setSessionUser(normalized);
      await loadUserWorkspace(normalized, { termsAccepted: true });
      showToast('Email verified! Welcome to SWEETIX.');
      setAuthModalOpen(false);
      if (pendingCheckoutAfterAuth) {
        setPendingCheckoutAfterAuth(false);
        setCartOpen(true);
      } else if (pendingOrdersAfterAuth) {
        setPendingOrdersAfterAuth(false);
        setActiveOrderId((curr) => curr || null);
        setActiveTab('orders');
      }
      return { ok: true };
    } catch (err) {
      return { ok: false, message: formatFirebaseError(err) };
    }
  };

  const resendVerificationEmail = async () => {
    if (!firebaseAuth?.currentUser) {
      return {
        ok: false,
        message: 'Please sign in with your email and password first to resend the verification email.',
      };
    }
    try {
      await sendEmailVerification(firebaseAuth.currentUser, {
        url: window.location.origin,
      });
      showToast('Verification email resent! Check your inbox.');
      return { ok: true };
    } catch (err) {
      return { ok: false, message: formatFirebaseError(err) };
    }
  };

  const sendPasswordResetEmail = async (email) => {
    if (!firebaseAuth) {
      return {
        ok: false,
        message: 'Unable to send reset link right now. Please try again in a moment.',
      };
    }
    if (!email?.trim()) {
      return { ok: false, message: 'Enter your email address first.' };
    }
    try {
      await firebaseSendPasswordReset(firebaseAuth, email.trim(), {
        url: window.location.origin,
      });
      showToast('Password reset link sent to your email.');
      return { ok: true };
    } catch (err) {
      return { ok: false, message: formatFirebaseError(err) };
    }
  };

  const signOutUser = async () => {
    if (firebaseAuth) {
      await firebaseSignOut(firebaseAuth);
    }
    setContactModalOpen(false);
    setUser((prev) => ({ ...prev, loggedIn: false }));
    showToast('Signed out of SWEETIX', 'info');
  };

  const deleteUserAccount = async () => {
    if (!sessionUser || !supabase) {
      showToast('Sign in required to delete your account.', 'info');
      return { ok: false };
    }
    try {
      const { data: fnData, error: fnErr } = await supabase.functions.invoke(
        'delete-customer-account',
        {
          body: {
            user_id: sessionUser.id,
            email: sessionUser.email || user?.email || '',
          },
        }
      );
      if (fnErr || fnData?.ok === false) {
        const msg = fnData?.error || fnErr?.message || 'Could not delete account data.';
        showToast(msg, 'info');
        return { ok: false, message: msg };
      }

      if (firebaseAuth?.currentUser) {
        try {
          await deleteUser(firebaseAuth.currentUser);
        } catch (fbErr) {
          console.error('Firebase deleteUser fallback signout:', fbErr?.code || fbErr);
          await firebaseSignOut(firebaseAuth).catch(() => {});
        }
      }

      clearDeliveryCookie(sessionUser?.email || user?.email);
      deliverySetupCompletedRef.current = false;
      if (typeof window !== 'undefined') {
        Object.values(STORAGE_KEYS).forEach((k) => window.localStorage.removeItem(k));
        try {
          Object.keys(window.localStorage).forEach((k) => {
            if (k.startsWith('sweetix_')) window.localStorage.removeItem(k);
          });
        } catch {
          // ignore storage errors
        }
        try {
          window.sessionStorage.clear();
        } catch {
          // ignore session storage errors
        }
        try {
          document.cookie.split('; ').forEach((c) => {
            const name = c.split('=')[0]?.trim();
            if (name && name.startsWith('sweetix_')) {
              document.cookie = `${name}=; Max-Age=0; Path=/; SameSite=Lax`;
            }
          });
        } catch {
          // ignore cookie errors
        }
        if (window.location.pathname !== '/') {
          window.history.replaceState(null, '', '/');
        }
      }

      setSessionUser(null);
      setCustomerProfile(null);
      setDetectedLocation(null);
      setCart([]);
      setWishlist([]);
      setOrders([]);
      setSavedDesigns([]);
      setRewardCoupons([]);
      setReviewedOrderIds([]);
      setAddresses([]);
      setPoints(0);
      setAppliedCouponCode('');
      setValidatedCoupon(null);
      setUser({
        name: 'Guest Chocolate Lover',
        username: '@sweetix_guest',
        email: '',
        phone: '',
        phoneVerified: false,
        gender: 'Prefer not to say',
        specialDate: '',
        specialDateLabel: 'Birthday',
        loggedIn: false,
        notifications: {
          whatsappUpdates: true,
          greetingApprovalAlerts: true,
          festiveSaleAlerts: true,
        },
        privacy: { deleteLettersAfterDelivery: false },
        savedUpiIds: [],
      });
      setAccountSection(null);
      setActiveOrderId(null);
      setActiveTab('home');
      showToast('Your SWEETIX account has been permanently deleted.');
      return { ok: true };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to delete account right now.';
      showToast(msg, 'info');
      return { ok: false, message: msg };
    }
  };

  const updatePassword = async (newPassword) => {
    if (!firebaseAuth?.currentUser || !sessionUser) {
      showToast('Please sign in first to update password', 'info');
      return false;
    }
    try {
      await firebaseUpdatePassword(firebaseAuth.currentUser, newPassword);
      setUser((prev) => ({
        ...prev,
        passwordLastChanged: new Date().toLocaleDateString('en-IN'),
      }));
      showToast('Password updated securely');
      return true;
    } catch (err) {
      showToast(formatFirebaseError(err), 'info');
      return false;
    }
  };

  const saveProfileToDb = async (updatedUser) => {
    setUser(updatedUser);
    if (supabase && sessionUser) {
      const { error } = await supabase
        .from('users')
        .update({
          full_name: updatedUser.name,
          username: updatedUser.username,
          phone: updatedUser.phone,
          gender: updatedUser.gender,
          special_date: updatedUser.specialDate || null,
          special_date_label: updatedUser.specialDateLabel,
          notification_prefs: updatedUser.notifications,
          privacy_prefs: updatedUser.privacy,
          saved_upi_ids: updatedUser.savedUpiIds,
        })
        .eq('id', sessionUser.id);
      if (error) {
        showToast(error.message, 'info');
        return false;
      }
      if (sessionUser) {
        await syncCustomerProfile(sessionUser, {
          fullName: updatedUser.name,
          phoneNumber: updatedUser.phone || null,
        });
      }
    }
    showToast('Profile details saved & synced with Leaderboard!');
    return true;
  };

  const fetchLeaderboard = useCallback(async () => {
    if (!supabase) return [];
    const { data, error } = await supabase
      .from('leaderboard')
      .select('user_id, rank, username, items, order_value, updated_at')
      .order('rank', { ascending: true });
    if (error || !Array.isArray(data)) {
      return [];
    }
    return data.map((row) => ({
      id: row.user_id,
      userId: row.user_id,
      rank: Number(row.rank),
      username: row.username,
      displayName: row.username,
      itemsPurchased: Number(row.items || 0),
      totalSpend: Number(row.order_value || 0),
      isYou: Boolean(sessionUser && row.user_id === sessionUser.id),
    }));
  }, [sessionUser]);

  const heroSlides = dbHeroSlides;

  const requestConfirm = (options) => setConfirmDialog(options);
  const closeConfirm = () => setConfirmDialog(null);

  const goBack = useCallback((fallbackTab = 'home') => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      window.history.back();
      return;
    }
    setActiveTab(fallbackTab);
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', buildUrlForView(fallbackTab));
    }
    scrollToTopInstant();
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const syncFromUrl = () => {
      const parsed = parseUrlViewState();
      setActiveTab(parsed.tab);
      if (parsed.tab === 'product') {
        setPendingProductId(parsed.productId);
      } else {
        setSelectedProductState(null);
      }
      if (parsed.tab === 'orders' && parsed.orderId) {
        setActiveOrderId(parsed.orderId);
      }
      if (parsed.tab === 'invoice') {
        setInvoiceOrderIdState(parsed.orderId);
      } else {
        setInvoiceOrderIdState(null);
      }
      scrollToTopInstant();
    };
    window.addEventListener('popstate', syncFromUrl);
    window.addEventListener('hashchange', syncFromUrl);
    return () => {
      window.removeEventListener('popstate', syncFromUrl);
      window.removeEventListener('hashchange', syncFromUrl);
    };
  }, []);

  const navigateTo = useCallback((tab, options = {}) => {
    const resolvedTab = tab === 'track' ? 'orders' : tab;
    const hasActiveUser = Boolean(
      user.loggedIn || sessionUser || firebaseAuth?.currentUser || lastPlacedOrder
    );
    if (resolvedTab === 'orders' && authReady && !hasActiveUser) {
      openAuthModal('Sign in to view and track your SWEETIX orders', { ordersAfterAuth: true });
      return;
    }
    if (resolvedTab !== 'product') {
      setSelectedProductState(null);
      setPendingProductId(null);
    }
    if (resolvedTab !== 'invoice') {
      setInvoiceOrderIdState(null);
    }
    if (typeof window !== 'undefined') {
      const targetUrl = buildUrlForView(resolvedTab, options);
      const currentUrl = `${window.location.pathname}${window.location.search}`;
      if (currentUrl !== targetUrl) {
        window.history.pushState(null, '', targetUrl);
      }
    }
    setActiveTab(resolvedTab);
    if (options.category) setShopCategory(options.category);
    if (options.occasion !== undefined) setShopOccasion(options.occasion);
    if (options.accountSection !== undefined) setAccountSection(options.accountSection);
    if (options.orderId !== undefined) setActiveOrderId(options.orderId);
    else if (resolvedTab === 'orders') setActiveOrderId(null);
    scrollToTopInstant();
  }, [authReady, lastPlacedOrder, openAuthModal, sessionUser, user.loggedIn]);

  const setSelectedProduct = useCallback(
    (prod) => {
      if (prod) {
        setSelectedProductState(prod);
        setPendingProductId(prod.id || null);
        navigateTo('product', { productId: prod.id });
      } else {
        setSelectedProductState(null);
        setPendingProductId(null);
        if (activeTabRef.current === 'product') {
          goBack('shop');
        }
      }
    },
    [goBack, navigateTo]
  );

  const setCartOpen = useCallback(
    (nextOpen) => {
      if (nextOpen) {
        navigateTo('cart');
      } else if (activeTabRef.current === 'cart' || activeTabRef.current === 'checkout') {
        goBack('shop');
      }
    },
    [goBack, navigateTo]
  );

  const setInvoiceOrderId = useCallback(
    (nextOrderId) => {
      if (nextOrderId) {
        setInvoiceOrderIdState(nextOrderId);
        navigateTo('invoice', { orderId: nextOrderId });
      } else {
        setInvoiceOrderIdState(null);
        if (activeTabRef.current === 'invoice') {
          goBack('orders');
        }
      }
    },
    [goBack, navigateTo]
  );

  const selectedProduct = useMemo(() => {
    if (selectedProductState) return selectedProductState;
    if (activeTab === 'product' && pendingProductId) {
      return catalogProducts.find((p) => p.id === pendingProductId) || null;
    }
    return null;
  }, [selectedProductState, activeTab, pendingProductId, catalogProducts]);

  const invoiceOrderId = invoiceOrderIdState;

  const openSupportForOrder = (orderId) => {
    setPreselectedSupportOrderId(orderId || null);
    setActiveTab('account');
    setAccountSection('support');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getPrivateFileSignedUrl = useCallback(async (bucket, path) => {
    if (!supabase || !path) return null;
    const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, 3600);
    if (error || !data?.signedUrl) return null;
    return data.signedUrl;
  }, []);

  const startCustomization = ({ productId = 'celebration-bar-duo', message, step = 1 } = {}) => {
    setCustomDraft((prev) => ({
      ...prev,
      productId,
      step,
      message: message !== undefined ? message : prev.message,
    }));
    navigateTo('customize');
  };

  const addToCart = (item) => {
    const cleanItem = {
      ...item,
      customMessage: sanitizeText(item.customMessage, 80),
      printedLetterName: sanitizeText(item.printedLetterName, 140),
      boxCoverImageName: sanitizeText(item.boxCoverImageName, 140),
    };
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (c) =>
          c.productId === cleanItem.productId &&
          (c.customMessage || '') === (cleanItem.customMessage || '') &&
          (c.style || 'Classic') === (cleanItem.style || 'Classic') &&
          (c.printedLetterName || '') === (cleanItem.printedLetterName || '') &&
          Boolean(c.boxCoverEnabled) === Boolean(cleanItem.boxCoverEnabled) &&
          (c.boxCoverImageName || '') === (cleanItem.boxCoverImageName || '') &&
          (c.customBoxKeepsake || '') === (cleanItem.customBoxKeepsake || '') &&
          (c.selectedTemplate || '') === (cleanItem.selectedTemplate || '') &&
          JSON.stringify(c.customBoxSlots || []) === JSON.stringify(cleanItem.customBoxSlots || [])
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + (cleanItem.quantity || 1),
        };
        return updated;
      }
      return [
        ...prev,
        {
          cartItemId: `${cleanItem.productId}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          quantity: 1,
          ...cleanItem,
        },
      ];
    });
    showToast(`${cleanItem.name} added to your cart`);
  };

  const updateCartQty = (cartItemId, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (cartItemId) => {
    setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
    showToast('Item removed from cart', 'info');
  };

  const clearCart = () => {
    setCart([]);
    setAppliedCouponCode('');
    setValidatedCoupon(null);
    showToast('Cart cleared', 'info');
  };

  const toggleWishlist = async (productId, productName) => {
    if (!VALID_PRODUCT_IDS.has(productId)) return;
    const exists = wishlist.includes(productId);
    if (exists) {
      setWishlist((prev) => prev.filter((id) => id !== productId));
      if (supabase && sessionUser) {
        await supabase
          .from('wishlist_items')
          .delete()
          .eq('user_id', sessionUser.id)
          .eq('product_id', productId);
      }
      showToast(`${productName || 'Item'} removed from wishlist`, 'info');
      return;
    }
    setWishlist((prev) => [...prev, productId]);
    if (supabase && sessionUser) {
      await supabase
        .from('wishlist_items')
        .insert({ user_id: sessionUser.id, product_id: productId });
    }
    showToast(`${productName || 'Item'} saved to wishlist`, 'success');
  };

  const saveCustomDesign = async (design) => {
    if (supabase && !sessionUser) {
      openAuthModal('Sign in to save your custom chocolate design to your account.');
      return;
    }

    const entry = {
      id: `design-${Date.now()}`,
      createdAt: new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      ...design,
    };

    if (supabase && sessionUser) {
      const { data, error } = await supabase
        .from('saved_designs')
        .insert({
          user_id: sessionUser.id,
          product_id: design.productId,
          product_name: design.productName,
          price: design.price,
          message: design.message,
          style: design.style,
          finish: design.finish,
          include_hearts: Boolean(design.includeHearts),
          uploaded_file_name: design.uploadedFileName || null,
          box_cover_enabled: Boolean(design.boxCoverEnabled),
        })
        .select()
        .single();
      if (!error && data) {
        entry.id = data.id;
      }
    }

    setSavedDesigns((prev) => [entry, ...prev]);
    showToast('Design saved to your account!');
  };

  const deleteSavedDesign = async (id) => {
    setSavedDesigns((prev) => prev.filter((d) => d.id !== id));
    if (supabase && sessionUser) {
      await supabase.from('saved_designs').delete().eq('id', id).eq('user_id', sessionUser.id);
    }
    showToast('Saved design removed', 'info');
  };

  const userOrderStats = useMemo(() => {
    const itemsPurchased = orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce(
        (sum, o) => sum + (o.items?.reduce((s, i) => s + (i.quantity || 1), 0) || 0),
        0
      );
    const totalSpend = orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + (o.total || 0), 0);
    return { itemsPurchased, totalSpend };
  }, [orders]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const deliveryFee = subtotal > 0 ? 49 : 0;

  const activeCoupon =
    validatedCoupon ||
    (appliedCouponCode ? ACTIVE_COUPONS.find((c) => c.code === appliedCouponCode) || null : null);

  const selectedRewardCoupons = useMemo(() => {
    const now = Date.now();
    return (rewardCoupons || []).filter((c) => {
      const code = String(c.coupon_code || c.code || '').toUpperCase();
      if (!selectedRewardCouponCodes.includes(code)) return false;
      if (c.is_used || c.status === 'used' || c.status === 'expired') return false;
      if (c.expires_at && new Date(c.expires_at).getTime() <= now) return false;
      return true;
    });
  }, [rewardCoupons, selectedRewardCouponCodes]);

  const toggleRewardCoupon = (rawCode) => {
    const code = String(rawCode || '').trim().toUpperCase();
    if (!code) return;
    setSelectedRewardCouponCodes((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const selectAllRewardCoupons = (codes = []) => {
    const normalized = Array.from(
      new Set((codes || []).map((c) => String(c || '').trim().toUpperCase()).filter(Boolean))
    );
    setSelectedRewardCouponCodes(normalized);
  };

  const clearRewardCoupons = () => {
    setSelectedRewardCouponCodes([]);
  };

  const discountAmount = useMemo(() => {
    if (subtotal === 0) return 0;
    let totalDisc = 0;
    selectedRewardCoupons.forEach((c) => {
      const val = Number(c.discount_value || c.discount_amount || 0);
      if (c.discount_type === 'percent') {
        totalDisc += Math.round((subtotal * val) / 100);
      } else {
        totalDisc += val;
      }
    });
    if (
      activeCoupon &&
      subtotal >= (activeCoupon.minSubtotal || 0) &&
      !selectedRewardCouponCodes.includes(String(activeCoupon.code || '').toUpperCase())
    ) {
      const rawPromoDisc =
        activeCoupon.type === 'percent'
          ? Math.round((subtotal * activeCoupon.value) / 100)
          : Math.min(subtotal, activeCoupon.value);
      totalDisc +=
        typeof activeCoupon.maxDiscount === 'number'
          ? Math.min(activeCoupon.maxDiscount, rawPromoDisc)
          : rawPromoDisc;
    }
    if (loyaltyDiscountPercent > 0) {
      totalDisc += Math.round((subtotal * loyaltyDiscountPercent) / 100);
    }
    // Clamp safely so Razorpay checkout always has at least ₹1 payable when cart has items
    const maxAllowedDiscount = Math.max(0, subtotal + deliveryFee - 1);
    return Math.min(maxAllowedDiscount, totalDisc);
  }, [
    activeCoupon,
    deliveryFee,
    loyaltyDiscountPercent,
    selectedRewardCouponCodes,
    selectedRewardCoupons,
    subtotal,
  ]);

  const totalAmount = subtotal === 0 ? 0 : Math.max(1, subtotal + deliveryFee - discountAmount);

  const PROMO_OFFERS = {
    SWEET10: {
      code: 'SWEET10',
      label: '10% Off (Up to ₹150)',
      type: 'percent',
      value: 10,
      maxDiscount: 150,
      minSubtotal: 0,
    },
    LAUNCH50: {
      code: 'LAUNCH50',
      label: 'Flat ₹50 Off (₹399+)',
      type: 'flat',
      value: 50,
      minSubtotal: 399,
    },
    GIFT100: {
      code: 'GIFT100',
      label: 'Flat ₹100 Off (₹799+)',
      type: 'flat',
      value: 100,
      minSubtotal: 799,
    },
  };

  const applyCoupon = async (rawCode) => {
    const code = rawCode.trim().toUpperCase();
    if (!code) {
      setAppliedCouponCode('');
      setValidatedCoupon(null);
      return { ok: false, message: 'Enter a promo code first.' };
    }
    if (supabase) {
      // Check live public.promo_codes managed by Admin Panel (single source of truth)
      const { data: livePromo, error: promoErr } = await supabase
        .from('promo_codes')
        .select('*')
        .eq('code', code)
        .maybeSingle();

      if (!promoErr && livePromo) {
        if (!livePromo.is_active) {
          return { ok: false, message: 'This promo code is currently paused.' };
        }
        const nowMs = Date.now();
        if (livePromo.starts_at && new Date(livePromo.starts_at).getTime() > nowMs) {
          return { ok: false, message: 'This promo code is not active yet.' };
        }
        if (livePromo.expires_at && new Date(livePromo.expires_at).getTime() < nowMs) {
          return { ok: false, message: 'This promo code has expired.' };
        }
        const minReq = Number(livePromo.min_order_amount || 0);
        if (subtotal < minReq) {
          return {
            ok: false,
            message: `${livePromo.code} requires a minimum order of ₹${minReq}.`,
          };
        }
        if (
          livePromo.max_uses &&
          Number(livePromo.max_uses) > 0 &&
          Number(livePromo.used_count || 0) >= Number(livePromo.max_uses)
        ) {
          return { ok: false, message: 'This promo code has reached its total usage limit.' };
        }
        if (sessionUser?.id && livePromo.per_user_limit && Number(livePromo.per_user_limit) > 0) {
          const { count } = await supabase
            .from('coupon_redemptions')
            .select('id', { count: 'exact', head: true })
            .eq('code', livePromo.code)
            .eq('user_id', sessionUser.id);
          if (typeof count === 'number' && count >= Number(livePromo.per_user_limit)) {
            return { ok: false, message: 'You have already used this promo code.' };
          }
        }
        const maxCap = Number(livePromo.max_discount_amount || 0);
        const mappedPromo = {
          code: livePromo.code,
          label:
            livePromo.discount_type === 'percent'
              ? `${livePromo.discount_value}% Off${maxCap > 0 ? ` (Up to ₹${maxCap})` : ''}`
              : `Flat ₹${livePromo.discount_value} Off`,
          type: livePromo.discount_type === 'percent' ? 'percent' : 'flat',
          value: Number(livePromo.discount_value || 0),
          maxDiscount: maxCap > 0 ? maxCap : undefined,
          minSubtotal: minReq,
        };
        setValidatedCoupon(mappedPromo);
        setAppliedCouponCode(mappedPromo.code);
        showToast(`Promo ${mappedPromo.code} applied (${mappedPromo.label})!`);
        return { ok: true, message: `${mappedPromo.label} applied!` };
      }
    }
    return { ok: false, message: 'Invalid, expired, or removed promo code.' };
  };

  const removeCoupon = () => {
    setAppliedCouponCode('');
    setValidatedCoupon(null);
    showToast('Coupon removed', 'info');
  };

  const saveDetectedLocation = async ({
    latitude,
    longitude,
    label,
    googlePlaceId = '',
    locationSource = 'google_maps_gps',
  }) => {
    const cleanLabel = String(label || '').trim();
    const clientIp = await fetchClientPublicIp();
    const nextLoc = {
      latitude: typeof latitude === 'number' ? latitude : null,
      longitude: typeof longitude === 'number' ? longitude : null,
      label: cleanLabel,
      googlePlaceId: googlePlaceId || '',
      locationSource: locationSource || 'google_maps_gps',
      ipAddress: clientIp || '',
    };
    setDetectedLocation(nextLoc);

    if (supabase && sessionUser) {
      const profilePatch = {
        detected_latitude: nextLoc.latitude,
        detected_longitude: nextLoc.longitude,
        detected_location_label: cleanLabel || null,
        google_place_id: nextLoc.googlePlaceId || null,
        location_source: nextLoc.locationSource,
        updated_at: new Date().toISOString(),
      };
      if (typeof nextLoc.latitude === 'number') profilePatch.latitude = nextLoc.latitude;
      if (typeof nextLoc.longitude === 'number') profilePatch.longitude = nextLoc.longitude;
      if (clientIp) {
        profilePatch.ip_address = clientIp;
        profilePatch.last_ip_address = clientIp;
      }

      await supabase
        .from('customer_profiles')
        .update(profilePatch)
        .eq('firebase_uid', sessionUser.id);

      setCustomerProfile((prev) =>
        prev
          ? {
              ...prev,
              ...profilePatch,
            }
          : prev
      );

      supabase.functions
        .invoke('capture-client-meta', {
          body: {
            ip_address: clientIp || undefined,
            latitude: nextLoc.latitude,
            longitude: nextLoc.longitude,
            location_label: cleanLabel,
            google_place_id: nextLoc.googlePlaceId || undefined,
            location_source: nextLoc.locationSource,
          },
        })
        .catch(() => {});
    }
    return nextLoc;
  };

  // Upload helper for private Supabase Storage buckets with real 0->100% progress
  const uploadCustomizationFile = async ({ bucket, file, onProgress }) => {
    const dataUrl = await readFileAsDataUrl(file);
    if (!sessionUser || !isSupabaseConfigured) {
      if (typeof onProgress === 'function') onProgress(100);
      return {
        path: null,
        signedUrl: null,
        dataUrl,
        cloudUploaded: false,
      };
    }

    const uploaded = await uploadPrivateFileWithProgress({
      bucket,
      fileOrBlob: file,
      fileName: file.name,
      userId: sessionUser.id,
      onProgress,
    });

    return {
      path: uploaded.path,
      signedUrl: uploaded.signedUrl,
      dataUrl,
      cloudUploaded: true,
    };
  };

  const uploadPrivateFile = async (bucket, dataUrl, fileName) => {
    if (!supabase || !sessionUser || !dataUrl) {
      throw new Error('Authentication required to upload customization files.');
    }
    const blob = dataUrlToBlob(dataUrl);
    if (!blob) {
      throw new Error(`Invalid file data for "${fileName || 'upload'}".`);
    }
    return uploadPrivateFileWithProgress({
      bucket,
      fileOrBlob: blob,
      fileName,
      userId: sessionUser.id,
    });
  };

  const placeOrder = async ({
    addressObj,
    addressText,
    paymentMethod = 'UPI (GPay / PhonePe / Paytm)',
    hidePriceOnInvoice = false,
    deliveryDate = '',
    occasion = '',
    razorpayOrderId = null,
    razorpayPaymentId = null,
    razorpaySignature = null,
    paymentStatus = 'Confirmed',
    isFastOrder = false,
    fastDeliveryDate = '',
    fastOrderNote = '',
  }) => {
    if (cart.length === 0) return null;

    const activeSessionUser =
      sessionUser || (firebaseAuth?.currentUser ? toSessionUser(firebaseAuth.currentUser) : null);

    if (supabase && !activeSessionUser) {
      return null;
    }

    if (supabase && activeSessionUser) {
      // Zero-Bypass Guard: verify customer_profiles (or email-bound cookie) has valid +91 phone + delivery location
      const cookieFallback = readDeliveryCookie(activeSessionUser.email);
      const effectiveProfile = {
        ...(cookieFallback || {}),
        ...(customerProfile || {}),
        full_name:
          customerProfile?.full_name || cookieFallback?.full_name || user.name || 'Sweetix Lover',
        email: customerProfile?.email || cookieFallback?.email || activeSessionUser.email || user.email || '',
        phone_number: customerProfile?.phone_number || cookieFallback?.phone_number || '',
        delivery_address:
          customerProfile?.delivery_address ||
          customerProfile?.location_address ||
          cookieFallback?.delivery_address ||
          '',
        location_address:
          customerProfile?.location_address ||
          customerProfile?.delivery_address ||
          cookieFallback?.delivery_address ||
          '',
        city: customerProfile?.city || cookieFallback?.city || '',
        state: customerProfile?.state || cookieFallback?.state || '',
        pincode: customerProfile?.pincode || cookieFallback?.pincode || '',
        latitude: customerProfile?.latitude ?? cookieFallback?.detected_latitude ?? null,
        longitude: customerProfile?.longitude ?? cookieFallback?.detected_longitude ?? null,
        detected_latitude:
          customerProfile?.detected_latitude ??
          customerProfile?.latitude ??
          cookieFallback?.detected_latitude ??
          null,
        detected_longitude:
          customerProfile?.detected_longitude ??
          customerProfile?.longitude ??
          cookieFallback?.detected_longitude ??
          null,
      };
      const profilePhone =
        normalizeIndianPhone(effectiveProfile?.phone_number) ||
        normalizeIndianPhone(address?.phone || user?.phone);
      const effectiveAddress = (
        effectiveProfile?.delivery_address ||
        effectiveProfile?.location_address ||
        address?.street ||
        ''
      ).trim();
      const profileHasLocation = Boolean(
        effectiveAddress &&
          (effectiveProfile?.city || address?.city || '').trim() &&
          /^\d{6}$/.test(String(effectiveProfile?.pincode || address?.pincode || '').trim())
      );

      // Zero checkout interruption: never block placeOrder() with ContactLocationModal;
      // customer details are captured only right after login/sign-up.
      void profilePhone;
      void profileHasLocation;

      // Ensure all attached greeting letters & box covers are uploaded to private Supabase Storage
      let preparedProducts;
      try {
        preparedProducts = await Promise.all(
          cart.map(async (item) => {
            let greetingPath = item.printedLetterPath || item.printedLetterStoragePath || null;
            let greetingUrl = item.printedLetterUrl || item.printedLetterSignedUrl || null;
            let boxCoverPath = item.boxCoverPath || item.boxCoverStoragePath || null;
            let boxCoverUrl = item.boxCoverUrl || item.boxCoverSignedUrl || null;

            if (!greetingPath && item.printedLetterDataUrl && item.printedLetterName) {
              const upG = await uploadPrivateFile(
                'greeting-letters',
                item.printedLetterDataUrl,
                item.printedLetterName
              );
              greetingPath = upG.path;
              greetingUrl = upG.signedUrl;
            }
            if (!boxCoverPath && item.boxCoverEnabled && item.boxCoverPreviewUrl) {
              const upC = await uploadPrivateFile(
                'box-covers',
                item.boxCoverPreviewUrl,
                item.boxCoverImageName || 'box-cover.png'
              );
              boxCoverPath = upC.path;
              boxCoverUrl = upC.signedUrl;
            }
            return {
              product_id: item.productId,
              product_name: item.name,
              image_url: item.image || '',
              quantity: item.quantity,
              unit_price: item.price,
              item_total: item.price * item.quantity,
              engraving_text: sanitizeText(item.customMessage || '', 80),
              engraving_style: item.style || 'Classic',
              flavor_choice: item.packLabel || '',
              greeting_file_name: item.printedLetterName || null,
              greeting_letter_path: greetingPath,
              greeting_letter_url: greetingUrl,
              box_cover_enabled: Boolean(item.boxCoverEnabled),
              box_cover_file_name: item.boxCoverImageName || null,
              box_cover_path: boxCoverPath,
              box_cover_url: boxCoverUrl,
              custom_box_size: item.customBoxSize || null,
              custom_box_slots: Array.isArray(item.customBoxSlots) ? item.customBoxSlots : null,
              custom_box_keepsake: item.customBoxKeepsake || null,
              selected_template: item.selectedTemplate || null,
            };
          })
        );
      } catch (uploadErr) {
        showToast(
          uploadErr?.message ||
            'Cloud upload failed for your greeting card or box cover. Please retry.',
          'info'
        );
        return null;
      }

      const firstGreetingItem = preparedProducts.find((p) => p.greeting_letter_path);
      const firstCoverItem = preparedProducts.find((p) => p.box_cover_path);
      const firstTemplateItem = cart.find((i) => i.selectedTemplate);

      const shippingPhone = normalizeIndianPhone(addressObj?.phone) || profilePhone;
      const shippingLocation =
        addressText ||
        addressObj?.formattedMapAddress ||
        `${addressObj?.houseNo || ''}${addressObj?.street ? `, ${addressObj.street}` : ''}`.trim() ||
        effectiveProfile.location_address ||
        effectiveProfile.delivery_address;
      const shippingCity = addressObj?.city?.trim() || effectiveProfile.city;
      const shippingState = (addressObj?.state ?? effectiveProfile.state ?? '').trim();
      const shippingPin =
        /^\d{6}$/.test(String(addressObj?.pincode || '').trim())
          ? addressObj.pincode.trim()
          : effectiveProfile.pincode;
      const shippingLat =
        typeof addressObj?.latitude === 'number'
          ? addressObj.latitude
          : effectiveProfile.latitude ?? null;
      const shippingLng =
        typeof addressObj?.longitude === 'number'
          ? addressObj.longitude
          : effectiveProfile.longitude ?? null;

      const clientIp = await fetchClientPublicIp();
      const allAppliedCodes = Array.from(
        new Set([
          ...(selectedRewardCoupons || []).map((c) => String(c.coupon_code || c.code || '').toUpperCase()),
          ...(appliedCouponCode ? [String(appliedCouponCode).toUpperCase()] : []),
        ].filter(Boolean))
      );

      const appliedCouponsBreakdown = (selectedRewardCoupons || []).map((c) => ({
        code: String(c.coupon_code || c.code || '').toUpperCase(),
        discount: Number(c.discount_value || c.discount_amount || 0),
        points_spent: Number(c.points_spent || 0),
      }));
      const couponOnlyDiscount = Math.min(
        discountAmount,
        appliedCouponsBreakdown.reduce((s, c) => s + Number(c.discount || 0), 0) +
          (activeCoupon &&
          !selectedRewardCouponCodes.includes(String(activeCoupon.code || '').toUpperCase())
            ? activeCoupon.type === 'percent'
              ? Math.round((subtotal * activeCoupon.value) / 100)
              : Number(activeCoupon.value || 0)
            : 0)
      );
      const rewardOnlyDiscount = Math.max(0, discountAmount - couponOnlyDiscount);
      const rewardPointsUsed = appliedCouponsBreakdown.reduce(
        (s, c) => s + Number(c.points_spent || 0),
        0
      );

      const orderInsertPayload = {
        order_number: 'PENDING',
        user_id: activeSessionUser.id,
        customer_name:
          addressObj?.name?.trim() || effectiveProfile.full_name || user.name || 'Sweetix Lover',
        customer_email: effectiveProfile.email || activeSessionUser.email || user.email || '',
        phone_number: shippingPhone,
        delivery_location: shippingLocation,
        city: shippingCity,
        state: shippingState,
        pincode: shippingPin,
        latitude: shippingLat,
        longitude: shippingLng,
        ip_address: clientIp || effectiveProfile?.ip_address || effectiveProfile?.last_ip_address || null,
        client_ip: clientIp || effectiveProfile?.ip_address || effectiveProfile?.last_ip_address || null,
        last_ip_address: clientIp || effectiveProfile?.last_ip_address || null,
        google_place_id: detectedLocation?.googlePlaceId || effectiveProfile?.google_place_id || null,
        location_source: detectedLocation?.locationSource || effectiveProfile?.location_source || (shippingLat ? 'google_maps_pin' : 'manual'),
        detected_latitude: detectedLocation?.latitude ?? effectiveProfile?.detected_latitude ?? shippingLat,
        detected_longitude: detectedLocation?.longitude ?? effectiveProfile?.detected_longitude ?? shippingLng,
        detected_location_label:
          detectedLocation?.label || effectiveProfile?.detected_location_label || shippingCity,
        greeting_letter_path: firstGreetingItem?.greeting_letter_path || null,
        greeting_letter_url: firstGreetingItem?.greeting_letter_url || null,
        box_cover_path: firstCoverItem?.box_cover_path || null,
        box_cover_url: firstCoverItem?.box_cover_url || null,
        selected_template: firstTemplateItem?.selectedTemplate || null,
        uploaded_photo_urls: Array.isArray(firstTemplateItem?.uploadedPhotoUrls)
          ? firstTemplateItem.uploadedPhotoUrls.filter(
              (u) => typeof u === 'string' && /^https?:\/\//i.test(u)
            )
          : [],
        recipient_name: sanitizeText(firstTemplateItem?.recipientName, 60) || null,
        sender_name: sanitizeText(firstTemplateItem?.senderName, 60) || null,
        custom_note: sanitizeText(firstTemplateItem?.customNote, 200) || null,
        ordered_products: preparedProducts,
        subtotal_price: subtotal,
        discount_amount: discountAmount,
        coupon_discount: couponOnlyDiscount,
        reward_points_used: rewardPointsUsed,
        reward_discount: rewardOnlyDiscount,
        delivery_charge: deliveryFee,
        total_price: totalAmount,
        coupon_code: allAppliedCodes.join(', ') || null,
        promo_code: appliedCouponCode || allAppliedCodes[0] || null,
        applied_coupons: allAppliedCodes,
        applied_coupons_breakdown: appliedCouponsBreakdown,
        payment_method: paymentMethod,
        payment_status: paymentStatus,
        order_status: 'Order Confirmed',
        status_step: 1,
        razorpay_order_id: razorpayOrderId,
        razorpay_payment_id: razorpayPaymentId,
        razorpay_verified_at: razorpayPaymentId ? new Date().toISOString() : null,
        paid_at: razorpayPaymentId ? new Date().toISOString() : null,
        hide_price_on_invoice: Boolean(hidePriceOnInvoice),
        delivery_date: fastDeliveryDate || deliveryDate || null,
        occasion: occasion || null,
        is_fast_order: Boolean(isFastOrder),
        fast_delivery_date: isFastOrder ? (fastDeliveryDate || deliveryDate || null) : null,
        fast_order_status: isFastOrder ? 'pending' : null,
        fast_order_note: isFastOrder ? sanitizeText(fastOrderNote, 120) || null : null,
        expected_date: isFastOrder
          ? fastDeliveryDate
            ? `Fast Order: ${fastDeliveryDate}`
            : 'Fast Order Requested'
          : 'Expected under 10 days',
      };

      let data = null;
      let error = null;
      let verifiedServerSide = false;

      if (razorpaySignature && razorpayOrderId && razorpayPaymentId) {
        try {
          localStorage.setItem(
            'sweetix_pending_paid_order',
            JSON.stringify({
              orderInsertPayload,
              razorpayOrderId,
              razorpayPaymentId,
              razorpaySignature,
              totalAmount,
              paymentMethod,
              userId: activeSessionUser.id,
              savedAt: new Date().toISOString(),
            })
          );
        } catch {
          // ignore storage errors
        }

        const verification = await verifyRazorpayPayment({
          razorpay_order_id: razorpayOrderId,
          razorpay_payment_id: razorpayPaymentId,
          razorpay_signature: razorpaySignature,
          order_payload: orderInsertPayload,
          amount_inr: totalAmount,
          currency: 'INR',
          payment_method: paymentMethod,
          customer_email: orderInsertPayload.customer_email,
          user_id: activeSessionUser.id,
          app_url: typeof window !== 'undefined' ? window.location.origin : '',
        });
        if (!verification?.verified) {
          showToast('Payment verification failed. Please contact support.', 'info');
          return null;
        }
        if (verification?.order) {
          data = verification.order;
          verifiedServerSide = true;
        }
      }

      if (!data) {
        for (let attempt = 0; attempt < 2 && !data; attempt += 1) {
          const res = await supabase
            .from('customer_orders')
            .insert(orderInsertPayload)
            .select()
            .single();
          data = res.data;
          error = res.error;
          if (!error && data) break;
        }

        if (data && razorpaySignature && razorpayOrderId && razorpayPaymentId) {
          await supabase
            .from('razorpay_payments')
            .upsert(
              {
                order_id: data.id,
                user_id: activeSessionUser.id,
                customer_email: orderInsertPayload.customer_email || null,
                razorpay_order_id: razorpayOrderId,
                razorpay_payment_id: razorpayPaymentId,
                razorpay_signature: razorpaySignature,
                amount_inr: totalAmount,
                currency: 'INR',
                payment_method: paymentMethod,
                status: 'captured',
                raw_payload: {
                  razorpay_order_id: razorpayOrderId,
                  razorpay_payment_id: razorpayPaymentId,
                  verified_at: new Date().toISOString(),
                },
              },
              { onConflict: 'razorpay_payment_id' }
            );
        }
      }

      if (data) {
        try {
          localStorage.removeItem('sweetix_pending_paid_order');
        } catch {
          // ignore storage errors
        }
      }

      if (error || !data) {
        showToast(error?.message || 'Could not place order. Please try again.', 'info');
        return null;
      }

      // Atomically increment promo_codes.used_count & record coupon_redemptions
      if (appliedCouponCode && data?.id) {
        try {
          await supabase.rpc('redeem_promo_code', {
            p_code: appliedCouponCode,
            p_user_id: activeSessionUser.id,
            p_order_id: data.id,
            p_discount: couponOnlyDiscount || discountAmount || 0,
          });
        } catch {
          // non-blocking
        }
      }

      // Mark all applied reward coupons as used (single-use enforcement)
      if (allAppliedCodes.length > 0 && !verifiedServerSide) {
        const orFilter = allAppliedCodes
          .map((c) => `code.eq.${c},coupon_code.eq.${c}`)
          .join(',');
        await supabase
          .from('reward_coupons')
          .update({
            status: 'used',
            is_used: true,
            used_at: new Date().toISOString(),
            used_order_id: data.id,
            used_order_number: data.order_number,
          })
          .eq('user_id', activeSessionUser.id)
          .or(orFilter);
      }

      if (isFastOrder && data?.id) {
        await supabase.from('fast_order_requests').insert({
          user_id: activeSessionUser.id,
          customer_name: orderInsertPayload.customer_name,
          customer_email: orderInsertPayload.customer_email,
          phone_number: orderInsertPayload.phone_number,
          order_id: data.id,
          order_number: data.order_number,
          items: orderInsertPayload.ordered_products,
          requested_date:
            fastDeliveryDate ||
            deliveryDate ||
            new Date(Date.now() + 86400000).toISOString().split('T')[0],
          time_slot: 'Express Priority',
          note: sanitizeText(fastOrderNote, 120) || null,
          status: 'pending',
          ip_address: orderInsertPayload.ip_address,
          latitude: orderInsertPayload.latitude,
          longitude: orderInsertPayload.longitude,
          google_place_id: orderInsertPayload.google_place_id,
          location_source: orderInsertPayload.location_source,
        });
      }

      const mappedConfirmedOrder = mapDbOrder(data);

      // Trigger branded Telegram + Order Confirmation Email asynchronously
      if (!verifiedServerSide) {
        supabase.functions
          .invoke('send-order-notification', {
            body: {
              type: 'ORDER_CONFIRMED',
              order_id: data.id,
              app_url: typeof window !== 'undefined' ? window.location.origin : '',
            },
          })
          .catch(() => {});

        supabase.functions
          .invoke('send-order-confirmation-email', {
            body: {
              order_id: data.id,
              order_tracking_url: typeof window !== 'undefined' ? `${window.location.origin}/` : '',
            },
          })
          .catch(() => {});
      }

      supabase.functions
        .invoke('send-telegram-notification', {
          body: {
            type: isFastOrder ? 'FAST_ORDER' : 'ORDER_CONFIRMED',
            order_number: data.order_number,
            customer_name: orderInsertPayload.customer_name,
            phone_number: orderInsertPayload.phone_number,
            customer_email: orderInsertPayload.customer_email,
            delivery_address: orderInsertPayload.delivery_location,
            pincode: orderInsertPayload.pincode,
            items: data.ordered_products || orderInsertPayload.ordered_products,
            total_price: data.total_price ?? orderInsertPayload.total_price,
            razorpay_payment_id: data.razorpay_payment_id || orderInsertPayload.razorpay_payment_id,
            requested_date: orderInsertPayload.fast_delivery_date || '',
            note: orderInsertPayload.fast_order_note || '',
            ip_address: orderInsertPayload.ip_address || clientIp || '',
          },
        })
        .catch(() => {});

      supabase.functions
        .invoke('capture-client-meta', {
          body: {
            order_id: data.id,
            latitude: detectedLocation?.latitude ?? shippingLat,
            longitude: detectedLocation?.longitude ?? shippingLng,
            location_label:
              detectedLocation?.label || customerProfile?.detected_location_label || shippingCity,
          },
        })
        .catch(() => {});

      const earnedPts = Number(data.earned_points ?? Math.floor(Math.max(0, totalAmount) / 100) * 15);
      setLastPlacedOrder({
        ...mappedConfirmedOrder,
        earnedPoints: earnedPts,
      });
      setActiveOrderId(data.order_number);
      setCart([]);
      setSelectedRewardCouponCodes([]);
      setAppliedCouponCode('');
      setValidatedCoupon(null);
      setLoyaltyDiscountPercent(0);
      navigateTo('order-confirmed');
      showToast(`Order #${data.order_number} confirmed! +${earnedPts} Reward Points earned.`);
      scrollToTopInstant();
      loadUserWorkspace(activeSessionUser, { skipOnboarding: true }).catch(() => {});
      return data;
    }

    return null;
  };

  const reorderOrder = (order) => {
    if (!order?.items?.length) return;
    order.items.forEach((item) => {
      const prod = catalogProducts.find((p) => p.id === item.productId) || catalogProducts[0];
      addToCart({
        productId: prod.id,
        name: item.name || prod.name,
        packLabel: prod.packLabel,
        minOrder: prod.minOrder,
        basePrice: item.price || prod.price,
        price: item.price || prod.price,
        image: item.image || prod.image,
        quantity: item.quantity || 1,
        customMessage: item.customMessage || '',
        printedLetterName: item.printedLetterName || null,
        boxCoverEnabled: Boolean(item.boxCoverEnabled),
      });
    });
    setCartOpen(true);
  };

  const cancelOrder = async (orderId) => {
    const target = orders.find((o) => o.id === orderId || o.dbId === orderId);
    if (supabase && sessionUser && target?.dbId) {
      if (target.statusStep >= 2 || target.status === 'Cancelled') {
        showToast('Order cannot be cancelled after customization begins', 'info');
        return;
      }
      const { error } = await supabase
        .from('customer_orders')
        .update({
          order_status: 'Cancelled',
          status_step: 0,
          timeline: [
            { title: 'Order Cancelled', time: 'Cancelled by customer', status: 'completed' },
          ],
        })
        .eq('id', target.dbId)
        .eq('user_id', sessionUser.id);
      if (error) {
        showToast(error.message, 'info');
        return;
      }
      await loadUserWorkspace(sessionUser, { skipOnboarding: true });
    } else {
      setOrders((prev) =>
        prev.map((o) => {
          if (o.id !== orderId || o.statusStep >= 2 || o.status === 'Cancelled') return o;
          return {
            ...o,
            status: 'Cancelled',
            statusStep: 0,
            timeline: o.timeline.map((t, idx) =>
              idx === 0
                ? { ...t, title: 'Order Cancelled', time: 'Cancelled by customer', status: 'completed' }
                : { ...t, status: 'pending' }
            ),
          };
        })
      );
    }
    showToast(`Order #${orderId} has been cancelled`, 'info');
  };

  const redeemRewardCoupon = async (tierPoints) => {
    if (supabase && !sessionUser) {
      openAuthModal('Sign in to redeem your SWEETIX Reward Points for a discount coupon.');
      return { ok: false };
    }
    if (!supabase) return { ok: false, message: 'Unable to redeem coupon right now.' };

    const { data, error } = await supabase.rpc('redeem_reward_coupon', {
      p_tier_points: Number(tierPoints),
    });

    if (error || !data?.ok) {
      const msg = data?.message || error?.message || 'Unable to redeem points right now.';
      showToast(msg, 'info');
      return { ok: false, message: msg };
    }

    setPoints(Number(data.reward_points ?? 0));
    if (data.coupon) {
      setRewardCoupons((prev) => [data.coupon, ...prev]);
      if (subtotal >= Number(data.coupon.min_order_subtotal || 0)) {
        setValidatedCoupon({
          code: data.coupon.code,
          label: `₹${data.coupon.discount_amount} OFF Loyalty Reward`,
          type: 'flat',
          value: data.coupon.discount_amount,
          minSubtotal: data.coupon.min_order_subtotal,
        });
        setAppliedCouponCode(data.coupon.code);
      }
      showToast(
        `Coupon ${data.coupon.code} unlocked! ₹${data.coupon.discount_amount} OFF ready for checkout.`
      );
    }
    return { ok: true, coupon: data.coupon };
  };

  const redeemAllRewardCoupons = async () => {
    if (supabase && !sessionUser) {
      openAuthModal('Sign in to convert your SWEETIX Reward Points into coupons.');
      return { ok: false };
    }
    if (!supabase) return { ok: false, message: 'Unable to redeem coupons right now.' };

    const { data, error } = await supabase.rpc('redeem_all_reward_coupons');
    if (error || !data?.ok) {
      const msg = data?.message || error?.message || 'Unable to convert points right now.';
      showToast(msg, 'info');
      return { ok: false, message: msg };
    }

    setPoints(Number(data.reward_points ?? 0));
    const createdList = Array.isArray(data.coupons) ? data.coupons : [];
    if (createdList.length > 0) {
      setRewardCoupons((prev) => [...createdList, ...prev]);
      showToast(
        `Converted points into ${createdList.length} 10-digit coupon${createdList.length > 1 ? 's' : ''}!`
      );
    }
    return { ok: true, coupons: createdList, reward_points: data.reward_points };
  };

  const redeemPointsForOffer = async (tierPoints = 300) => {
    const res = await redeemRewardCoupon(tierPoints);
    return res.ok;
  };

  const claimRewardAction = (actionId, _pts, message) => {
    if (claimedActions.includes(actionId)) {
      showToast('Already completed!', 'info');
      return;
    }
    setClaimedActions((prev) => [...prev, actionId]);
    showToast(message || 'Reward points are credited automatically when orders are placed.');
  };

  const addAddress = async (addr) => {
    const addressLine1 = addr.addressLine1 || addr.street || '';
    const addressLine2 = addr.addressLine2 || addr.houseNo || '';
    const line1 =
      addr.line1 ||
      `${addressLine2}${addressLine1 ? `, ${addressLine1}` : ''}`.replace(/^,\s*|,\s*$/g, '');
    const makeDefault = addresses.length === 0 || Boolean(addr.isDefault);
    const lat = typeof addr.latitude === 'number' ? addr.latitude : null;
    const lng = typeof addr.longitude === 'number' ? addr.longitude : null;
    const mapsUrl = lat !== null && lng !== null ? `https://maps.google.com/?q=${lat},${lng}` : null;

    if (supabase && sessionUser) {
      if (makeDefault) {
        await supabase.from('addresses').update({ is_default: false }).eq('user_id', sessionUser.id);
      }
      const { data, error } = await supabase
        .from('addresses')
        .insert({
          user_id: sessionUser.id,
          label: addr.label || 'Home',
          full_name: addr.name,
          phone: addr.phone,
          pincode: addr.pincode || '',
          house_no: addressLine2 || line1,
          street: addressLine1,
          address_line1: addressLine1,
          address_line2: addressLine2,
          city: addr.city,
          state: addr.state || '',
          latitude: lat,
          longitude: lng,
          formatted_map_address: addr.formattedMapAddress || '',
          is_default: makeDefault,
        })
        .select()
        .single();
      if (!error && data) {
        const mapped = {
          id: data.id,
          label: data.label,
          name: data.full_name,
          phone: data.phone,
          pincode: data.pincode,
          houseNo: data.house_no,
          street: data.street,
          addressLine1: data.address_line1 || data.street,
          addressLine2: data.address_line2 || data.house_no,
          city: data.city,
          state: data.state,
          latitude: data.latitude,
          longitude: data.longitude,
          formattedMapAddress: data.formatted_map_address || '',
          googleMapsUrl: data.google_maps_url || mapsUrl,
          line1,
          isDefault: data.is_default,
        };
        setAddresses((prev) => [mapped, ...(makeDefault ? prev.map((a) => ({ ...a, isDefault: false })) : prev)]);
        showToast('New delivery address saved');
        return mapped;
      }
    }

    const newEntry = {
      id: `addr-${Date.now()}`,
      isDefault: makeDefault,
      ...addr,
      addressLine1,
      addressLine2,
      latitude: lat,
      longitude: lng,
      googleMapsUrl: mapsUrl,
      line1,
    };
    setAddresses((prev) => {
      const cleaned = makeDefault ? prev.map((a) => ({ ...a, isDefault: false })) : prev;
      return [newEntry, ...cleaned];
    });
    showToast('New delivery address saved');
    return newEntry;
  };

  const updateAddress = async (id, updates) => {
    const addressLine1 = updates.addressLine1 ?? updates.street;
    const addressLine2 = updates.addressLine2 ?? updates.houseNo;
    const lat =
      updates.latitude !== undefined
        ? typeof updates.latitude === 'number'
          ? updates.latitude
          : null
        : undefined;
    const lng =
      updates.longitude !== undefined
        ? typeof updates.longitude === 'number'
          ? updates.longitude
          : null
        : undefined;

    if (supabase && sessionUser) {
      const dbUpdates = {
        label: updates.label,
        full_name: updates.name,
        phone: updates.phone,
        pincode: updates.pincode,
        house_no: addressLine2,
        street: addressLine1,
        address_line1: addressLine1,
        address_line2: addressLine2,
        city: updates.city,
        state: updates.state,
      };
      if (lat !== undefined) dbUpdates.latitude = lat;
      if (lng !== undefined) dbUpdates.longitude = lng;
      if (updates.formattedMapAddress !== undefined) {
        dbUpdates.formatted_map_address = updates.formattedMapAddress;
      }
      await supabase
        .from('addresses')
        .update(dbUpdates)
        .eq('id', id)
        .eq('user_id', sessionUser.id);
    }
    setAddresses((prev) =>
      prev.map((a) => {
        if (a.id !== id) return a;
        const nextLat = lat !== undefined ? lat : a.latitude;
        const nextLng = lng !== undefined ? lng : a.longitude;
        return {
          ...a,
          ...updates,
          addressLine1: addressLine1 !== undefined ? addressLine1 : a.addressLine1,
          addressLine2: addressLine2 !== undefined ? addressLine2 : a.addressLine2,
          latitude: nextLat,
          longitude: nextLng,
          googleMapsUrl:
            typeof nextLat === 'number' && typeof nextLng === 'number'
              ? `https://maps.google.com/?q=${nextLat},${nextLng}`
              : null,
          line1:
            updates.line1 ||
            `${addressLine2 ?? a.houseNo ?? ''}, ${addressLine1 ?? a.street ?? ''}`.replace(
              /^,\s*|,\s*$/g,
              ''
            ),
        };
      })
    );
    showToast('Address updated');
  };

  const saveContactAndLocation = async ({ name, phone, address }) => {
    const cleanFullName = sanitizeText(name, 80);
    if (!cleanFullName || cleanFullName.length < 2) {
      return { ok: false, message: 'Please enter your Full Name.' };
    }
    const normalizedPhone = normalizeIndianPhone(phone);
    if (!normalizedPhone) {
      return { ok: false, message: 'Enter a valid 10-digit Indian mobile number (+91).' };
    }
    const combinedAddrLen = `${address?.houseNo || ''} ${address?.street || ''}`.trim().length;
    if (
      !address?.houseNo?.trim() ||
      !address?.street?.trim() ||
      combinedAddrLen < 8 ||
      !address?.city?.trim() ||
      !address?.state?.trim() ||
      !/^\d{6}$/.test(String(address?.pincode || '').trim())
    ) {
      return {
        ok: false,
        message:
          'Please enter your complete House/Flat/Village/Street address (min. 8 characters), City, State, and 6-digit PIN code.',
      };
    }

    const nextName = cleanFullName || user.name || 'Sweetix Lover';
    const cleanHouseNo = sanitizeText(address.houseNo, 120);
    const cleanStreet = sanitizeText(address.street, 180);
    const cleanCity = sanitizeText(address.city, 80);
    const cleanState = sanitizeText(address.state, 80);
    const cleanFormattedMap = sanitizeText(address.formattedMapAddress, 240);
    const nextUser = { ...user, name: nextName, phone: normalizedPhone };
    setUser(nextUser);

    const locationLine =
      cleanFormattedMap ||
      `${cleanHouseNo}${cleanStreet ? `, ${cleanStreet}` : ''}`.replace(
        /^,\s*/,
        ''
      );
    const latVal = typeof address.latitude === 'number' ? address.latitude : null;
    const lngVal = typeof address.longitude === 'number' ? address.longitude : null;
    const mapsLink =
      typeof latVal === 'number' && typeof lngVal === 'number'
        ? `https://www.google.com/maps?q=${latVal},${lngVal}`
        : null;

    if (supabase && sessionUser) {
      await supabase
        .from('users')
        .update({
          full_name: nextName,
          phone: normalizedPhone,
          city: cleanCity,
          state: cleanState,
          pincode: address.pincode.trim(),
          latitude: latVal,
          longitude: lngVal,
          profile_completed: true,
        })
        .eq('id', sessionUser.id);

      const clientIp = await fetchClientPublicIp();
      const syncedCp = await syncCustomerProfile(sessionUser, {
        fullName: nextName,
        phoneNumber: normalizedPhone,
        locationAddress: locationLine,
        deliveryAddress: locationLine,
        city: cleanCity,
        state: cleanState,
        pincode: address.pincode.trim(),
        latitude: latVal,
        longitude: lngVal,
        detectedLatitude: latVal,
        detectedLongitude: lngVal,
        googleMapsLink: mapsLink,
        ipAddress: clientIp || undefined,
        locationUpdatedAt: new Date().toISOString(),
        profileCompleted: true,
      });

      if (!syncedCp) {
        return {
          ok: false,
          message: 'Could not save delivery profile to database. Please check your connection and try again.',
        };
      }
      setCustomerProfile(syncedCp);
    }

    deliverySetupCompletedRef.current = true;
    try {
      sessionStorage.setItem('sweetix_delivery_setup_done', '1');
    } catch {
      // ignore storage errors
    }

    const emailKey = (sessionUser?.email || user?.email || '').trim().toLowerCase();
    if (emailKey) {
      writeDeliveryCookie(emailKey, {
        user_id: sessionUser?.id || '',
        email: emailKey,
        full_name: nextName,
        phone_number: normalizedPhone,
        delivery_address: locationLine,
        houseNo: cleanHouseNo,
        street: cleanStreet,
        city: cleanCity,
        state: cleanState,
        pincode: address.pincode.trim(),
        google_maps_link: mapsLink,
        detected_latitude: latVal,
        detected_longitude: lngVal,
      });
    }

    const existingDefault = addresses.find((a) => a.isDefault) || addresses[0];
    if (existingDefault?.id) {
      await updateAddress(existingDefault.id, {
        ...existingDefault,
        ...address,
        name: nextName,
        phone: normalizedPhone,
        isDefault: true,
      });
    } else {
      await addAddress({
        ...address,
        name: nextName,
        phone: normalizedPhone,
        isDefault: true,
      });
    }

    setContactModalOpen(false);
    if (resumeCheckoutAfterOnboardingRef.current || cart.length > 0) {
      resumeCheckoutAfterOnboardingRef.current = false;
      setCartOpen(true);
    }
    showToast('Delivery address & mobile saved!');
    return { ok: true };
  };

  const setDefaultAddress = async (id) => {
    if (supabase && sessionUser) {
      await supabase.from('addresses').update({ is_default: false }).eq('user_id', sessionUser.id);
      await supabase
        .from('addresses')
        .update({ is_default: true })
        .eq('id', id)
        .eq('user_id', sessionUser.id);
    }
    setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
    showToast('Default delivery address updated');
  };

  const deleteAddress = async (id) => {
    if (supabase && sessionUser) {
      await supabase.from('addresses').delete().eq('id', id).eq('user_id', sessionUser.id);
    }
    setAddresses((prev) => {
      const next = prev.filter((a) => a.id !== id);
      if (next.length > 0 && !next.some((a) => a.isDefault)) {
        next[0] = { ...next[0], isDefault: true };
      }
      return next;
    });
    showToast('Address removed', 'info');
  };

  const addUpiId = async (upiId) => {
    const clean = upiId.trim().toLowerCase();
    if (!clean || !clean.includes('@')) {
      showToast('Enter a valid UPI ID (e.g. name@upi)', 'info');
      return false;
    }
    const existing = user.savedUpiIds || [];
    if (existing.includes(clean)) return true;
    const nextList = [...existing, clean];
    setUser((prev) => ({ ...prev, savedUpiIds: nextList }));
    if (supabase && sessionUser) {
      await supabase.from('users').update({ saved_upi_ids: nextList }).eq('id', sessionUser.id);
    }
    showToast('UPI ID saved securely');
    return true;
  };

  const removeUpiId = async (upiId) => {
    const nextList = (user.savedUpiIds || []).filter((u) => u !== upiId);
    setUser((prev) => ({ ...prev, savedUpiIds: nextList }));
    if (supabase && sessionUser) {
      await supabase.from('users').update({ saved_upi_ids: nextList }).eq('id', sessionUser.id);
    }
    showToast('UPI ID removed', 'info');
  };

  const createSupportTicket = async ({ orderId, issueType, message }) => {
    if (supabase && !sessionUser) {
      openAuthModal('Sign in to raise a support ticket linked to your account.');
      return null;
    }
    const ticketId = `SUP-${Math.floor(1000 + Math.random() * 9000)}`;
    const nowTime = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    const nowDate = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

    if (supabase && sessionUser) {
      const matchedOrder = orders.find((o) => o.id === orderId);
      const { data: created } = await supabase
        .from('support_tickets')
        .insert({
          ticket_number: ticketId,
          user_id: sessionUser.id,
          order_id: matchedOrder?.dbId || null,
          order_number: orderId || 'General',
          issue_type: issueType,
        })
        .select()
        .single();

      if (created) {
        await supabase.from('support_messages').insert([
          {
            ticket_id: created.id,
            user_id: sessionUser.id,
            sender_role: 'user',
            message,
          },
        ]);
      }
      fetchClientPublicIp()
        .then((ip) =>
          supabase.functions.invoke('send-telegram-notification', {
            body: {
              type: 'SUPPORT_MESSAGE',
              ticket_number: ticketId,
              order_number: orderId || 'General',
              issue_type: issueType,
              customer_name: customerProfile?.full_name || user?.name || 'Customer',
              phone_number: customerProfile?.phone_number || user?.phone || '',
              customer_email: sessionUser.email || user?.email || '',
              message,
              ip_address: ip || customerProfile?.ip_address || '',
            },
          })
        )
        .catch(() => {});
      await loadUserWorkspace(sessionUser);
      showToast(`Support ticket #${ticketId} created!`);
      return { id: ticketId };
    }

    const newTicket = {
      id: ticketId,
      orderId: orderId || 'General',
      issueType,
      status: 'Open',
      createdAt: nowDate,
      messages: [{ sender: 'user', text: message, time: nowTime }],
    };
    setSupportTickets((prev) => [newTicket, ...prev]);
    showToast(`Support ticket #${ticketId} created!`);
    return newTicket;
  };

  const replySupportTicket = async (ticketId, text) => {
    if (!text.trim()) return;
    const target = supportTickets.find((t) => t.id === ticketId);
    if (supabase && sessionUser && target?.dbId) {
      await supabase.from('support_messages').insert({
        ticket_id: target.dbId,
        user_id: sessionUser.id,
        sender_role: 'user',
        message: text.trim(),
      });
      await loadUserWorkspace(sessionUser);
      return;
    }
    const nowTime = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    setSupportTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              messages: [...t.messages, { sender: 'user', text: text.trim(), time: nowTime }],
            }
          : t
      )
    );
  };

  const submitVerifiedOrderReview = async (orderDbId, { rating, reviewText }) => {
    const cleanText = sanitizeText(reviewText, 400);
    if (!cleanText || cleanText.length < 4) {
      showToast('Please write at least a few words about your SWEETIX experience.', 'info');
      return { ok: false };
    }
    if (!supabase || !sessionUser) {
      openAuthModal('Sign in to post a verified review and earn +15 Bonus Points.');
      return { ok: false };
    }
    const { data, error } = await supabase.rpc('submit_verified_order_review', {
      p_order_id: orderDbId,
      p_rating: Number(rating) || 5,
      p_review_text: cleanText,
    });
    if (error) {
      showToast(error.message || 'Could not submit review.', 'info');
      return { ok: false, error: error.message };
    }
    if (data?.reward_points !== undefined) setPoints(data.reward_points);
    setReviewedOrderIds((prev) => Array.from(new Set([...prev, orderDbId])));
    await loadPublicCatalog();
    showToast('Verified review published! +15 Bonus Points credited.');
    return { ok: true, data };
  };

  const requestFastOrder = async ({ orderDbId, deliveryDate = '', occasion = '' }) => {
    if (!supabase || !sessionUser) {
      openAuthModal('Sign in to request Fast Order delivery.');
      return { ok: false };
    }
    const { data, error } = await supabase.rpc('request_fast_order', {
      p_order_id: orderDbId,
      p_delivery_date: deliveryDate || null,
      p_occasion: sanitizeText(occasion, 60) || null,
    });
    if (error || data?.ok === false) {
      const msg = data?.error || error?.message || 'Could not submit Fast Order request.';
      showToast(msg, 'info');
      return { ok: false, error: msg };
    }

    supabase.functions
      .invoke('send-order-notification', {
        body: { type: 'FAST_ORDER_REQUESTED', order_id: orderDbId },
      })
      .catch(() => {});

    const matchedOrder = orders.find((o) => o.dbId === orderDbId);
    fetchClientPublicIp()
      .then((ip) =>
        supabase.functions.invoke('send-telegram-notification', {
          body: {
            type: 'FAST_ORDER',
            order_number: matchedOrder?.id || 'Priority',
            customer_name: customerProfile?.full_name || user?.name || 'Customer',
            phone_number: customerProfile?.phone_number || user?.phone || '',
            customer_email: sessionUser.email || user?.email || '',
            delivery_address:
              matchedOrder?.address ||
              customerProfile?.delivery_address ||
              customerProfile?.location_address ||
              '',
            pincode: matchedOrder?.pincode || customerProfile?.pincode || '',
            items: matchedOrder?.items || [],
            requested_date: deliveryDate || 'ASAP',
            note: occasion || '',
            ip_address: ip || customerProfile?.ip_address || '',
          },
        })
      )
      .catch(() => {});

    await loadUserWorkspace(sessionUser, { skipOnboarding: true });
    showToast('Fast Order requested! Our team has been alerted immediately.');
    return { ok: true, data };
  };

  const submitDamageClaim = async ({ orderDbId, file, reason = '', onProgress }) => {
    if (!supabase || !sessionUser) {
      openAuthModal('Sign in to submit a 50% cashback damage claim.');
      return { ok: false };
    }
    if (!file) {
      showToast('Please select your continuous unboxing video first.', 'info');
      return { ok: false };
    }

    try {
      const uploaded = await uploadPrivateFileWithProgress({
        bucket: 'damage-claims',
        fileOrBlob: file,
        fileName: file.name,
        userId: sessionUser.id,
        onProgress,
      });

      const { data, error } = await supabase.rpc('submit_damage_claim', {
        p_order_id: orderDbId,
        p_video_path: uploaded.path,
        p_reason: sanitizeText(reason, 300) || 'Broken or melted chocolate reported',
      });

      if (error || data?.ok === false) {
        const msg = data?.error || error?.message || 'Could not submit cashback claim.';
        showToast(msg, 'info');
        return { ok: false, error: msg };
      }

      supabase.functions
        .invoke('send-order-notification', {
          body: { type: 'DAMAGE_CLAIM', order_id: orderDbId },
        })
        .catch(() => {});

      await loadUserWorkspace(sessionUser, { skipOnboarding: true });
      showToast('Damage claim submitted! Our team will verify & process 50% cashback within 48 hours.');
      return { ok: true, data };
    } catch (err) {
      const msg = err?.message || 'Video upload failed. Please try again.';
      showToast(msg, 'info');
      return { ok: false, error: msg };
    }
  };

  const value = {
    activeTab,
    navigateTo,
    goBack,
    cartOpen,
    setCartOpen,
    shopCategory,
    setShopCategory,
    shopOccasion,
    setShopOccasion,
    shopSearch,
    setShopSearch,
    selectedProduct,
    setSelectedProduct,
    accountSection,
    setAccountSection,
    toast,
    showToast,
    confirmDialog,
    requestConfirm,
    closeConfirm,
    authModalOpen,
    authModalReason,
    authFormDraft,
    setAuthFormDraft,
    legalSection,
    setLegalSection,
    legalReturnState,
    openLegalPage,
    closeLegalPage,
    openAuthModal,
    closeAuthModal,
    sessionUser,
    authReady,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    checkEmailVerification,
    resendVerificationEmail,
    sendPasswordResetEmail,
    signOutUser,
    deleteUserAccount,
    updatePassword,
    saveProfileToDb,
    catalogProducts,
    cart,
    cartCount,
    subtotal,
    deliveryFee,
    discountAmount,
    totalAmount,
    appliedCouponCode,
    selectedRewardCouponCodes,
    selectedRewardCoupons,
    toggleRewardCoupon,
    selectAllRewardCoupons,
    clearRewardCoupons,
    loyaltyDiscountPercent,
    applyCoupon,
    removeCoupon,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    wishlist,
    toggleWishlist,
    points,
    rewardCoupons,
    redeemRewardCoupon,
    redeemAllRewardCoupons,
    redeemPointsForOffer,
    claimRewardAction,
    claimedActions,
    orders,
    userOrderStats,
    activeOrderId,
    setActiveOrderId,
    lastPlacedOrder,
    dismissOrderConfirmation: () => {
      setLastPlacedOrder(null);
      if (activeTabRef.current === 'order-confirmed') {
        navigateTo('home');
      }
    },
    placeOrder,
    reorderOrder,
    cancelOrder,
    invoiceOrderId,
    setInvoiceOrderId,
    preselectedSupportOrderId,
    openSupportForOrder,
    getPrivateFileSignedUrl,
    uploadCustomizationFile,
    detectedLocation,
    saveDetectedLocation,
    savedDesigns,
    saveCustomDesign,
    deleteSavedDesign,
    customDraft,
    setCustomDraft,
    startCustomization,
    mapsApiKey,
    mapsAvailable,
    setMapsFailed,
    contactModalOpen,
    openContactModal,
    closeContactModal,
    saveContactAndLocation,
    customerProfile,
    referralCode: customerProfile?.referral_code || '',
    referredByCode,
    profileReferredBy:
      customerProfile?.referred_by || customerProfile?.referred_by_code || referredByCode || '',
    referralRewardCredited: Boolean(
      customerProfile?.referral_reward_credited ?? customerProfile?.referral_rewarded
    ),
    hasCompleteCustomerProfile,
    addresses,
    addAddress,
    updateAddress,
    setDefaultAddress,
    deleteAddress,
    user,
    setUser,
    toggleLogin: signOutUser,
    addUpiId,
    removeUpiId,
    heroSlides,
    storeSettings,
    supportTickets,
    createSupportTicket,
    replySupportTicket,
    productReviews,
    verifiedShowcaseReviews,
    reviewedOrderIds,
    submitVerifiedOrderReview,
    fetchLeaderboard,
    loadPublicCatalog,
    boxCoverAddonPrice,
    requestFastOrder,
    submitDamageClaim,
  };

  return <SweetixContext.Provider value={value}>{children}</SweetixContext.Provider>;
}

export function useSweetix() {
  const ctx = useContext(SweetixContext);
  if (!ctx) throw new Error('useSweetix must be used within SweetixProvider');
  return ctx;
}
