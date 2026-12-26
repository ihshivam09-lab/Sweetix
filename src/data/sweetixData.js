// ============================================================================
// HERO CAROUSEL SLIDES CONFIGURATION
// Swap or add image paths/URLs below to update Home Page promotional banners.
// ============================================================================
export const HERO_SLIDES = [
  {
    id: 'brand-hero',
    badge: 'Your Name. Your Chocolate. Your Moment.',
    headline: 'Your Chocolate. Your Story.',
    subtitle:
      'Create personalized chocolates with your own message and a separately printed personal letter.',
    ctaLabel: 'Customize Now',
    ctaAction: { tab: 'customize', productId: 'celebration-bar-duo', step: 1 },
    secondaryLabel: 'Browse Shop',
    secondaryAction: { tab: 'shop', category: 'All' },
    image: '/images/prod-7-grand-love.jpg',
    imageFit: 'cover',
  },
  {
    id: 'new-year-499',
    badge: 'New Year Offer • Min. Order ₹499',
    headline: 'New Year Surprise Gift.',
    subtitle:
      'Get a complimentary New Year surprise gift on every SWEETIX order starting at ₹499.',
    ctaLabel: 'Claim Offer',
    ctaAction: { tab: 'shop', category: 'Celebration Time' },
    secondaryLabel: 'Browse Shop',
    secondaryAction: { tab: 'shop', category: 'All' },
    image: '/images/banner-newyear.jpg',
    imageFit: 'contain',
  },
  {
    id: 'free-crimson-4999',
    badge: 'Luxury Bonus • Min. Order ₹4,999',
    headline: 'Free Truffle Box Worth ₹599.',
    subtitle:
      'Receive 1 Free Crimson Reserve Truffle Box (worth ₹599) on grand hamper orders of ₹4,999+.',
    ctaLabel: 'Claim Offer',
    ctaAction: { tab: 'shop', category: 'Gift Pack' },
    secondaryLabel: 'Browse Shop',
    secondaryAction: { tab: 'shop', category: 'All' },
    image: '/images/banner-free-599.jpg',
    imageFit: 'contain',
  },
  {
    id: 'ugc-creator-699',
    badge: 'UGC Creator Campaign',
    headline: 'Win Emerald Box Worth ₹699.',
    subtitle:
      'Create a UGC reel of any SWEETIX chocolate (20K+ views) & get a free Emerald Artisan Box.',
    ctaLabel: 'Claim Offer',
    ctaAction: { tab: 'account', accountSection: 'support' },
    secondaryLabel: 'Browse Shop',
    secondaryAction: { tab: 'shop', category: 'All' },
    image: '/images/banner-ugc-699.webp',
    imageFit: 'contain',
  },
  {
    id: 'grand-launch-699',
    badge: 'Grand Launch Offer • ₹699+',
    headline: 'Grand Launch Surprise Gift.',
    subtitle:
      'Enjoy a curated SWEETIX surprise gift inside every box on minimum orders of ₹699.',
    ctaLabel: 'Claim Offer',
    ctaAction: { tab: 'shop', category: 'Gift Pack' },
    secondaryLabel: 'Browse Shop',
    secondaryAction: { tab: 'shop', category: 'All' },
    image: '/images/banner-launch-699.jpg',
    imageFit: 'contain',
  },
];

export const REWARD_RULE_SUMMARY =
  'Earn 15 Points for every ₹100 spent! • 300 pts = ₹50 off • 500 pts = ₹100 off.';

export const REWARD_COUPON_TIERS = [
  {
    points: 300,
    discount: 50,
    minOrder: 499,
    title: '₹50 OFF Loyalty Coupon',
    subtitle: 'Valid on orders above ₹499 (single-use personal code)',
    badge: '300 Points',
  },
  {
    points: 500,
    discount: 100,
    minOrder: 799,
    title: '₹100 OFF Loyalty Coupon',
    subtitle: 'Valid on orders above ₹799 (single-use personal code)',
    badge: '500 Points',
  },
];

