export const VIDEO = {
  width: 1920,
  height: 1080,
  fps: 30,
  durationInSeconds: 45.5,
  durationInFrames: 1365,
} as const;

export const SCENES = {
  hook: {from: 0, duration: 210}, // 00:00–00:07
  brand: {from: 210, duration: 210}, // 00:07–00:14
  desktop: {from: 420, duration: 330}, // 00:14–00:25
  mobile: {from: 750, duration: 390}, // 00:25–00:38
  outro: {from: 1140, duration: 225}, // 00:38–00:45.5
} as const;

export const COLORS = {
  cream: '#FCF8F2',
  creamWarm: '#F6EFE3',
  creamCard: '#FFFDF9',
  espresso: '#1E110C',
  espressoSoft: '#3B231A',
  espressoDark: '#140A07',
  espressoDeep: '#24120C',
  burgundy: '#4A1822',
  gold: '#C89B4B',
  goldLight: '#E8C984',
  goldDeep: '#9D7128',
  emerald: '#16A34A',
  emeraldSoft: '#DCFCE7',
  borderWarm: 'rgba(125, 89, 44, 0.16)',
  borderGold: 'rgba(200, 155, 75, 0.34)',
  textMuted: '#6E5A4E',
  textSoft: '#8A7668',
  gridLine: 'rgba(146, 111, 66, 0.055)',
} as const;

export const FONTS = {
  display: '"SweetixPlayfair", Georgia, serif',
  sans: '"SweetixJakarta", "Segoe UI", system-ui, sans-serif',
} as const;

export const COPY = {
  brand: 'SWEETIX',
  domain: 'sweetix.vercel.app',
  launchDate: 'Launch on 16 February 2027',
  scene1: {
    headline: 'Every craving deserves better.',
    subtext: 'Artisanal chocolate, reimagined.',
    caption: 'Every craving deserves better—meet SWEETIX.',
  },
  scene2: {
    headline: 'SWEETIX',
    chips: [
      {label: 'sweetix.vercel.app', dot: '#C89B4B'},
      {label: 'Instant WhatsApp OTP', dot: '#16A34A'},
      {label: 'Curated Drops', dot: '#4A1822'},
    ],
    caption:
      'Skip the friction with fast WhatsApp OTP verification and instant storefront access.',
  },
  scene3: {
    tag: 'Web Storefront',
    headline: 'Browse. Pick. Done.',
    callouts: [
      {label: 'Live catalog', icon: 'spark'},
      {label: 'Transparent pricing', icon: 'rupee'},
      {label: 'One-tap checkout', icon: 'zap'},
    ],
    caption:
      'Explore curated boxes, transparent pricing, and effortless checkout on desktop.',
  },
  scene4: {
    tag: 'Mobile Experience',
    headline: 'Built for thumb-speed.',
    callouts: [
      {label: 'OTP verified', sub: 'WhatsApp instant sign-in'},
      {label: 'Order confirmed', sub: 'Order #SWX-2027-4812'},
      {label: 'Trackable status', sub: 'Live craft milestones'},
    ],
    caption:
      'On mobile, every tap feels instant—from OTP sign-in to order confirmation.',
  },
  scene5: {
    headline: 'SWEETIX',
    cta: 'Launch on 16 February 2027',
    footer: 'sweetix.vercel.app',
    caption: 'Launch on 16 February 2027. Experience SWEETIX.',
  },
} as const;