export const LEADERBOARD_PEERS = {
  month: [],
  allTime: [],
};

export const BRAND = {
  name: 'SWEETIX',
  established: 'ESTD. 2027',
  launchTagline: 'Launching 2027',
  tagline: 'SWEETIX CHOCOLATIER • ESTD. 2027',
  heroHeadline: 'Your Chocolate. Your Story.',
  heroSubtext: 'Create personalized chocolates with your own message.',
  footerTagline: 'Make Every Moment Sweeter...',
  // TODO: Add verified FSSAI License Number once issued
  // TODO: Add verified GSTIN once registered
  qualityPromise:
    'Food-Grade Gift Packaging • Hygienic Small-Batch Preparation • Temperature-Protected Delivery',
  announcementText:
    'Free Printed Personal Greeting Card with Every Customized Chocolate Box',
  boxCoverAddonPrice: 100,
};

export const COLLECTIONS = [
  {
    id: 'birthday',
    title: 'Birthday',
    subtitle: 'Engraved bars & celebration packs',
    occasionFilter: 'Birthday',
    defaultMessage: 'Happy Birthday!',
    image: '/images/prod-1-bar.jpg',
    badge: 'Celebration Time',
  },
  {
    id: 'anniversary',
    title: 'Anniversary',
    subtitle: 'Crimson & emerald reserve boxes',
    occasionFilter: 'Anniversary',
    defaultMessage: 'Happy Anniversary',
    image: '/images/prod-2-burgundy-box.jpg',
    badge: 'Gift Pack',
  },
  {
    id: 'love',
    title: 'Love',
    subtitle: 'Milk chocolate hearts & hampers',
    occasionFilter: 'Love',
    defaultMessage: 'Forever Yours',
    image: '/images/prod-6-hearts.jpg',
    badge: 'Romantic',
  },
  {
    id: 'festive',
    title: 'Festive',
    subtitle: 'Grand royal gift hampers',
    occasionFilter: 'Festive',
    defaultMessage: 'Warm Festive Wishes',
    image: '/images/prod-5-hamper.jpg',
    badge: 'Royal Hamper',
  },
];

export const SHOP_CATEGORIES = [
  'All',
  'Friends',
  'Family',
  'Birthday',
  'Love & Special',
  'New Year & Occasions',
  'Celebration Time',
  'Gift Pack',
];

export { HTML_TEMPLATES as GREETING_TEMPLATES } from './htmlTemplates';

export const PRODUCTS = [
  {
    id: 'celebration-bar-duo',
    productNumber: 1,
    series: 'Celebration Time',
    name: 'Celebration Chocolate Bar Duo',
    shortName: 'Celebration Bar (2 Packs)',
    price: 499,
    minOrder: 2,
    packLabel: '2 Packs',
    priceSublabel: '₹499 for 2 Packs • Min. Order: 2 Packs',
    rating: 0,
    reviewsCount: 342,
    categories: ['Friends', 'Birthday', 'Love & Special'],
    occasions: ['Birthday', 'Anniversary', 'Love', 'Festive'],
    canEngraveChocolate: true,
    weight: '2 × 120g • Belgian Cocoa Bars',
    image: '/images/prod-1-bar.jpg',
    badge: 'Min. 2 Packs • Customizable',
    description:
      'Festive Celebration Time edition featuring two rich Belgian cocoa bars. Supports custom name/message engraving on the chocolate, complimentary printed greeting card/photo inside, and optional custom box cover.',
    ingredients: 'Cocoa mass, cane sugar, cocoa butter, natural vanilla extract, soy lecithin.',
    allergens: 'Contains soy. Crafted in a facility that handles milk and tree nuts.',
  },
  {
    id: 'crimson-reserve-box',
    productNumber: 2,
    series: 'Gift Pack',
    name: 'Crimson Reserve Truffle Box',
    shortName: 'Crimson Truffle Box',
    price: 599,
    minOrder: 1,
    packLabel: '1 Box',
    priceSublabel: 'Min. Order: 1 Box',
    rating: 0,
    reviewsCount: 289,
    categories: ['Family', 'Birthday', 'New Year & Occasions', 'Celebration Time'],
    occasions: ['Birthday', 'Anniversary', 'Festive'],
    canEngraveChocolate: false,
    weight: '260g • 19 Artisanal Truffles',
    image: '/images/prod-2-burgundy-box.jpg',
    badge: 'Gift Pack',
    description:
      'Signature crimson keepsake round box filled with 19 hand-finished pistachio, raspberry, and gold-leaf ganache truffles. Includes complimentary greeting card or photo upload & optional custom box cover.',
    ingredients: 'Dark & white couverture chocolate, dairy cream, pistachio, freeze-dried raspberry, hazelnut praline.',
    allergens: 'Contains dairy, tree nuts (pistachios, hazelnuts), and soy.',
  },
  {
    id: 'emerald-artisan-box',
    productNumber: 3,
    series: 'Gift Pack',
    name: 'Emerald Artisan Chocolate Box',
    shortName: 'Emerald Artisan Box',
    price: 699,
    minOrder: 1,
    packLabel: '1 Box',
    priceSublabel: 'Min. Order: 1 Box',
    rating: 0,
    reviewsCount: 314,
    categories: ['Family', 'Birthday', 'New Year & Occasions', 'Celebration Time'],
    occasions: ['Birthday', 'Anniversary', 'Festive'],
    canEngraveChocolate: true,
    weight: '320g • 21 Crafted Pralines',
    image: '/images/prod-3-emerald-box.jpg',
    badge: 'Customizable • Gift Pack',
    description:
      'Deep emerald gold-embossed rigid box holding 21 roasted nut, berry, and Belgian praline squares. Available for custom chocolate message engraving, greeting card upload, and custom box cover.',
    ingredients: 'Belgian milk, dark & white chocolate, roasted pistachios, almonds, cocoa butter, berry crunch.',
    allergens: 'Contains milk, soy, pistachios, and almonds.',
  },
  {
    id: 'noir-grand-assortment',
    productNumber: 4,
    series: 'Gift Pack',
    name: 'Noir Signature Assortment Box',
    shortName: 'Noir Assortment Box',
    price: 699,
    minOrder: 1,
    packLabel: '1 Box',
    priceSublabel: 'Min. Order: 1 Box',
    rating: 0,
    reviewsCount: 267,
    categories: ['Family', 'Birthday', 'New Year & Occasions', 'Celebration Time'],
    occasions: ['Birthday', 'Anniversary', 'Love', 'Festive'],
    canEngraveChocolate: true,
    weight: '380g • 27 Gourmet Baton Bars',
    image: '/images/prod-4-noir-box.jpg',
    badge: 'Customizable • Gift Pack',
    description:
      'Matte noir luxury box showcasing 27 artisanal fruit, nut, and dark couverture batons. Supports custom chocolate engraving, complimentary printed greeting card/photo, and custom box cover.',
    ingredients: 'Dark, milk & white chocolate, roasted hazelnuts, cranberries, almond brittle, vanilla.',
    allergens: 'Contains milk, soy, hazelnuts, and almonds.',
  },
  {
    id: 'royal-imported-hamper',
    productNumber: 5,
    series: 'Gift Pack',
    name: 'Royal Imported Chocolate Hamper',
    shortName: 'Imported Hamper',
    price: 4999,
    minOrder: 1,
    packLabel: '1 Hamper',
    priceSublabel: 'Min. Order: 1 Hamper',
    rating: 0,
    reviewsCount: 184,
    categories: ['New Year & Occasions', 'Gift Pack'],
    occasions: ['Festive', 'Anniversary', 'Birthday'],
    canEngraveChocolate: false,
    weight: '1.2 kg • Wicker Basket Grand Hamper',
    image: '/images/prod-5-hamper.jpg',
    badge: 'Luxury Gift Pack',
    description:
      'Curated woven wicker hamper packed with SWEETIX 70% Dark bars, Rich & Creamy Milk pouches, Bueno wafers, and gold-foiled hazelnut pralines. Includes greeting card/photo print & optional custom box cover.',
    ingredients: 'Assorted imported Belgian dark & milk chocolate bars, hazelnut wafer filling, gold-wrapped pralines.',
    allergens: 'Contains milk, wheat (wafer), hazelnuts, and soy.',
  },
  {
    id: 'milk-chocolate-hearts-duo',
    productNumber: 6,
    series: 'Celebration Time',
    name: 'Milk Chocolate Hearts Duo',
    shortName: 'Chocolate Hearts (2 Packs)',
    price: 599,
    minOrder: 2,
    packLabel: '2 Packs',
    priceSublabel: '₹599 for 2 Packs • Min. Order: 2 Packs',
    rating: 0,
    reviewsCount: 229,
    categories: ['Friends', 'Love & Special'],
    occasions: ['Love', 'Anniversary', 'Birthday'],
    canEngraveChocolate: false,
    weight: '2 × 180g • 35% Cocoa Hearts',
    image: '/images/prod-6-hearts.jpg',
    videoUrl: '/videos/milk-chocolate-hearts-duo.mp4',
    galleryImages: ['/images/prod-6-hearts.jpg'],
    badge: 'Min. 2 Packs • Celebration',
    description:
      'Two Celebration Time resealable pouches overflowing with velvety 35% cocoa sculpted milk chocolate hearts. Pair with a separately printed greeting card/photo or optional custom outer box cover.',
    ingredients: 'Milk couverture chocolate (35% cocoa), cocoa butter, whole milk powder, cane sugar, vanilla.',
    allergens: 'Contains milk and soy.',
  },
  {
    id: 'grand-love-celebration-hamper',
    productNumber: 7,
    series: 'Gift Pack',
    name: 'Grand Celebration & Love Hamper',
    shortName: 'Grand Love Hamper',
    price: 5999,
    minOrder: 1,
    packLabel: '1 Hamper',
    priceSublabel: 'Min. Order: 1 Hamper',
    rating: 0,
    reviewsCount: 156,
    categories: ['Love & Special', 'New Year & Occasions', 'Gift Pack'],
    occasions: ['Love', 'Anniversary', 'Birthday', 'Festive'],
    canEngraveChocolate: false,
    weight: '1.5 kg • Complete Luxury Suite',
    image: '/images/prod-7-grand-love.jpg',
    videoUrl: '/videos/grand-love-celebration-hamper.mp4',
    galleryImages: ['/images/prod-7-grand-love.jpg'],
    badge: 'Grand Gift Pack',
    description:
      'Our flagship SWEETIX showcase suite featuring Milk Chocolate Hearts, Assorted Truffles, Berry Love Hearts, Purple Heart Keepsake Box, and plush gift accents. Includes greeting card/photo print & optional custom box cover.',
    ingredients: 'Assorted Belgian milk, dark & berry couverture chocolates, hazelnut truffles, strawberry-dipped treats.',
    allergens: 'Contains milk, soy, and tree nuts.',
  },
];

export const ENGRAVING_STYLES = [
  {
    id: 'Classic',
    label: 'Classic',
    description: 'Timeless serif carving',
    fontClass: 'font-serif tracking-wide font-semibold',
  },
  {
    id: 'Elegant',
    label: 'Elegant',
    description: 'Flowing calligraphic italic',
    fontClass: 'font-[Cormorant_Garamond] italic font-semibold tracking-wider',
  },
  {
    id: 'Modern',
    label: 'Modern',
    description: 'Crisp minimalist uppercase',
    fontClass: 'font-sans uppercase tracking-[0.18em] font-semibold text-sm sm:text-base',
  },
];

// Active promo codes configured from Admin Panel (empty by default until real offers are created)
export const ACTIVE_COUPONS = [];

export const INITIAL_CART_ITEMS = [
  {
    cartItemId: 'seed-celebration-duo',
    productId: 'celebration-bar-duo',
    name: 'Celebration Chocolate Bar Duo',
    packLabel: '2 Packs',
    minOrder: 2,
    basePrice: 499,
    price: 499,
    quantity: 1,
    image: '/images/prod-1-bar.jpg',
    customMessage: 'Happy Birthday',
    style: 'Classic',
    printedLetterName: null,
    boxCoverEnabled: false,
    boxCoverImageName: null,
    boxCoverPreviewUrl: null,
  },
  {
    cartItemId: 'seed-emerald-box',
    productId: 'emerald-artisan-box',
    name: 'Emerald Artisan Chocolate Box',
    packLabel: '1 Box',
    minOrder: 1,
    basePrice: 699,
    price: 699,
    quantity: 1,
    image: '/images/prod-3-emerald-box.jpg',
    customMessage: '',
    style: 'Classic',
    printedLetterName: null,
    boxCoverEnabled: false,
    boxCoverImageName: null,
    boxCoverPreviewUrl: null,
  },
];

export const INITIAL_ORDERS = [
  {
    id: 'SW123456',
    placedDate: 'Aug 26, 2025',
    expectedDate: 'Expected Aug 28, 2025',
    subtotal: 1198,
    deliveryFee: 49,
    discountAmount: 0,
    total: 1247,
    paymentMethod: 'UPI (GPay)',
    hidePriceOnInvoice: false,
    status: 'In Transit',
    statusStep: 4,
    items: [
      {
        productId: 'celebration-bar-duo',
        name: 'Celebration Chocolate Bar Duo (2 Packs)',
        quantity: 1,
        price: 499,
        image: '/images/prod-1-bar.jpg',
        customMessage: 'Happy Birthday',
      },
      {
        productId: 'emerald-artisan-box',
        name: 'Emerald Artisan Chocolate Box',
        quantity: 1,
        price: 699,
        image: '/images/prod-3-emerald-box.jpg',
      },
    ],
    address: '42 Cocoa Heritage Lane, Bandra West, Mumbai, Maharashtra - 400050',
    timeline: [
      { title: 'Order Placed', time: 'Aug 26, 09:30 AM', status: 'completed' },
      { title: 'Customization in Progress', time: 'Aug 26, 10:15 AM', status: 'completed' },
      { title: 'Quality Check', time: 'Aug 26, 11:00 AM', status: 'completed' },
      { title: 'Shipped', time: 'On the way', status: 'active' },
      { title: 'Delivered', time: 'Expected Aug 28, 2025', status: 'pending' },
    ],
  },
];

export const INITIAL_ADDRESSES = [
  {
    id: 'addr-1',
    label: 'Home',
    name: 'Sweetix Lover',
    phone: '9820451234',
    pincode: '400050',
    houseNo: '42, Cocoa Heritage Lane',
    street: 'Pali Hill, Bandra West',
    city: 'Mumbai',
    state: 'Maharashtra',
    line1: '42, Cocoa Heritage Lane, Bandra West',
    isDefault: true,
  },
  {
    id: 'addr-2',
    label: 'Work',
    name: 'Sweetix Lover',
    phone: '9820451234',
    pincode: '400013',
    houseNo: 'Level 7, Artisanal Arcade',
    street: 'Senapati Bapat Marg, Lower Parel',
    city: 'Mumbai',
    state: 'Maharashtra',
    line1: 'Level 7, Artisanal Arcade, Lower Parel',
    isDefault: false,
  },
];

export const PRODUCT_VARIANTS_MAP = {
  'celebration-bar-duo': [
    { id: '100g-bar', label: '100g Bar (2 Packs)', priceDelta: 0 },
    { id: '200g-pack', label: '200g Gift Pack', priceDelta: 200 },
    { id: 'assorted-box', label: 'Assorted Box', priceDelta: 350 },
  ],
  'crimson-reserve-box': [
    { id: '200g-pack', label: '200g Gift Pack', priceDelta: 0 },
    { id: 'assorted-box', label: 'Assorted Box (350g)', priceDelta: 250 },
  ],
  'emerald-artisan-box': [
    { id: '200g-pack', label: '200g Gift Pack', priceDelta: 0 },
    { id: 'assorted-box', label: 'Assorted Box (400g)', priceDelta: 300 },
  ],
  'noir-grand-assortment': [
    { id: '200g-pack', label: '200g Gift Pack', priceDelta: 0 },
    { id: 'assorted-box', label: 'Assorted Box (450g)', priceDelta: 300 },
  ],
  'royal-imported-hamper': [
    { id: 'assorted-box', label: 'Assorted Box (1.2kg)', priceDelta: 0 },
    { id: 'grand-suite', label: 'Grand Signature Edition', priceDelta: 1000 },
  ],
  'milk-chocolate-hearts-duo': [
    { id: '100g-bar', label: '100g Bar (2 Packs)', priceDelta: 0 },
    { id: '200g-pack', label: '200g Gift Pack', priceDelta: 200 },
    { id: 'assorted-box', label: 'Assorted Box', priceDelta: 350 },
  ],
  'grand-love-celebration-hamper': [
    { id: 'assorted-box', label: 'Assorted Box (1.5kg)', priceDelta: 0 },
    { id: 'royal-edition', label: 'Royal Keepsake Edition', priceDelta: 1200 },
  ],
};

export const INITIAL_REVIEWS = {};

export const SUPPORT_ISSUES = [
  'Change spelling / greeting file',
  'Delivery delay',
  'Bulk / Corporate order inquiry',
  'Refund / Payment issue',
];

export const SUPPORT_FAQS = [
  {
    q: 'How does SWEETIX protect chocolates from melting in transit?',
    a: 'Every SWEETIX parcel ships inside thermal-insulated silver foil sleeves paired with food-grade gel ice packs, maintaining safe cocoa temperatures across India.',
  },
  {
    q: 'Are SWEETIX chocolates hygienically crafted and allergen-labeled?',
    a: 'Yes. All chocolates are crafted in small hygienic batches using food-grade gift packaging, temperature-protected delivery, and full ingredient and allergen disclosures on every product.',
  },
  {
    q: 'How is my uploaded personal letter or photo printed?',
    a: 'Your uploaded greeting card or photo (JPG, PNG, PDF) is never printed directly on the chocolate. We print it separately on archival ivory parchment paper and tuck it neatly inside your gift box.',
  },
  {
    q: 'When can I cancel a personalized chocolate order?',
    a: 'You can cancel an order while it is in the "Order Placed" stage. Once our studio starts chocolate engraving and greeting card printing, cancellation is disabled.',
  },
];

export const INITIAL_SUPPORT_TICKETS = [
  {
    id: 'SUP-8921',
    orderId: 'SW123456',
    issueType: 'Delivery delay',
    status: 'Open',
    createdAt: 'Aug 27, 2025',
    messages: [
      {
        sender: 'user',
        text: 'Could you confirm evening delivery slot availability for #SW123456?',
        time: '11:20 AM',
      },
      {
        sender: 'support',
        text: 'Hi Sweetix Lover! Your insulated parcel is out with our express courier and scheduled between 5 PM – 8 PM.',
        time: '11:24 AM',
      },
    ],
  },
];

export const EARN_POINTS_WAYS = [
  {
    id: 'order',
    title: 'Earn 15 Points per ₹100 Spent',
    points: 15,
    badge: '15 pts / ₹100',
    description:
      'Credited automatically on every order (₹500 → 75 pts • ₹1,000 → 150 pts).',
    actionLabel: 'Shop Chocolates',
  },
  {
    id: 'tier300',
    title: 'Unlock ₹50 OFF Single-Use Coupon',
    points: 300,
    badge: '300 Points',
    description: 'Redeem 300 pts for a personal SW50 code valid on orders above ₹499.',
    actionLabel: 'Redeem ₹50 OFF',
  },
  {
    id: 'tier500',
    title: 'Unlock ₹100 OFF Single-Use Coupon',
    points: 500,
    badge: '500 Points',
    description: 'Redeem 500 pts for a personal SW100 code valid on orders above ₹799.',
    actionLabel: 'Redeem ₹100 OFF',
  },
];
